import {kittenPainter} from '../pixel/kitten-art.ts';
import {useEffect,useRef} from 'react';
import {artUrl} from './art-url.ts';
import {pixelCompanionPainter,pixelCompanionSheet,pixelKittenSheet} from '../pixel/companion-art.ts';
import type {DailyOptions,Motion} from '../daily.ts';
import {cueDaily,setDaily,createCompanion,advanceCompanion,reactCompanion,sendCompanion} from '../panorama/companion.ts';
import {type Accessory} from '../partner.ts';
import {Companion} from './Companion.tsx';

let images:Promise<HTMLImageElement[]>|undefined;
function sprites(){
  return images??=Promise.all([pixelCompanionSheet,pixelKittenSheet].map(src=>new Promise<HTMLImageElement>((resolve,reject)=>{
    const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>{images=undefined;reject(Error('wardrobe'));};
    image.src=artUrl(src);
  })));
}

/** Pixel-art evening pier. Deliberately independent of the aquarium/economy and observation clock. */
function evening(el:HTMLCanvasElement){
  const c=el.getContext('2d');if(!c)return;
  const w=el.width,h=el.height,H=76;
  let seed=732;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const box=(x:number,y:number,sx:number,sy:number,color:string)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(sx),Math.ceil(sy));};
  const sky=['#12284d','#17335e','#1d4074','#2b5688','#4576a1','#778eb2','#bc9eb0','#f3b48e','#ffc68f'];
  for(let i=0;i<sky.length;i++)box(0,[0,12,26,39,50,58,64,70,74][i],w,H,sky[i]);
  for(let i=0;i<105;i++){const x=rnd()*w,y=rnd()*57;box(x,y,1,1,i%3?'#a7d1d7':'#fff5c9');if(i%18===0){box(x-1,y,3,1,'#fcd298');box(x,y-1,1,3,'#ffe9b4');}}
  for(let y=-12;y<=12;y++){const r=Math.round(Math.sqrt(151-y*y));box(53-r,37+y,2*r,1,'#fff0bc');}
  for(let i=0;i<34;i++){
    const x=rnd()*w,y=42+rnd()*26;
    box(x,y,5+rnd()*28,1,'#f4b7ab88');box(x+5,y-1,3+rnd()*9,1,'#b7bbda88');
  }
  box(0,H,w,h-H,'#185477');
  for(let i=0;i<420;i++){
    const x=rnd()*w,y=H+rnd()*46;box(x,y,rnd()*10+1,1,i%4?'#267496':'#3f91a4');
  }
  for(let i=0;i<69;i++){const y=rnd()*43;box(53+(rnd()-.58)*(10+y*.8),H+y,1+rnd()*7,1,i%4?'#f2bb8d':'#ffde98');}
  for(let x=0;x<w;x++){
    const ridge=Math.max(0,(30-x)*.34,(x-w+58)*.28)+3+Math.sin(x/16)*2+rnd()*1.3;
    box(x,H-ridge,1,ridge+2,'#295078');
    if(rnd()<.09)box(x,H-2,2,1,'#ffd294');
  }
  for(let i=0;i<40;i++)box(w-65+rnd()*65,72-rnd()*5,12,7,'#143853');
  const x=w-39;
  box(x-6,51,12,20,'#ffe2b0');box(x-4,50,10,21,'#d88763');box(x+2,51,4,20,'#823f53');
  box(x-6,56,12,4,'#ba4d4a');box(x-8,49,16,3,'#142944');box(x-5,42,10,7,'#643849');
  box(x-4,43,8,5,'#ffe78d');box(x-1,43,1,5,'#8a6451');
  for(let i=0;i<6;i++)box(x-1-i,36+i,2+i*2,1,'#142944');
  box(x-1,32,1,5,'#172540');box(x-1,32,5,2,'#ff9667');
  for(let i=0;i<42;i++)box(x-5-i,45-i*.13,1,2+i*.22,'#ffe39738');
  for(const v of [6,31,w-25,w-3]){
    box(v,86,5,33,'#102845');box(v,85,5,2,'#ce8761');box(v+1,87,1,28,'#6d545b');
  }
  box(0,92,w,2,'#142741');box(0,91,w,1,'#c98260');
  box(0,109,w,h-109,'#392e45');
  for(let y=110;y<h;y+=5){
    box(0,y,w,4,'#855452');box(0,y,w,1,'#ba755c');
    for(let i=0;i<16;i++)box(rnd()*w,y+2,3+rnd()*12,1,'#693f4b');
    for(let x=22+rnd()*31;x<w;x+=76)box(x,y,2,4,'#392e45');
  }
}

