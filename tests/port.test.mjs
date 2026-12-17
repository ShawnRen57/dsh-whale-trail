import test from 'node:test';
import assert from 'node:assert/strict';
import {createPort,currentPort,idlePort,portDestination,portLabel} from '../src/port.ts';
import {drawFleet,fleetSide,steer} from '../src/pixel/port-art.ts';

const start=Date.parse('2026-12-15T06:00:00Z');
const session=(id='secret')=>({id,header:{id},inheritedEventCount:4,firstLiveSeq:6});
const emit=(port,id,seq,type,data,ms=0)=>port.observe(session(id),{seq,time:start+ms,type,data},start+ms);
const run=(port,id,turn=1)=>emit(port,id,6,'turn/start',{turn});
const end=(port,id,kind,seq=7,turn=1,ms=200)=>emit(port,id,seq,'turn/end',{turn,reason:{kind,error:{message:'private'}}},ms);

test('port counts concurrent turns, not steps, and never returns identifying details',()=>{
  const p=createPort();
  run(p,'secret');run(p,'second');run(p,'third');
  emit(p,'secret',7,'step/start',{step:1,turn:1},20);
  emit(p,'secret',8,'step/end',{step:1,turn:1},40);
  assert.deepEqual(p.status(start+50),{state:'working',count:3,since:start});
  end(p,'second','completed');
  assert.deepEqual(p.status(start+200),{state:'done',count:2,since:start+200});
  assert.deepEqual(p.status(start+8_200),{state:'working',count:2,since:start});
  end(p,'secret','error',9,1,8300);
  assert.deepEqual(p.status(start+8300),{state:'failed',count:1,since:start+8300});
  end(p,'third','aborted',7,1,8400);
  assert.equal(p.status(start+8400).count,0);
  assert.deepEqual(p.status(start+16400),idlePort());
});

test('auto decisions do not raise a flag and simultaneous pending approvals take priority over returns',()=>{
  const p=createPort();
  run(p,'main');run(p,'alt');
  const req=(seq,id,ms)=>emit(p,'main',seq,'approval/asked',{id,toolName:'private',reason:'private'},ms);
  const decide=(seq,id,ms)=>emit(p,'main',seq,'approval/decided',{id,outcome:'secret'},ms);
  req(7,'automatic',100);
  decide(8,'automatic',200);
  assert.equal(p.status(start+2000).state,'working');
  req(9,'first',2100);
  req(10,'second',2200);
  assert.equal(p.status(start+3599).state,'working');
  assert.deepEqual(p.status(start+3600),{state:'approval',count:2,since:start+3600});
  end(p,'alt','completed',7,1,3800);
  decide(11,'first',3900);
  assert.deepEqual(p.status(start+4000),{state:'approval',count:1,since:start+3700});
  decide(12,'second',4100);
  assert.equal(p.status(start+4200).state,'done');
  assert.equal(p.status(start+12000).state,'working');
  p.clear();
  assert.deepEqual(p.status(start+12100),idlePort());
});

test('only a matching turn can end; interrupts are neutral and truncated or blocked turns are never green',()=>{
  for(const [kind,expected] of [['completed','done'],['error','failed'],['aborted','idle'],['max-tokens','failed'],['blocked','failed']]){
    const p=createPort();
    run(p,'foo',3);
    end(p,'foo','error',7,2);
    end(p,'foo','unsupported',8,3);
    assert.equal(p.status(start+200).state,'working');
    end(p,'foo',kind,9,3);
    assert.equal(p.status(start+300).state,expected);
    p.observe(session('foo'),{seq:6,time:start,type:'turn/start',data:{turn:3}},start+340); // replayed start
    emit(p,'foo',10,'step/start',{turn:3,step:1},350);
    assert.equal(p.status(start+400).state,expected);
    emit(p,'foo',11,'turn/start',{turn:4},450);
    assert.deepEqual(p.status(start+500),{state:'working',count:1,since:start+450});
  }
});

test('stale, inherited, malformed, side and background events never create vessels',()=>{
  const p=createPort();
  const event={type:'turn/start',seq:6,time:start,data:{turn:1}};
  for(const header of [{origin:'side'},{origin:'subagent'},{origin:'schedule'},{parentSession:'other'},{delegationDepth:1},undefined]){
    p.observe({...session(),header},event,start);
  }
  for(const invalid of [{type:'irrelevant'},{time:start-10001},{time:start+1},{seq:2},{seq:5},{seq:NaN},{data:null},{data:{turn:'2'}},{data:{turn:0}}]){
    p.observe(session(),{...event,...invalid},start);
  }
  p.observe({...session(),firstLiveSeq:0,inheritedEventCount:7},event,start);
  end(p,'cold','completed');
  assert.deepEqual(p.status(start+300),idlePort());
  emit(p,'hot',7,'step/start',{step:2,turn:1},400);
  assert.equal(p.status(start+400).state,'working');
  assert.deepEqual(p.status(start+31*60_000),idlePort());
});

