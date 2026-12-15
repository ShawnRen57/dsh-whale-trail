import {createPort} from './port.ts';
import {ownsKit} from './partner-catalog.ts';
import {spawn,type ChildProcessWithoutNullStreams} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {createAgentMonitor,createReminders,type AgentSignal} from './partner-reminders.ts';
import {accessory,canWear,preferencesOf,type PartnerAction,type PartnerOptions,type PartnerStatus,type Closet} from './partner.ts';
import {resolveWeather,type WeatherMode} from './pixel/weather.ts';
import {festivalToday} from './client/seasons.ts';

type Child=ChildProcessWithoutNullStreams;
interface NativeBridge{available():boolean; launch():Child}
function macBridge():NativeBridge {
  // Only an explicitly installed, version-pinned local build may receive a pipe.
  // No executable path, URL, shell, credentials or inherited DSH environment comes from RPC.
  function lookup(verify:boolean){
    if(process.platform!=='darwin')throw Error('platform');
    const manifest=JSON.parse(readFileSync(new URL('../lib/desktop-manifest.json',import.meta.url),'utf8'));
    if(![manifest.native,manifest.page].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))throw Error('manifest');
    const folder=join(homedir(),'.dsh-whale-trail','companion',manifest.native.slice(0,16)+'-'+manifest.page.slice(0,16));
    const binary=join(folder,'WhaleTrailCompanion');
    for(const [path,digest] of [[folder,''],[binary,manifest.native],[join(folder,'index.html'),manifest.page]]){
      const s=lstatSync(path);
      if(s.uid!==process.getuid?.()||(s.mode&0o022)!==0||s.isSymbolicLink()||(digest?!s.isFile():!s.isDirectory()))throw Error('installation');
      if(verify&&digest&&createHash('sha256').update(readFileSync(path)).digest('hex')!==digest)throw Error('integrity');
    }
    return binary;
  }
  return {
    available(){try{lookup(false);return true;}catch{return false;}},
    launch(){return spawn(lookup(true),[],{env:{HOME:homedir(),PATH:'/usr/bin:/bin',LANG:'en_US.UTF-8'},cwd:homedir(),stdio:'pipe',shell:false});}
  };
}

export class PartnerHost {
  private child?:Child;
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
  private agent=createAgentMonitor(kind=>this.tick(kind),()=>this.reminders.settled());
  private lastSky=-1;
  private readonly port=createPort();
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
    const key=JSON.stringify(port??null);
    if(this.lastPort!==key&&this.state==='desktop'){
      this.send({type:'port',port:port??null});this.lastPort=key;
    }
    return port;
  }
  constructor(private readonly profile:string,private readonly zone:string,private readonly closet:()=>Closet,private readonly bridge:NativeBridge=macBridge()){}
  observe(...args:Parameters<ReturnType<typeof createAgentMonitor>['observe']>){
    if(this.tracking)this.port.observe(...args);
    if(this.state==='desktop'&&this.config?.agent)this.agent.observe(...args);
  }
  status():PartnerStatus{
    const available=!!this.child||this.bridge.available();
    return {profile:this.profile,available,days:this.days,
      ...(this.tracking?{port:this.signal()}:{}),
      ...(this.event&&Date.now()-this.event.at<20000?{event:this.event}:{}),state:this.state,sequence:this.sequence,visits:{...this.visits},
      ...(this.config&&this.child?{settings:preferencesOf(this.config)}:{}),
      ...(this.focusAt>Date.now()?{focusAt:this.focusAt}:{}),
      ...(this.mutedUntil>Date.now()?{mutedUntil:this.mutedUntil}:{}),
      ...(this.returned?{returned:this.returned}:{}),
      ...(this.reason?{reason:this.reason}:!available?{reason:process.platform==='darwin'?'missing' as const:'platform' as const}:{})};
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
  private tick(signal?:AgentSignal){
    const c=this.config;
    if(this.state!=='desktop'||!c)return;
    const now=Date.now();
    if(this.tracking)this.signal();
    if(this.lastSky!==Math.floor(now/60000))this.sync();
    const alarm=this.reminders.tick({
      focusAt:this.focusAt,agent:c.agent,mutedUntil:this.mutedUntil,offworkAt:c.offwork?c.offworkAt:[],
      ...(c.quiet?{quietStart:c.quietStart,quietEnd:c.quietEnd}:{})
    },now,signal);
    if(alarm)this.send({type:'notice',kind:alarm});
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
  private start(){
    if(this.child)return;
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
    this.agent.clear();this.reminders.clear();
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
    if(action==='motion'){
      const kind=settings?.motion;
      if(kind&&this.state==='desktop')this.send({type:'daily',kind});
      return this.status();
    }
    if(action==='invite'||action==='configure'){
      if(!settings)throw Error('Missing partner configuration');
      const closet=this.closet();
      if(!canWear(settings.outfit,closet,settings.rare))throw Error('Outfit is not available');
      if(!ownsKit(closet.owned??[],settings))throw Error('Pet item is not available');
      this.days=closet.days??this.days;
      this.tracking=settings.port;
      if(!this.tracking)this.port.clear();
      if(action==='configure'&&!this.child)return this.status();
      if(!settings.agent)this.agent.clear();
      this.config={...settings};
      if(action==='invite'&&!this.child)this.start();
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
          this.agent.clear();this.sync();break;
        case 'wave':case 'cuddle':case 'play':this.send({type:'act',kind:action});break;
        case 'test':this.send({type:'notice',kind:'test'});break;
        case 'mute':this.mutedUntil=this.reminders.mute();this.sequence++;break;
        case 'unmute':this.reminders.unmute();this.mutedUntil=0;this.sequence++;break;
        case 'snooze':this.reminders.snooze();break;
      }
    }
    return this.status();
  }
}