export function PartnerPicture({gift,leaving,label,settings,scene,english}:{english?:boolean;gift?:Accessory;leaving:boolean;label:string;settings:DailyOptions;scene?:{kind:Motion;day?:number}}){
  const options=useRef(settings);options.current=settings;
  const request=useRef(scene);request.current=scene;
  const animate=useRef<(motion?:Motion|null)=>void>();
  useEffect(()=>{animate.current?.(scene?.kind??null);},[scene]);
  useEffect(()=>{animate.current?.();},[settings.coat,settings.collar,settings.toy,settings.days]);
  const keeper=useRef<HTMLButtonElement>(null),land=useRef<HTMLCanvasElement>(null);
  const ref=useRef(gift);ref.current=gift;
  const action=useRef<(leave:boolean|'wave')=>void>();
  const paint=useRef<()=>void>();
  useEffect(()=>{paint.current?.();},[gift]);
  useEffect(()=>{action.current?.(leaving);},[leaving]);
  useEffect(()=>{
    const button=keeper.current,bg=land.current;
    if(!button||!bg||!window.ResizeObserver)return;
    const stage=button.parentElement!;
    let gone=false,raf=0;
    const observer=new ResizeObserver(()=>{paint.current?.();});
    observer.observe(stage);
    evening(bg);
    void sprites().then(([sheet,cat])=>{
      if(gone)return;
      const render=pixelCompanionPainter(button,()=>sheet,()=>cat);
      const s=createCompanion(stage.clientWidth||300,stage.clientHeight*2.25,913,true);
      s.x=s.targetX=s.width*.54;s.kitten!.x=.33;
      const quiet=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      setDaily(s,options.current);
      if(request.current)cueDaily(s,request.current.kind);
      animate.current=(motion)=>{
        setDaily(s,options.current);
        if(motion===null){
          cueDaily(s,undefined);
          if(!quiet&&Math.abs(s.x-s.width*.54)>s.width*.08)sendCompanion(s,s.width*.54);
        }else if(motion)cueDaily(s,motion);
        if(quiet){advanceCompanion(s,0,stage.clientWidth,stage.clientHeight*2.28,true);s.footY=stage.clientHeight*.924;}
        render(s,ref.current);
      };
      let last=0;
      function frame(now:number){
        if(gone)return;
        if(now-last>30||!last){
          const width=stage.clientWidth,height=stage.clientHeight;
          if(width&&height){
            if(request.current?.kind==='signal'&&s.daily?.motion!=='signal')cueDaily(s,'signal');
            advanceCompanion(s,last?Math.min(now-last,90):0,width,height*2.28,quiet);s.footY=height*.924;
            if(s.action==='idle')s.nextIdle=s.clock+2000;
            if(s.daily&&!s.daily.motion&&s.daily.turn===2)s.daily.turn=0;
            render(s,ref.current);
          }
          last=now;
        }
        if(!quiet)raf=requestAnimationFrame(frame);
      }
      paint.current=()=>{render(s,ref.current);};
      action.current=(choice)=>{
        if(choice==='wave')reactCompanion(s);
        else if(!quiet)sendCompanion(s,s.width*(choice?.94:.54));
        render(s,ref.current);
      };
      frame(performance.now());
    }).catch(()=>{});
    return ()=>{gone=true;observer.disconnect();cancelAnimationFrame(raf);paint.current=undefined;action.current=undefined;animate.current=undefined;};
  },[]);
  return <div className="wt-pier" data-scene={scene?.kind}>
    <canvas ref={land} width={216} height={126} aria-hidden="true"/>
    {scene?.day&&scene.day>=180&&<div className="wt-sky-lights" key={scene.day} aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{left:((i*17)%97)+'%',animationDelay:-(i*1.27)+'s',animationDuration:(6+i%7)+'s'}}/>)}</div>}
    <div className="wt-pier-caption">{label}</div>
    <Companion pixel preview english={english} ref={keeper} onReact={()=>action.current?.('wave')}/>
  </div>;
}

export function SuitThumbnail({gift}:{gift?:Accessory}){
  const preview=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=preview.current;if(!el||typeof window.ResizeObserver!=='function')return;
    let disposed=false;
    void sprites().then(([sheet,cat])=>{
      if(disposed)return;
      const button=document.createElement('button');
      const src=document.createElement('canvas');button.append(src);
      const render=pixelCompanionPainter(button,()=>sheet,()=>cat);
      const s=createCompanion(300,480,47,true);
      render(s,gift);
      const c=el.getContext('2d');if(!c)return;
      c.imageSmoothingEnabled=false;c.clearRect(0,0,120,96);
      c.drawImage(src,src.width*.17,src.height*.01,src.width*.66,src.height*.53,0,0,120,96);
    }).catch(()=>{});
    return ()=>{disposed=true;};
  },[gift]);
  return <canvas className="wt-suit-thumb" aria-hidden="true" ref={preview} width={120} height={96}/>;
}

export function PetThumbnail({style}:{style:DailyOptions}){
 const el=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
   const dest=el.current;if(!dest||!window.ResizeObserver)return;
   let gone=false;
   void sprites().then(([,sheet])=>{
     if(gone)return;
     const wrap=document.createElement('div'),button=document.createElement('button'),canvas=document.createElement('canvas');
     wrap.append(button,document.createElement('span'),canvas);
     const s=createCompanion(480,660,39,true);setDaily(s,style);
     kittenPainter(button,()=>sheet)(s);
     const c=dest.getContext('2d');if(!c)return;
     c.imageSmoothingEnabled=false;c.clearRect(0,0,160,80);c.drawImage(canvas,0,0,160,80);
   }).catch(()=>{});
   return ()=>{gone=true;};
 },[style.coat,style.toy,style.collar]);
 return <canvas ref={el} width={160} height={80} className="wt-suit-thumb" aria-hidden="true"/>;
}