function app(){
  const opened=[];
  const statuses=new Map([['a',{running:true}],['b',{running:false,completionUnread:true}],['sub',{running:true}],['archived',{running:true}]]);
  const list={phase:'ready',ids:[...statuses.keys()],byId:{a:{},b:{},sub:{origin:'subagent'},archived:{}}};
  const spaces={phase:'ready',archivedSessionIds:['archived']};
  const services={
    sessions:{list:{getSnapshot:()=>list}},
    workspaces:{list:{getSnapshot:()=>spaces}},
    'uiSession.sessionStatus':{getSnapshot:()=>statuses},
    uiWorkspace:{openSession:id=>opened.push(id)}
  };
  return {ctx:{get:name=>services[name]},opened,statuses,spaces,services};
}

test('client status supplements late attachment; workspace navigation rechecks the same unambiguous live target',()=>{
  const {ctx,statuses,opened,spaces}=app();
  const signal=currentPort(ctx,idlePort());
  assert.deepEqual(signal,{state:'working',count:1,since:0});
  const click=portDestination(ctx,signal);
  assert.equal(click(),true);
  statuses.get('a').running=false;
  statuses.get('b').running=true;
  assert.equal(click(),false);
  statuses.get('a').running=true;
  assert.equal(portDestination(ctx,currentPort(ctx,idlePort())),undefined);
  statuses.get('b').pendingInteraction={kind:'approval',reason:'private'};
  const pending=currentPort(ctx,idlePort());
  assert.deepEqual(pending,{state:'approval',count:2,since:0});
  const direct=portDestination(ctx,pending);
  assert.equal(direct(),true);
  spaces.archivedSessionIds.push('b');
  assert.equal(direct(),false);
  assert.deepEqual(opened,['a','b']);
  assert.equal(portDestination(ctx,{state:'done',count:0,since:start}),undefined);
});

test('missing and loading DSH capabilities preserve the event signal and never try to navigate',()=>{
  const {ctx,spaces}=app();
  const signal={state:'working',count:1,since:start};
  spaces.phase='pending';
  for(const candidate of [undefined,null,{},ctx,{get:()=>{throw Error('unavailable');}}]){
    assert.equal(currentPort(candidate,signal),signal);
    assert.equal(portDestination(candidate,signal),undefined);
  }
  assert.match(portLabel({...signal,count:4}),/4/);
  assert.match(portLabel({...signal,state:'approval'},true),/Approval/);
});

test('keeper props use crisp, bounded, mirrored art and keep the active count legible',()=>{
  function sample(state,count,t,size,still=false,side='left'){
    const output=[];
    let shift=0,direction=1;
    const ctx={save(){},restore(){},translate(x){shift+=x*direction;},scale(x){direction*=x;},
      fillRect(x,y,a,b){
        assert.ok([x,y,a,b].every(Number.isInteger));
        x=shift+direction*x-(direction===1?0:a);
        assert.ok(x>=0&&y>=0&&x+a<=size&&y+b<=size,[state,x,y,a,b,size].join(','));
        output.push([this.fillStyle,x,y,a,b]);
      }};
    drawFleet(ctx,size,{state,count,since:start},side,t,still);
    return JSON.stringify(output);
  }
  for(const size of [102,145,255,320,471,640]){
    const paints=new Set();
    for(const state of ['idle','working','approval','done','failed']){
      const fixed=sample(state,2,320,size,true);
      assert.equal(fixed,sample(state,2,3100,size,true));
      paints.add(fixed);
      for(const t of [0,800,1500,2200,3900,7900]){
        sample(state,3,t,size,false,'right');
      }
    }
    assert.equal(paints.size,5);
    assert.equal(sample('idle',0,0,size),'[]');
    // A single pending action is represented by the flag in her hand alone.
    assert.equal(sample('approval',1,0,size),'[]');
    assert.notEqual(sample('working',1,0,size),sample('working',1,2200,size));
    assert.notEqual(sample('done',0,0,size),sample('done',0,3600,size));
    assert.equal(new Set([1,2,3,6,12,128].map(n=>sample('working',n,500,size))).size,6);
    const wheel=ms=>{const runs=[];steer({fillRect(...args){runs.push(args)}},size,ms,false);return runs;};
    assert.notDeepEqual(wheel(0),wheel(500));
  }
});
test('fleet trails the direction of travel but stays on the inside at either wall',()=>{
  assert.equal(fleetSide(50,850,182,false),'right');
  assert.equal(fleetSide(785,850,182,true),'left');
  assert.equal(fleetSide(400,850,182,true),'right');
  assert.equal(fleetSide(400,850,182,false),'left');
});
