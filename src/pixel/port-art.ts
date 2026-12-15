import type {PortSignal} from '../port.ts';

const navy='#142645',slate='#30466a',dusk='#526386',silver='#93c0ca',ivory='#fff1cc';
const gold='#ffcb72',brick='#c95752',red='#84394d',scarlet='#ff825c',teal='#25868d';
const lamps={
  idle:['#344d69','#7395a4','#c7d6c5'],
  working:['#12acd7','#65efff','#d7ffff'],
  approval:['#fd9c27','#ffcf3a','#fffbb0'],
  done:['#1baf78','#49fdaa','#d7ffbf'],
  failed:['#df492a','#ff8130','#ffe591'],
} as const;
type Rect=(color:string,x:number,y:number,w?:number,h?:number)=>void;

/** A separate harbour silhouette for short displays, with a taller lantern
 * and a simplified hull. Draw directly on the device pixel lattice, no CSS
 * blurs, readbacks, external fonts, gradients, or storage between paints. */
export function drawPort(ctx:CanvasRenderingContext2D,signal:PortSignal,now=Date.now(),compact=false,reduced=false){
  const {width,height}=ctx.canvas;
  if(!width||!height)return;
  const w=compact?76:160,h=compact?36:72;
  const k=Math.min(width/w,height/h),left=Math.round((width-w*k)/2),top=Math.round((height-h*k)/2);
  const {state}=signal,[shade,light,core]=lamps[state];
  const active=state!=='idle',working=state==='working',alert=state==='approval';
  const count=active?Math.max(0,Math.min(3,signal.count|0)):0;
  const t=reduced?0:Math.floor((now%720000)/120)*.12;
  const elapsed=reduced||!signal.since?8:Math.max(0,now-signal.since)*.001;
  const wall=compact?13:27,eye=compact?10:18;
  const deck=compact?27:53;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,width,height);
  let last='';
  const box:Rect=(color,x,y,a=1,b=1)=>{
    if(color!==last){ctx.fillStyle=color;last=color;}
    const sx=Math.round(x*k),sy=Math.round(y*k);
    const sw=Math.round((x+a)*k)-sx,sh=Math.round((y+b)*k)-sy;
    if(sw>0&&sh>0)ctx.fillRect(left+sx,top+sy,sw,sh);
  };
  // Broad patches of moving, translucent shallows hug the rocks.
  const drift=Math.round(Math.sin(t*Math.PI/3));
  for(let i=0;i<5;i++){
    const y=deck+i*(compact?1:2)+2,cut=(i%2===0?5:1)+i;
    box(i%2?'#24849f9c':'#153a5e93',cut+drift,y,w-cut*(compact?2:3),compact?1:2);
  }
  for(let i=0;i<(compact?15:31);i++){
    const x=2+(i*37)%(w-12),y=deck+(i*7)%(h-deck-1);
    const sh=Math.round(Math.sin(i+t*Math.PI/2));
    box(i%4===0?'#baf9efcf':i%4===1?'#285073ca':'#39bebdbe',x+sh,y,1+i%(compact?4:8));
  }
  // Rotating searchlight: narrow when facing the viewer, broad at grazing incidence.
  if(active){
    const sweep=working?Math.cos(t*Math.PI/3):1;
    const beam=working?Math.floor(sweep*(compact?36:81)):compact?14:30;
    const length=beam<0?Math.min(-beam,wall-1):beam;
    const level=working?Math.sin(t*Math.PI/3)*.10-.015:0;
    for(let i=0;i<length;i+=2){
      const depth=1+Math.floor(i*.12),y=Math.round(eye+level*i),x=wall+(beam<0?-i:i);
      const alpha=['4f','35','25','16','09'][Math.floor(5*i/length)];
      box(light+alpha,x,y-depth,2,2*depth+1);
      box(core+alpha,x,y,2);
    }
    for(let n=3;n>0;n--){
      const a=(compact?1:2)*n+2;
      box(light+['','6b','30','15'][n],wall-a,eye-a,2*a+1,2*a+1);
    }
  }
  if(compact){
    box(navy,9,9,9,18);box(navy,8,23,11,5);
    box(ivory,10,14,7,11);box(silver,15,14,2,11);
    box(brick,10,17,7,3);box(red,15,17,2,3);box(navy,12,22,3,5);
    box(dusk,13,23,1,4);box(navy,8,13,11,2);
    box(navy,12,4,3,2);box(navy,10,5,7,3);box(navy,8,7,11,2);
    box(brick,11,6,5,2);box(scarlet,12,5,2,2);
    box(navy,13,1,1,4);box(gold,13,1,2);
    box(shade,10,9,7,4);box(light,11,9,4,4);box(core,12,9,2,3);
    box(navy,5,25,6,3);box(teal,6,25,4);box(navy,2,27,21,3);
    box(dusk,4,27,12,2);box(slate,8,28,10,2);box(teal,2,30,17);
  }else{
    // Lantern room, flared brick tower, twin windows, handrail and weather vane.
    for(let i=0;i<4;i++){
      const x=20-i,y=25+i*7;
      box(navy,x,y,15+2*i,8);
      box(i%2?brick:ivory,x+1,y,13+2*i,8);
      box(i%2?red:silver,30+i,y,4+i,8);
      box(i%2?scarlet:'#fff9e5',x+2,y,2,7);
    }
    box(navy,23,45,7,9);box(slate,24,46,5,7);box(dusk,24,46,2,6);box(gold,28,49);
    for(const y of [28,38]){
      box(navy,25,y,4,5);box(active?gold:slate,26,y+1,2,3);box(silver,24,y+5,6);
    }
    box(navy,19,14,17,10);box(shade,20,15,15,8);box(light,22,15,10,7);
    box(core,24,16,6,5);box(core,26,15,2,7);box(navy,21,15,1,8);box(navy,32,15,1,8);
    box(navy,16,23,23,3);box(slate,18,24,19);box(navy,15,20,25);
    for(let i=15;i<=39;i+=4)box(navy,i,20,1,4);
    box(navy,27,2,1,6);box(gold,27,1,2,2);
    box(navy,28,3,7,3);box(scarlet,28,3,5,2);box(scarlet,33,4,2);
    for(let i=0;i<5;i++){
      box(navy,24-2*i,7+i,7+4*i,2);
      box(i<3?scarlet:brick,25-2*i,8+i,5+4*i);
      box(red,28+i,8+i,2+i);
    }
    box(navy,15,13,25,2);box(slate,17,13,21);
    // A little copper-roofed engine shed and the timber pier.
    box(navy,36,42,13,12);box(silver,37,45,10,8);box(ivory,37,44,6,8);
    box(navy,40,46,3,4);box(active?gold:dusk,41,47,1,2);
    box(navy,38,40,9,4);box(navy,35,42,15,3);box(brick,37,42,11,2);box(scarlet,38,41,8);
    for(let x=48;x<=68;x+=9){
      box(navy,x,48,3,11);box('#aa7368',x,49,2,7);box(gold,x,48,2);
    }
    box(navy,40,51,31,4);box('#c28157',41,52,29);box(gold,44,52,10);
    const stone=(x:number,y:number,l:number,v:number)=>{
      box(navy,x+2,y,l-4,v);box(navy,x,y+2,l,v-3);box(slate,x+1,y+2,l-4,v-4);
      box(dusk,x+2,y+1,l-6,3);box('#538482',x+2,y,l-8,2);box('#85cc9d',x+3,y,l-10);
      box(navy,x+l-6,y+4,3,2);box(dusk,x+2,y+6,3);
    };
    stone(6,46,14,10);stone(10,51,26,10);stone(30,50,12,10);stone(2,54,15,8);stone(36,55,14,8);
    box('#83e3cf',7,61,9);box('#83e3cf',22,60,8);box('#3bb5ab',35,62,10);
  }
  // Status never relies on hue alone: a raised pennant, a homebound ship, or a flare.
  const spark=(x:number,y:number,color:string)=>{
    box(color,x-1,y,3);box(color,x,y-2,1,5);
  };
  if(alert){
    const x=compact?24:50,y=compact?11:20,wind=Math.round(Math.sin(t*Math.PI));
    box(navy,x, y,compact?1:2,deck-y);box(gold,x,y-1,2,2);
    const a=compact?6:12;
    for(let i=0;i<a+2;i++){
      const h=Math.max(1,compact?7-i:11-Math.floor(i*.74));
      const v=y+2+Math.round((i/a)*wind+i*.35);
      box(navy,x+i+1,v-1,1,h+2);box(i<3?shade:light,x+i+1,v,1,h);
    }
    box(core,x+2,y+2,compact?2:5,1);
  }
  if(state==='failed'||state==='done'){
    const x=compact?28:52,y=compact?9:16;
    if(state==='failed'){
      box(navy,x-2,y-5,5,7);box(navy,x-2,y+2,5,4);
      box(light,x-1,y-4,3,5);box(core,x-1,y-4,1,4);box(light,x-1,y+3,3,2);
    }else{
      spark(x,y,core);spark(x+6,y-3,light);
    }
  }
  if(active){
    const flare=reduced?0:Math.round(Math.cos(t*Math.PI)*2);
    box(core,wall+flare-1,eye-1,3,3);
    if(flare===2)spark(wall,eye,core);
    for(let i=0;i<3;i++)box(light+'bf',wall-3+i*2+drift,deck+(compact?4:10)+i*2,compact?3:6-i);
  }
  function vessel(x:number,y:number,sail:string,small:boolean){
    // Port-facing sailboats with mast, pennant, two sails, waterline and bow foam.
    if(small){
      box(navy,x-7,y-2,14,2);box(navy,x-5,y,9);box(sail,x-5,y-2,9);
      box(navy,x,y-12,1,10);box(sail,x+1,y-12,3);
      for(let j=0;j<4;j++){
        box(ivory,x-j-1,y-10+j*2,j+1,2);box(sail,x+1,y-9+j*2,1+j,2);
      }
      box('#b6f5ed',x-7,y+1,8);box('#b6f5ed',x+4,y+2,5);
      return;
    }
    box(navy,x-14,y-5,28,3);box(navy,x-12,y-2,24,2);box(navy,x-9,y,17);
    box(brick,x-11,y-4,21,2);box(gold,x-11,y-4,8);box(red,x+4,y-4,6);
    box(navy,x,y-26,2,21);box(sail,x+2,y-26,7,3);box(ivory,x+2,y-26,3);
    for(let j=0;j<8;j++){
      box(navy,x-j-2,y-22+j*2,j+2,2);box(j>=6?silver:ivory,x-j-1,y-22+j*2,j+1,2);
      box(navy,x+2,y-20+j*2,j+3,2);box(j>=6?brick:sail,x+2,y-20+j*2,j+2,2);
    }
    box('#d2fbef',x-15,y,5);box('#9fe6d8',x-10,y+1,13);box('#9fe6d8',x+11,y+1,9);
  }
  const home=state==='done'||state==='failed';
  if(count>1)vessel((compact?39:85)+2*drift,deck-3, '#89cfee',true);
  if(count>2)vessel((compact?53:112)-drift,deck-6, '#d8acff',true);
  if(home){
    const distance=1-Math.min(1,elapsed/4.1);
    const x=(compact?31:77)+Math.round(distance*distance*(compact?32:62));
    vessel(x,deck+(compact?3:5)+drift,light,compact||count>0);
  }
  if(count>0){
    const x=(compact?62:132)+Math.round(Math.cos(t*Math.PI/6)*(compact?3:6));
    vessel(x,deck+(compact?2:4)-drift,alert?light:'#f2a156',compact);
  }
}
