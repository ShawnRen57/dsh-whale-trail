import {createWorkLog} from './work-log.ts';
import {createPort} from './port.ts';
import {ownsKit} from './partner-catalog.ts';
import type {ChildProcessWithoutNullStreams} from 'node:child_process';
import {macBridge} from './partner-setup.ts';
import {createAgentMonitor,createReminders,quiet,type AgentSignal} from './partner-reminders.ts';
import {accessory,canWear,preferencesOf,type PartnerAction,type PartnerOptions,type PartnerStatus,type Closet} from './partner.ts';
import {resolveWeather,type WeatherMode} from './pixel/weather.ts';
import {festivalToday} from './client/seasons.ts';

type Child=ChildProcessWithoutNullStreams;
interface NativeBridge {
  available():boolean;
  launch():Child;
  setup?():PartnerStatus['setup']|'platform';
  prepare?(signal:AbortSignal):Promise<void>;
}

export class PartnerHost {
  private child?:Child;
  private preparing?:AbortController;
  private config?:PartnerOptions;
  private state:PartnerStatus['state']='home';
  private sequence=0;
  private reason:PartnerStatus['reason'];
  private returned:PartnerStatus['returned'];
  private focusAt=0;
  private mutedUntil=0;
  private visits:PartnerStatus['visits']={};
  private timer?:ReturnType<typeof setInterval>;
  private launchTimer?:ReturnType<typeof setTimeout>;
  private reminders=createReminders();
  private batch?:{at:number;ready:boolean;done:number;failed:number};
  private lastBatch?:{done:number;failed:number};
  private agent=createAgentMonitor(kind=>this.tick(kind),()=>this.reminders.settled(),completed=>{
    const now=Date.now();
    if(!this.config||quiet(this.reminderSettings(),now))return;
    if(this.lastBatch&&this.reminders.resultsSnoozed()){
      if(completed)this.lastBatch.done++;else this.lastBatch.failed++;
      return;
    }
    if(!this.batch||now<this.batch.at||now-this.batch.at>40_000)this.batch={at:now,ready:false,done:0,failed:0};
    if(completed)this.batch.done++;else this.batch.failed++;
  });
  private lastSky=-1;
  private readonly work=createWorkLog();
  private readonly port=createPort(this.work.record);
  private lastPort='';
  private tracking=false;
  private days=0;
  private event?:PartnerStatus['event'];
  private badgeCount?:number;
  private residents?:string[];
  progress(days:number,badges:number,residents?:string[]){
    let kind:'fish'|'badge'|undefined;
    if(this.badgeCount!==undefined && badges>this.badgeCount)kind='badge';
    this.badgeCount=badges;
    if(residents){
      if(!kind&&this.residents&&residents.some(id=>!this.residents!.includes(id)))kind='fish';
      this.residents=residents.slice();
    }
    if(kind){
      this.event={kind,at:Date.now()};
      if(this.state==='desktop')this.send({type:'daily',kind});
    }
    if(this.days!==days){this.days=days;this.sync();}
  }
  private signal(){
    const port=this.tracking?this.port.status():undefined;
    const pending=this.tracking?this.port.pending():undefined;
    const waiting=pending?.count??0;
    // The private identity is part of the change check, never the IPC payload.
    const key=JSON.stringify([port,waiting,pending?.unique]);
    if(this.lastPort!==key&&this.state==='desktop'){
      this.send({type:'port',port:port??null,waiting});this.lastPort=key;
    }
    return port;
  }
  constructor(private readonly profile:string,private readonly zone:string,private readonly closet:()=>Closet,private readonly bridge:NativeBridge=macBridge()){}
  observe(...args:Parameters<ReturnType<typeof createAgentMonitor>['observe']>){
    if(this.tracking)this.port.observe(...args);
    if(this.state==='desktop'&&this.config?.agent)this.agent.observe(...args);
  }
  status():PartnerStatus{
    const available=!!this.child||!this.preparing&&this.bridge.available();
    const setup=this.preparing?'building':!available?this.bridge.setup?.():undefined;
    return {profile:this.profile,available,days:this.days,
      ...(setup&&setup!=='platform'?{setup}:{}),
      ...(this.tracking?{port:this.signal(),work:this.work.snapshot(this.port.pending().count)}:{}),
      ...(this.event&&Date.now()-this.event.at<20000?{event:this.event}:{}),state:this.state,sequence:this.sequence,visits:{...this.visits},
      ...(this.config&&this.child?{settings:preferencesOf(this.config)}:{}),
      ...(this.focusAt>Date.now()?{focusAt:this.focusAt}:{}),
      ...(this.mutedUntil>Date.now()?{mutedUntil:this.mutedUntil}:{}),
      ...(this.returned?{returned:this.returned}:{}),
      ...(this.preparing?{}:setup==='platform'?{reason:'platform' as const}:this.reason?{reason:this.reason}:!available?{reason:process.platform==='darwin'?'missing' as const:'platform' as const}:{})};
  }
  private send(message:object) {
    if(this.child?.stdin.writable)this.child.stdin.write(JSON.stringify(message)+'\n');
  }
  private sync(){
    const c=this.config;
    if(!c||!this.child)return;
    const sky=resolveWeather(c.sky as WeatherMode,new Date(),c.lighting);
    const gift=accessory(c.outfit,sky,c.seasonal?festivalToday(this.zone):undefined);
    const {size,locked,passthrough,topmost,english,reduced}=c;
    this.send({type:'config',size,locked,passthrough,topmost,english,reduced,hidden:this.state==='hidden',outfit:gift??'base',
      daily:{coat:c.coat,collar:c.collar,toy:c.toy,days:this.days}});
    if(this.tracking||this.lastPort)this.signal();
    this.lastSky=Math.floor(Date.now()/60000);
  }
  private reminderSettings(){
    const c=this.config!;
    return {focusAt:this.focusAt,agent:c.agent,mutedUntil:this.mutedUntil,offworkAt:c.offwork?c.offworkAt:[],
      ...(c.quiet?{quietStart:c.quietStart,quietEnd:c.quietEnd}:{})};
  }
  private clearAlerts(){
    this.agent.clear();this.batch=this.lastBatch=undefined;
    this.reminders.settled();this.reminders.discardResults();
  }
  private tick(signal?:AgentSignal){
    const c=this.config;
    if(this.state!=='desktop'||!c)return;
    const now=Date.now();
    if(this.tracking)this.signal();
    if(this.lastSky!==Math.floor(now/60000))this.sync();
    const settings=this.reminderSettings();
    // Collect closely spaced outcomes, including failures, on the existing clock.
    if(!c.agent||quiet(settings,now)||(this.batch&&(now<this.batch.at||now-this.batch.at>40_000))){
      this.batch=this.lastBatch=undefined;this.reminders.discardResults();
    }
    // While a result reminder is snoozed, fold later outcomes into it.
    // Don't lose the five-minute reminder to the normal 40-second queue TTL.
    if(this.batch&&this.lastBatch&&this.reminders.resultsSnoozed()){
      this.lastBatch.done+=this.batch.done;
      this.lastBatch.failed+=this.batch.failed;
      this.batch=undefined;
    }
    if(!signal&&this.batch&&!this.batch.ready&&now-this.batch.at>=2400){
      this.batch.ready=true;signal='done';
    }
    const alarm=this.reminders.tick(settings,now,signal);
    if(alarm==='done'){
      if(this.batch?.ready){
        const {done,failed}=this.batch;
        this.lastBatch={done,failed};this.batch=undefined;
      }
      const totals=this.lastBatch;
      if(totals)this.send({type:'notice',kind:alarm,...(totals.failed||totals.done>1?totals:{})});
    }else if(alarm)this.send({type:'notice',kind:alarm});
  }
  private line(raw:string){
    let msg;
    try{msg=JSON.parse(raw);}catch{return;}
    if(!msg||typeof msg!=='object'||!this.config)return;
    if(msg.type==='ready'&&this.state==='starting'){
      clearTimeout(this.launchTimer);this.state='desktop';this.sequence++;
      this.sync();this.timer=setInterval(()=>this.tick(),1000);this.timer.unref();
      return;
    }
    if(msg.type==='life'&&this.state==='desktop'){
      if(['react','held','play','follow'].includes(msg.kind)){
        this.visits[msg.kind as keyof PartnerStatus['visits']]??=Date.now();
      }
      return;
    }
    if(msg.type!=='command')return;
    const c=this.config;
    switch(msg.kind){
      case 'review':case 'handoff':
        if(this.state==='desktop'&&this.tracking){
          const signal=this.port.status(),pending=this.port.pending();
          this.work.handoff(signal,msg.kind==='handoff'&&this.lastPort===JSON.stringify([signal,pending.count,pending.unique])?pending.unique:undefined);
        }
        return;
      case 'back':case 'hide':case 'show':case 'mute':case 'snooze':this.request(msg.kind);return;
      case 'small':c.size=1;break;
      case 'medium':c.size=2;break;
      case 'large':c.size=3;break;
      case 'pass':c.passthrough=!c.passthrough;break;
      case 'lock':c.locked=!c.locked;break;
      case 'top':c.topmost=!c.topmost;break;
      default:return;
    }
    this.sequence++;this.sync();
  }
  private prepare(){
    if(this.preparing||this.child)return;
    if(this.bridge.available()){this.start();return;}
    if(!this.bridge.prepare){this.stop('missing');return;}
    this.returned=undefined;
    this.reason=undefined;
    this.state='starting';this.sequence++;
    const attempt=this.preparing=new AbortController();
    // Return immediately to the RPC. A stale build may never open a desktop window.
    void this.bridge.prepare(attempt.signal).then(()=>{
      if(this.preparing!==attempt)return;
      this.preparing=undefined;
      this.start();
    },()=>{
      if(this.preparing===attempt)this.stop('launch');
    });
  }
  private start(){
    if(this.child||this.preparing)return;
    this.returned=undefined;
    this.reason=undefined;
    this.state='starting';this.sequence++;
    let child:Child;
    try{child=this.bridge.launch();}catch{this.stop('launch');return;}
    this.child=child;
    const failure=()=>{if(child===this.child)this.stop(this.state==='starting'?'launch':'disconnected');};
    child.on('error',failure);child.once('exit',failure);child.once('close',failure);child.stdout.once('end',failure);
    child.stdin.on('error',failure);child.stdout.on('error',failure);child.stderr.resume();
    let buffer='';
    child.stdout.setEncoding('utf8');
    child.stdout.on('data',(part:string)=>{
      if(child!==this.child)return;
      buffer+=part;
      if(buffer.length>16384){failure();return;}
      let end;
      while((end=buffer.indexOf('\n'))!==-1&&this.child===child){
        const line=buffer.slice(0,end);buffer=buffer.slice(end+1);this.line(line);
      }
    });
    this.launchTimer=setTimeout(failure,10000);this.launchTimer.unref();
    this.sync();
  }
  stop(reason?:PartnerStatus['reason']){
    this.preparing?.abort();this.preparing=undefined;
    this.clearAlerts();this.work.take();this.reminders.clear();
    clearInterval(this.timer);clearTimeout(this.launchTimer);
    const child=this.child;
    this.state=reason?'failed':'home';this.reason=reason;this.sequence++;
    this.focusAt=0;
    if(child){
      this.send({type:'quit'});this.child=undefined;child.stdin.end();
      const fallback=setTimeout(()=>{if(child.exitCode===null&&child.signalCode===null)child.kill('SIGTERM');},1800);
      fallback.unref();child.once('exit',()=>clearTimeout(fallback));
    }
    this.lastPort='';this.config=undefined;
  }
  request(action:PartnerAction,settings?:PartnerOptions,minutes?:number){
    if(action==='take'){
      const current=this.status();
      this.work.take();
      return current;
    }
    if(action==='motion'){
      const kind=settings?.motion;
      if(kind&&this.state==='desktop')this.send({type:'daily',kind});
      return this.status();
    }
    if(action==='invite'||action==='prepare'||action==='configure'){
      if(!settings)throw Error('Missing partner configuration');
      const closet=this.closet();
      if(!canWear(settings.outfit,closet,settings.rare))throw Error('Outfit is not available');
      if(!ownsKit(closet.owned??[],settings))throw Error('Pet item is not available');
      this.days=closet.days??this.days;
      this.tracking=settings.port;
      if(!this.tracking){this.port.clear();this.work.clear();this.lastPort=this.lastPort?'off':'';}
      if(action==='configure'&&!this.child&&!this.preparing)return this.status();
      if(!settings.agent)this.clearAlerts();
      this.config={...settings};
      if(action==='prepare')this.prepare();
      else if(action==='invite'&&!this.child)this.start();
      else this.sync();
      this.sequence++;
    }
    if(action==='back'||action==='water'){
      this.returned=action;this.stop();
      return this.status();
    }
    if(this.state==='desktop'||this.state==='hidden'){
      if(minutes!==undefined&&action==='configure')this.focusAt=minutes>0?Date.now()+minutes*60000:0;
      switch(action){
        case 'show':case 'hide':
          this.state=action==='show'?'desktop':'hidden';this.sequence++;
          this.clearAlerts();this.work.take();this.sync();break;
        case 'wave':case 'cuddle':case 'play':this.send({type:'act',kind:action});break;
        case 'test':this.send({type:'notice',kind:'test'});break;
        case 'mute':this.clearAlerts();this.mutedUntil=this.reminders.mute();this.sequence++;break;
        case 'unmute':this.reminders.unmute();this.mutedUntil=0;this.sequence++;break;
        case 'snooze':this.reminders.snooze();break;
      }
    }
    return this.status();
  }
}
