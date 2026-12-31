import type {Brush,Suit} from './wardrobe-art.ts';

/** Patterns in the 320-unit pose coordinates. Each plate stays in the sprite's
 * local frame, so it can be mirrored without flipping the light or misplacing a hand. */
type Pair=readonly [number,number];
type NewSuit=Exclude<Suit,'rain'|'winter'|'star'>;
const ink='#211e3b',ivory='#fff3dc',white='#fffcf0',gold='#ffc458',brass='#b16839',lemon='#ffec98',rose='#ed6262';
const midnight='#273658',ice='#86f3ed',sea='#23788a',petal='#ffc7c5',blush='#efc19c';
// shadow, midtone, facing fabric, satin sheen, braid, contrast, jewel
const colors:Record<Suit,readonly string[]>={
  rain:       ['#543138','#9a4931','#df7928','#fcae30','#fff1b9','#236076','#73e2ce'],
  winter:     ['#421e41','#761944','#a02b45','#ce4243','#ffeebd','#462245','#ffdb8c'],
  star:       ['#2e2459','#483974','#5e46a0','#8e6cca','#ffcf72','#3a285d','#74e1ec'],
  researcher: ['#505278','#899cb2','#c8dedf','#fff8e8','#fffcf5','#1d7782','#93ebe8'],
  captain:    ['#151935','#242749','#2e416e','#3b5c88','#ffd580','#b94245','#ffdf99'],
  coffee:     ['#592b38','#853c2b','#b35b34','#e59556','#ffedbf','#6a363b','#f9c47b'],
  beach:      ['#286787','#48a4b2','#8ddbd4','#fff4d6','#fffee9','#d15048','#ff9675'],
  polar:      ['#3e4269','#516489','#7896bf','#a4c8dc','#ffffed','#8f324e','#ff8492'],
  astro:      ['#1b1536','#292052','#393273','#564a96','#fbc574','#1a2245','#72e0f4'],
  spring:     ['#50183b','#931b39','#cc2739','#f24f41','#ffd170','#63173c','#ff9f48'],
  surf:       ['#064365','#087f8d','#10b1b5','#70e9df','#fff7ce','#f9575a','#ffcc52'],
  pearl:      ['#68447e','#9981bb','#d8c1ee','#fff3fa','#fff6c5','#834c82','#8df8ef'],
  navigator:  ['#103048','#155165','#22788b','#6ec8ca','#ffda76','#632d49','#ffe698'],
  sakura:     ['#6d204b','#a03164','#d95778','#ff8c96','#fff1ca','#306877','#7fe4d3']
};
function gem(p:Brush,x:number,y:number,r:number,c:string){
  p.fill(c,x,y-r,x+2,y-2,x+r,y,x+2,y+2,x,y+r,x-2,y+2,x-r,y,x-2,y-2);
  p.box(white,x-2,y-2,4,4);
}
function blossom(p:Brush,x:number,y:number,r:number,base:string,light:string){
  // Five notched petals in two layers, with an off-centre fleck on each petal.
  for(let i=0;i<5;i++){
    const a=2*Math.PI*i/5-1.6;
    const u=x+Math.round(r*.69*Math.cos(a)),v=y+Math.round(r*.69*Math.sin(a));
    const d=Math.max(3,Math.round(r*.47));
    p.disk(base,u,v,d+1);p.disk(light,u+1,v-1,d-1);p.box(white,u-1,v-d+2,2,2);
  }
  p.disk(brass,x,y,Math.round(r*.4));p.disk(gold,x,y-1,Math.max(2,Math.round(r*.3)));
}
function shell(p:Brush,x:number,y:number,r:number,c:string,d:string){
  for(let j=-2;j<=2;j++){
    const u=x+Math.round(j*r*.47),v=y+Math.round(r*(Math.abs(j)*.24-.64));
    p.seam(d,Math.max(4,Math.round(r*.55)),x+j*2,y+r*.63,u,v);
    p.seam(c,Math.max(2,Math.round(r*.4)),x+j*2,y+r*.52,u,v);
    p.box(white,u-1,v-1,3,3);
  }
  p.disk(brass,x,y+r*.66,4);p.disk(white,x,y+r*.62,3);
}
function bow(p:Brush,x:number,y:number,w:number,d:string,c:string,t:string){
  const {fill,box,disk}=p;
  for(const i of [-1,1]){
    const edge=x+i*w;
    fill(ink,x,y-4,edge,y-w*.7,edge+i*3,y+2,edge,y+w*.54,x,y+4);
    fill(d,x,y-2,edge-i*2,y-w*.55,edge,y+1,edge-i*2,y+w*.41,x,y+2);
    fill(c,x+3*i,y-1,edge-i*3,y-w*.48,edge-i*3,y-2,x+6*i,y+2);
    box(t,edge-i*4-2,y-w*.28,3,3);
  }
  disk(ink,x,y,7);disk(t,x,y,5);disk(white,x-1,y-1,2);
}

// Waist, three independently moving points on the lower hem, and the near shoulder.
// Diagonal anchor order matters: when the right knee lifts the skirt tilts up by 32px.
type Pattern=readonly [number,number,number,number,number,number,number,number];
function pattern(row:number,f:number,carry:boolean):Pattern{
  if(carry)return f===3?[159,175,121,232,166,245,211,230]:[165,163,121,231,165,244,211,232];
  if(row===1)return ([
    [181,164,119,229,171,245,227,229],[179,164,115,222,165,242,219,237],
    [181,164,118,230,171,246,226,232],[178,164,115,220,166,242,217,237]
  ] as const)[f];
  if(row===2)return ([
    [183,165,108,211,174,240,226,211],[179,156,112,188,153,206,209,176],
    [181,165,112,212,174,238,223,220],[180,156,113,185,157,203,212,169]
  ] as const)[f];
  const dy=row===0&&f!==0?-2:0;
  return [175,163+dy,119,246+dy,171,260+dy,223,244+dy];
}

/** Restore neither skin nor fur by sampling them. Leave openings in the cut
 * for each foreground sleeve and for the cat itself. */
function openings(r:number,f:number,carry:boolean):number[][]{
  if(carry){
    if(f===1)return [[180,118,209,113,233,124,233,192,172,194,154,177,173,160,181,149]];
    if(f===2)return [[175,111,212,100,240,102,239,172,199,179,168,181,162,158,184,150]];
    if(f===3)return [[178,174,195,164,210,178,228,216,194,226,173,195],[213,162,224,152,266,220,240,222]];
    return [[167,167,186,149,228,196,205,205,181,187],[209,151,226,142,260,184,232,191,212,173]];
  }
  if(r===1)return [f%2===1?[169,162,220,141,234,165,204,183,176,177]:[199,158,242,145,240,170,206,179]];
  if(r===2){
    if(f===2)return [[133,155,154,143,188,177,172,189,154,184]];
    return [f%2===1?[192,145,242,121,260,152,212,164]:[202,153,246,131,260,162,212,179]];
  }
  if(r===3){
    if(f===1)return [[129,119,141,117,155,150,146,169,121,172,117,145],[196,160,222,158,224,207,193,207,194,180]];
    if(f===2)return [[97,65,137,110,131,133,91,120],[206,163,220,151,263,198,235,214]];
    if(f===3)return [[126,164,152,154,168,167,164,185,139,183],[205,162,219,150,260,200,234,213]];
  }
  const dy=r===0&&f!==0?-2:0;
  return [[149,161+dy,163,157+dy,177,178+dy,187,157+dy,202,160+dy,198,181+dy,187,201+dy,176,202+dy,165,196+dy,146,170+dy]];
}

const cutCache=new Map<number,number[][]>();
export function occlusion(r:number,f:number,carry:boolean){
  const key=carry?16+f:r*4+f;
  const cached=cutCache.get(key);
  if(cached)return cached;
  const result:number[][]=[];
  for(const points of openings(r,f,carry)){
    for(let row=32;row<113;row++){
      const y=row*2+1;
      const edges:number[]=[];
      for(let a=0,b=points.length-2;a<points.length;b=a,a+=2){
        const y1=points[a+1],y2=points[b+1];
        if((y1>y)!==(y2>y)){
          const x=points[a]+(points[b]-points[a])*(y-y1)/(y2-y1);
          edges.push(Math.round(x*.5)*2);
        }
      }
      // Shapes on a row are authored from left to right. Each may be concave.
      if(edges.length)(result[row]??=[]).push(...edges.sort((a,b)=>a-b));
    }
  }
  cutCache.set(key,result);
  return result;
}

function skirt(p:Brush,s:Suit,cut:Pattern,r:number,frame:number){
  const [dark,shade,cloth,light,trim,contrast,jewel]=colors[s];
  const {fill,seam,disk,box}=p;
  const [x,y,l,yl,mid,ym,right,yr]=cut;
  const wide=s==='beach'||s==='pearl'||s==='sakura'||s==='spring';
  const sprint=r===2&&frame%2===1;
  const extension=r===2?0:r===1?3:s==='pearl'?14:wide?10:s==='researcher'||s==='astro'?6:4;
  const spread=wide?9:s==='polar'||s==='astro'?5:3;
  // Map from pleat coordinates to the current hem, not a rigid screen-space triangle.
  function at(u:number,v:number):Pair{
    const ease=1-(1-Math.min(1,Math.abs(u)))**1.75;
    const hx=mid+Math.abs(u)*((u<0?l-spread:right+spread)-mid);
    const hy=ym+extension+ease*ease*((u<0?yl:yr)-ym);
    // Bell skirts flare earlier than the walking coat. Let the hem of the
    // sun dress and ball gown ripple independently of the underlying pleats.
    const flare=(u>0?(sprint?5:13):6)*(wide?1.16:1);
    const curve=4*v*(1-v)*u*flare;
    const ripple=(s==='pearl'||s==='beach'?Math.cos(17*u)*2.2:0)*v;
    return [Math.round((x+u*18)*(1-v)+hx*v+curve),Math.round(y+(hy-y)*v+ripple)];
  }
  function strip(a:number,b:number,top:number,bottom:number,c:string){
    const points:number[]=[];
    for(let j=0;j<=8;j++)points.push(...at(a+(b-a)*j/8,top));
    if(bottom-top>.2)for(let j=1;j<6;j++)points.push(...at(b,top+(bottom-top)*j/6));
    for(let j=8;j>=0;j--)points.push(...at(a+(b-a)*j/8,bottom));
    if(bottom-top>.2)for(let j=5;j>=1;j--)points.push(...at(a,top+(bottom-top)*j/6));
    fill(c,...points);
  }
  strip(-1.03,1.03,-.04,1.03,ink);
  strip(-.99,1,0,1,dark);
  strip(-.93,.92,0,.96,shade);
  strip(-.71,.82,0,.95,cloth);
  for(const [u,w] of [[-.82,.09],[-.5,.12],[-.12,.20],[.24,.17],[.65,.13]]){
    fill(u<-.7?dark:shade,...at(u,.06),...at(u-w,.96),...at(u+.03,.94));
    fill(u<-.65?cloth:light,...at(u+.02,.11),...at(u+.04,.92),...at(u+w,.93));
  }
  if(s==='captain'||s==='researcher'){
    // Split coat over a dark pleated skirt.
    fill(dark,...at(.10,0),...at(.48,.88),...at(.14,.94),...at(-.16,.91));
    seam(trim,3,...at(.10,.05),...at(-.14,.91));
    seam(trim,3,...at(.13,.05),...at(.46,.87));
    for(const j of [.21,.42,.62]){
      for(const i of [-.21,.5]){
        const [u,v]=at(i,j);
        disk(s==='captain'?brass:shade,u,v,3);box(trim,u-2,v-2,3,3);
      }
    }
    if(!sprint){
      for(const i of [-.69,.71])seam(s==='captain'?gold:contrast,4,...at(i-.11,.46),...at(i+.09,.5));
    }
  }else if(s==='coffee'){
    // Checked skirt and a barista apron tied under the knit cardigan.
    for(const v of [.37,.62,.83])strip(-.94,.94,v,v+.05,dark);
    for(const u of [-.78,-.46,-.13,.17,.49,.74])seam('#fbc787',2,...at(u,.06),...at(u,.89));
    // Rounded linen apron, shaded folds and a small embroidered coffee bean.
    // The piping follows the pose-specific fall of the skirt.
    const apron=(c:string,extent:number,drop:number)=>{
      fill(c,...at(-extent+.09,.01),...at(extent+.09,.01),...at(extent+.13,.38),
        ...at(extent+.05,drop-.13),...at(extent-.09,drop-.04),...at(.08,drop),
        ...at(.25-extent,drop-.04),...at(.12-extent,drop-.14),...at(.05-extent,.38));
    };
    apron(brass,.59,.79);apron(blush,.53,.76);apron(ivory,.44,.69);
    for(const u of [-.21,.37]){
      fill(blush,...at(.07,.05),...at(u,.64),...at(u+.07,.60));
    }
    for(let i=0;i<7;i++){
      const u=.145*i-.35;
      disk(ivory,...at(u,.73-.51*(u-.07)**2),4);
    }
    if(!sprint){
      const [a,b]=at(.09,.51);
      disk(shade,a,b,7);
      seam(light,2,a+3,b-4,a,b-2,a,b+1,a-4,b+4);
    }
  }else if(s==='beach'||s==='pearl'){
    for(const v of [.1,.41,.66]){
      strip(-.82,.92,v-.1,v+.16,cloth);
      for(let j=0;j<6;j++){
        const a=j*.28-.81,b=a+.28;
        fill(light,...at(a,v-.1),...at(b,v-.1),...at(b,v+.1),...at(b-.15,v+.15),...at(a,v+.12));
      }
    }
    if(!sprint)for(const u of [-.57,.06,.64]){
      const [px,py]=at(u,.55);
      if(s==='beach')blossom(p,px,py,6,contrast,petal);
      else shell(p,px,py,6,white,shade);
    }
  }else if(s==='spring'||s==='sakura'){
    const [a,b]=at(-.31,.95);
    seam(shade,10,...at(.58,0),a,b);
    seam(trim,3,...at(.58,0),a,b);
    if(!sprint)for(const [u,v,sz] of [[-.65,.67,7],[-.39,.46,4],[.48,.62,8],[.64,.43,4],[.12,.78,4]]){
      blossom(p,...at(u,v),sz,s==='spring'?brass:'#af3258',s==='spring'?gold:petal);
    }
  }else if(s==='star'||s==='astro'){
    strip(-1,1,.65,.96,dark);
    for(const j of [-.77,-.45,-.27,.13,.36,.61,.78]){
      const [px,py]=at(j,.68+.12*Math.cos(j*14));
      gem(p,px,py,Math.abs(j)>.4?5:8,j<0?trim:jewel);
    }
  }else if(s==='surf'){
    strip(-.98,.98,.13,.25,contrast);
    for(const j of [-.49,.49]){
      seam(trim,5,...at(j,.09),...at(j*1.46,.90));
      seam(contrast,4,...at(j-.08,.13),...at(j*1.46-.12,.86));
    }
    strip(-.95,.95,.74,.86,contrast);
    if(!sprint)blossom(p,...at(-.35,.57),9,'#ab2754',contrast);
  }else if(s==='polar'||s==='winter'){
    strip(-.89,.89,.56,.79,shade);
    if(!sprint)for(let i=0;i<7;i++){
      const u=i*.25-.75;
      const [a,b]=at(u,.68);
      fill(trim,a,b-6,a+4,b,a,b+6,a-4,b);
    }
    strip(-.96,.96,.81,.91,blush);
  }else if(s==='rain'){
    strip(-.98,.94,.60,.73,contrast);
    for(const j of [-.53,.53])seam(ivory,3,...at(j,.08),...at(j*1.4,.88));
    for(const j of [.22,.42,.60])disk(contrast,...at(.12,j),4);
  }
  strip(-.97,.96,.885,.922,trim);
  if(!sprint){
    for(const u of [-.72,-.35,.03,.41,.78]){
      const [hx,hy]=at(u,.95);
      box(dark,hx-4,hy-1,5,3);
      box(light,hx+1,hy-1,4,2);
    }
    if(s==='pearl'||s==='beach'){
      for(let j=0;j<8;j++){
        const u=j*.22-.88;
        fill(trim,...at(u,.89),...at(u+.22,.89),...at(u+.12,1));
      }
    }
  }
  if(s==='pearl'||s==='polar'||s==='sakura')for(let i=0;i<15;i++)disk(trim,...at(i*.126-.88,.9),i%2?2:3);
}


export function tailor(p:Brush,s:Suit,r:number,f:number,carry:boolean,neck:Pair){
  const [dark,shade,cloth,light,trim,contrast,jewel]=colors[s];
  const {box,fill,disk,seam}=p;
  const cut=pattern(r,f,carry);
  const [waist,wy]=cut,[x,y]=neck;
  skirt(p,s,cut,r,f);
  const back=r===2?x-55:r===1?x-41:x-39;
  const front=r===2||r===1?x+23:x+40;
  const hem=y+(r===2?11:30),button=x+(r===1?12:r===2?8:6);
  fill(ink,x-19,y-1,x+14,y+2,x+27,y+17,waist+19,wy+5,waist-18,wy+5,x-27,y+19);
  fill(shade,x-16,y+2,x+12,y+3,x+24,y+17,waist+16,wy+3,waist-16,wy+4,x-24,y+18);
  fill(cloth,button-19,y+6,button+11,y+9,waist+16,wy,waist-11,wy);
  if(s==='polar'||s==='coffee'){
    for(let j=0;j<4;j++){
      const t=waist-14+j*8;
      seam(light,2,t+4,y+21,t,y+28,t+3,y+33,t,wy-5);
    }
  }
  const scarf=s==='spring'||s==='sakura',blazer=s==='captain'||s==='researcher';
  const belt=scarf?16:s==='beach'||s==='pearl'?10:7;
  box(dark,waist-19,wy-belt,39,belt+3);box(s==='polar'?light:contrast,waist-17,wy-belt+2,35,belt-1);
  box(trim,waist-17,wy-belt/2,35,2);disk(dark,waist+4,wy-belt*.5,5);disk(jewel,waist+4,wy-belt*.5,3);
  if(scarf)bow(p,waist-21,wy-7,14,dark,contrast,trim);
  if(s==='beach'||s==='pearl')bow(p,waist+4,wy-3,16,dark,contrast,jewel);
  const cape=s==='navigator'||s==='astro'||s==='star'||s==='pearl'||s==='polar';
  const w=cape?8:2;
  const tailored=s==='captain'||s==='coffee'||s==='sakura';
  for(const dir of [-1,1]){
    const edge=dir<0?back-w:front;
    const sh=x+(dir<0?-21:18),sy=y+4;
    const fy=dir<0?hem+w:y+29;
    const tip=button+dir*(scarf?2:13);
    if(tailored){
      // Rounded, asymmetric sleeves sit above the wrist openings. Keep the
      // outer edge high when the arm lifts or is reaching to pick up the cat.
      const raised=!carry&&r===3&&f>0&&dir<0;
      const end=raised?Math.min(fy-12,sy+15):carry||r===1?sy+18:fy;
      const ex=carry&&dir>0?sh+9:edge;
      const collar=button+dir*9,elbow=sh+dir*9;
      fill(ink,button,y+9,sh,sy-4,elbow,sy,ex,end-6,ex-3*dir,end+1,
        sh-dir*3,end+6,collar,end+3,button,y+21);
      fill(shade,button,y+11,sh,sy-1,elbow-dir*2,sy+2,ex-3*dir,end-6,
        ex-5*dir,end-1,sh-dir*3,end+3,collar,end+1,button,y+18);
      fill(cloth,button,y+11,sh,sy,elbow-dir*2,sy+3,ex-5*dir,end-5,
        sh-dir*6,end,collar,end-3,button,y+19);
      fill(light,sh-dir*3,sy,sh+dir*6,sy+4,ex-dir*6,end-8,sh,sy+9);
      if(s==='captain'){
        // Naval lapel and a sloped gold braid with suspended brass studs.
        fill(dark,button,y+9,sh,sy,sh+dir*3,sy+9,sh-dir*6,sy+10,
          sh,sy+15,button,y+33);
        seam(gold,2,sh,sy+15,button+dir*5,y+28);
        const a=sh+dir*3;
        seam(brass,5,a-dir*5,sy+4,a+dir*4,sy+6,a+dir*9,sy+11);
        seam(trim,2,a-dir*5,sy+3,a+dir*4,sy+5,a+dir*9,sy+10);
        for(const j of [0,1,2]){
          const u=a+dir*(j*4-2),v=sy+9+j*2;
          disk(brass,u,v,3);disk(lemon,u,v-1,2);
        }
      }else if(s==='coffee'){
        seam(light,3,sh,sy+8,sh-dir*2,end-6,collar+dir*3,end-2);
        seam(blush,4,sh-dir*6,sy+2,collar,y+24,waist+dir*10,wy-8);
        seam(trim,2,sh-dir*6,sy+2,collar,y+24);
      }else{
        // The two folded silk panels cross at the waist.
        seam(dark,7,sh-dir*4,sy+2,button,y+21,waist-dir*10,wy-12);
        seam(trim,3,sh-dir*4,sy+1,button,y+20,waist-dir*10,wy-13);
        if(dir<0)blossom(p,sh+dir*3,sy+13,6,dark,petal);
        else gem(p,sh,sy+12,4,trim);
      }
      continue;
    }
    fill(ink,button,y+9,sh,sy-5,edge,fy-8,edge-2*dir,fy+7,tip,fy+9,button,y+22);
    fill(dark,button+dir,y+10,sh,sy-2,edge-3*dir,fy-6,edge-4*dir,fy+5,tip,fy+6,button+dir,y+21);
    fill(s==='beach'?light:cloth,button+2*dir,y+12,sh,sy,edge-5*dir,fy-5,edge-6*dir,fy+1,tip,fy+3,button+dir*3,y+19);
    fill(light,sh,sy+1,sh+dir*7,sy+5,edge-5*dir,fy-4,sh,sy+10);
    seam(trim,3,edge-dir*5,fy-2,tip,fy+2,button+dir*3,y+16);
    if(r!==2||dir>0){
      if(!blazer)seam(shade,3,sh,sy+6,sh-dir*3,sy+11,tip,fy-3);
      seam(light,3,edge-dir*7,fy-8,tip+dir*3,fy-5);
      seam(shade,2,edge-dir*7,fy+2,tip+dir*3,fy+5);
    }
    if(blazer){
      fill(white,button,y+8,sh,sy-1,sh+dir*2,sy+10,sh-dir*7,sy+11,sh,sy+16,button,y+34);
      seam(contrast,2,sh,sy+16,button,y+34);
    }else if(scarf){
      seam(trim,4,sh,sy+1,button+dir*(dir>0?2:-6),y+21,waist+(dir>0?-10:4),wy-13);
      blossom(p,sh,sy+14,6,dark,trim);
    }else if(cape){
      const xx=(edge+tip)*.5;
      gem(p,xx,fy-10,6,trim);box(jewel,xx+dir*7,fy-16,4,4);
    }else if(s==='surf'){
      seam('#ad3350',9,sh,sy+2,button+dir*8,y+18,waist+dir*9,wy-4);
      seam(contrast,7,sh,sy+2,button+dir*8,y+17,waist+dir*9,wy-5);
      seam('#ffc39c',2,sh,sy+1,button+dir*9,y+15,waist+dir*10,wy-7);
      if(dir<0&&r!==2)disk(jewel,sh-5,sy+15,4);
    }
  }
  if(s==='surf'){
    disk(sea,button,y+10,7);disk(gold,button,y+9,5);disk(ivory,button-1,y+8,3);
    seam(ice,2,button,y+16,waist,wy-7);
  }else if(s==='polar'){
    for(let i=0;i<8;i++)disk(ivory,x-20+6*i,y+3+Math.sin(i*.45)*4,7);
    seam(dark,14,x-17,y+8,button,y+12,x+21,y+8);
    seam(contrast,11,x-17,y+8,button,y+12,x+21,y+8);
    seam(jewel,3,x-17,y+5,button,y+9,x+21,y+5);
    seam(contrast,12,x-14,y+8,back+2,hem);disk(ivory,back,hem+3,7);
  }else if(s==='pearl'||s==='beach'||s==='coffee')bow(p,button,y+12,15,dark,contrast,trim);
  else if(s==='captain'||s==='researcher'){
    fill(contrast,button,y+9,button+5,y+19,waist+4,wy-7,waist-2,wy-11);
    disk(dark,button,y+12,6);disk(trim,button,y+11,4);
  }else if(s==='spring')seam(gold,4,button-10,y+11,button+11,y+13);
  else if(s==='astro')gem(p,button,y+16,10,trim);

}

export function charm(p:Brush,s:NewSuit,x:number,y:number,held:boolean){
  const [dark,,cloth,,trim,contrast,jewel]=colors[s];
  const {seam,disk}=p;
  const w=held?12:21;
  seam(ink,held?6:11,x-w,y-3,x+w,y+1);
  seam(cloth,held?4:8,x-w,y-3,x+w,y+1);
  seam(trim,2,x-w,y-4,x+w,y-1);
  const top=y+(held?2:6),r=held?5:9;
  if(s==='pearl')shell(p,x,top,r,white,dark);
  else if(s==='beach'||s==='surf'||s==='sakura')blossom(p,x,top,r,dark,contrast);
  else if(s==='astro')gem(p,x,top,r+3,trim);
  else if(s==='polar'||s==='coffee'||s==='spring')bow(p,x,top,r+4,dark,contrast,trim);
  else {disk(dark,x,top,r);disk(trim,x,top,r-2);disk(jewel,x,top,held?2:4);}
}
export function headwear(p:Brush,s:NewSuit,x:number,y:number){
  const {disk,seam,box,fill}=p;
  const [dark,shade,cloth,light,trim,contrast,jewel]=colors[s];
  if(s==='researcher'){
    // Brass-rimmed dive goggles with paired blue lenses and a head lamp.
    seam(ink,16,x-40,y+23,x-21,y+8,x+16,y+6,x+38,y+14);
    seam(sea,10,x-40,y+23,x-21,y+8,x+16,y+6,x+38,y+14);
    seam(ice,3,x-40,y+22,x-21,y+7,x+16,y+5,x+38,y+13);
    for(const [u,v] of [[x-9,y+9],[x+21,y+6]]){
      disk(ink,u,v,17);disk(brass,u,v,15);disk(gold,u,v-1,14);
      disk(midnight,u,v,12);disk('#1786ac',u,v-1,10);
      fill('#58d6eb',u-9,v+2,u+1,v-10,u+7,v-7,u-4,v+6);
      seam('#d4f9ff',2,u-5,v-3,u,v-7);box(white,u+5,v+1,3,3);
    }
    box(brass,x-43,y+11,12,14);box(gold,x-41,y+12,8,10);box(white,x-40,y+12,5,4);
  }else if(s==='captain'){
    fill(ink,x-39,y+10,x-55,y-6,x-52,y-17,x-30,y-24,x+6,y-29,x+36,y-23,x+50,y-16,x+53,y-5,x+41,y+12,x+31,y+24,x-12,y+20,x-37,y+26);
    fill('#95aac3',x-36,y+8,x-50,y-6,x-48,y-15,x-27,y-21,x+9,y-26,x+33,y-21,x+48,y-13,x+50,y-6,x+35,y+8);
    fill(white,x-34,y+6,x-41,y-12,x-24,y-21,x+8,y-25,x+33,y-20,x+47,y-12,x+48,y-6,x+33,y+6);
    fill(shade,x-37,y+7,x-9,y,x+20,y-4,x+39,y-1,x+37,y+12,x-33,y+23);
    seam(gold,5,x-35,y+16,x,y+8,x+24,y+5,x+39,y+7);
    fill(ink,x-13,y+11,x+35,y+5,x+52,y+12,x+46,y+19,x+27,y+21,x+3,y+18);
    seam(blueEdge,4,x+4,y+14,x+35,y+10,x+47,y+13);
    seam(lemon,2,x+10,y+17,x+34,y+17,x+47,y+15);
    disk(ink,x+11,y-2,14);disk(brass,x+11,y-2,12);disk(shade,x+11,y-2,10);
    disk(gold,x+11,y-8,3);seam(gold,3,x+11,y-7,x+11,y+5);
    seam(gold,3,x+5,y,x+11,y+5,x+17,y);
    disk(brass,x-31,y+13,6);disk(gold,x-31,y+12,4);
  }else if(s==='coffee'){
    fill(ink,x-42,y+19,x-55,y+4,x-52,y-12,x-39,y-19,x-12,y-22,x+27,y-11,x+37,y,x+36,y+10,x+8,y+12,x-34,y+29);
    fill(dark,x-40,y+17,x-51,y+4,x-49,y-11,x-38,y-16,x-11,y-19,x+24,y-9,x+34,y,x+33,y+8,x+8,y+9,x-34,y+25);
    fill(cloth,x-46,y+10,x-47,y-10,x-33,y-16,x-9,y-18,x+24,y-7,x+33,y+2,x+2,y+2,x-28,y+13);
    fill(light,x-38,y-3,x-34,y-12,x-17,y-16,x+10,y-11,x+23,y-5,x-8,y-6);
    seam(ink,7,x-19,y-17,x-21,y-28);seam(brass,4,x-19,y-17,x-21,y-27);
    seam(gold,3,x-34,y+19,x-14,y+10,x+7,y+5,x+31,y+5);
    for(const [u,v] of [[-37,9],[-21,7],[-30,18]]){
      disk(dark,x+u,y+v,9);disk('#754030',x+u,y+v,7);
      seam(trim,2,x+u-4,y+v+4,x+u-1,y+v-1,x+u+4,y+v-4);
    }
  }else if(s==='beach'){
    fill(ink,x-73,y+19,x-65,y+9,x-41,y+3,x-34,y-13,x-22,y-24,x+6,y-28,x+28,y-20,x+38,y-9,x+43,y+2,x+63,y+6,x+74,y+13,x+70,y+21,x+49,y+22,x+23,y+17,x-26,y+24,x-51,y+31,x-71,y+28);
    fill(brass,x-40,y+12,x-31,y-12,x-20,y-21,x+5,y-25,x+27,y-16,x+36,y-6,x+42,y+10);
    fill('#f1bf67',x-34,y+9,x-26,y-14,x-13,y-21,x+6,y-24,x+28,y-14,x+36,y-3,x+37,y+6);
    seam(lemon,5,x-23,y-10,x-8,y-17,x+8,y-18,x+24,y-10);
    for(const [a,b] of [[-14,-8],[-4,-12],[4,-13],[13,-10],[21,-8]])box('#d9924b',x+a,y+b,4,3);
    seam(contrast,11,x-37,y+6,x-16,y+2,x+11,y-3,x+37,y-1);
    seam(jewel,3,x-36,y+3,x-16,y,x+11,y-6,x+36,y-4);
    fill(brass,x-70,y+20,x-36,y+8,x+28,y+1,x+63,y+9,x+70,y+14,x+67,y+19,x+51,y+19,x+27,y+14,x-22,y+21,x-50,y+28,x-67,y+25);
    fill('#f4c778',x-67,y+20,x-36,y+8,x+28,y+1,x+63,y+9,x+69,y+13,x+30,y+9,x-29,y+16);
    seam(lemon,3,x-64,y+17,x-22,y+8,x+30,y+3,x+59,y+9);
    for(const [a,b] of [[-54,18],[-39,13],[-21,14],[-12,11],[1,10],[11,7],[30,7],[52,11]])box('#ce924c',x+a,y+b,4,3);
    blossom(p,x-32,y+6,15,'#ce442d',jewel);blossom(p,x-19,y+10,9,contrast,ivory);
  }else if(s==='polar'){
    fill(ink,x-44,y+21,x-46,y+2,x-36,y-13,x-20,y-23,x+4,y-22,x+26,y-15,x+38,y-4,x+41,y+13,x+13,y+10,x-33,y+27);
    fill(shade,x-42,y+15,x-42,y+3,x-35,y-11,x-19,y-20,x+4,y-19,x+25,y-12,x+35,y-3,x+38,y+8,x+9,y+6);
    fill(cloth,x-33,y+10,x-31,y-7,x-19,y-18,x+4,y-19,x+25,y-12,x+35,y-2,x+31,y+5);
    for(let i=0;i<7;i++){
      const xx=x+(i-3)*9,yy=y+Math.abs(i-3)*3;
      seam(light,3,xx,yy+5,xx*.68+x*.32,yy-12);
    }
    for(let i=0;i<12;i++){
      const xx=x-40+i*7,yy=y+4+Math.round(.006*(xx-x-8)**2);
      disk(dark,xx,yy,10);disk('#d3d8e6',xx,yy-1,8);disk(white,xx+1,yy-4,6);
    }
    for(let i=0;i<12;i++){
      const xx=x-40+i*7,yy=y+4+Math.round(.006*(xx-x-8)**2);
      disk('#f5eded',xx,yy,6);disk(white,xx+1,yy-3,5);
    }
    disk(dark,x-13,y-24,15);disk('#e1dfe8',x-13,y-24,13);disk(white,x-11,y-28,10);
    for(const [a,b] of [[-21,-29],[-9,-32],[-4,-26],[-22,-21]])disk(white,x+a,y+b,5);
    disk(contrast,x-26,y+13,11);gem(p,x-26,y+12,9,ivory);
  }else if(s==='astro'){
    fill(ink,x-67,y+18,x-37,y+5,x-30,y-13,x-15,y-31,x-30,y-36,x+10,y-40,x+35,y-22,x+48,y-1,x+68,y+11,x+54,y+20,x+13,y+16,x-49,y+29);
    fill(shade,x-34,y+5,x-27,y-12,x-9,y-32,x-17,y-35,x+10,y-37,x+32,y-20,x+45,y+2);
    fill(cloth,x-22,y-2,x-10,y-17,x-6,y-30,x+10,y-35,x+28,y-18,x+39,y-2);
    fill(light,x-14,y-1,x+4,y-15,x+9,y-30,x+22,y-18,x+10,y-18,x+4,y-5);
    seam(brass,7,x-34,y+3,x+15,y-6,x+43,y-3);seam(trim,3,x-34,y+2,x+15,y-7,x+43,y-4);
    fill(dark,x-61,y+18,x-34,y+5,x+19,y-1,x+45,y+2,x+63,y+11,x+54,y+17,x+14,y+13,x-46,y+25);
    seam(light,4,x-57,y+17,x-32,y+7,x+19,y,x+46,y+4,x+57,y+10);
    seam(gold,2,x-51,y+23,x-2,y+15,x+28,y+13,x+54,y+15);
    disk(trim,x-24,y+3,16);disk(shade,x-18,y-3,14);
    gem(p,x-14,y+3,10,jewel);gem(p,x+18,y-15,7,trim);
    seam(gold,2,x-52,y+20,x-52,y+35);gem(p,x-52,y+40,9,jewel);
  }else if(s==='spring'){
    for(const dir of [-1,1]){
      const xx=x+dir*37,yy=y+(dir>0?6:13);
      disk(ink,xx,yy,21);disk(dark,xx,yy,18);disk(cloth,xx,yy-3,15);
      fill(light,xx-11,yy-5,xx-7,yy-15,xx+5,yy-16,xx+9,yy-10,xx+2,yy-9,xx-3,yy-4);
      seam(trim,4,xx-13,yy+6,xx,yy+10,xx+15,yy+5);
      seam(brass,3,xx+dir*8,yy+10,xx+dir*13,yy+33);
      disk(trim,xx+dir*12,yy+19,4);box(dark,xx+dir*14-5,yy+28,10,18);
      box(rose,xx+dir*14-3,yy+28,6,15);box(gold,xx+dir*14-5,yy+28,10,4);
      blossom(p,xx-dir*10,yy+7,8,brass,trim);
    }
    seam(brass,4,x-19,y+3,x,y+12,x+19,y+2);seam(gold,2,x-19,y+2,x,y+11,x+19,y+1);
    gem(p,x,y+15,9,lemon);
  }else if(s==='navigator'){
    fill(ink,x-49,y+22,x-55,y+2,x-34,y-22,x+22,y-27,x+43,y-21,x+55,y+3,x+41,y+13);
    fill(dark,x-47,y+19,x-52,y+2,x-33,y-19,x+21,y-23,x+41,y-18,x+52,y+2,x+40,y+10);
    fill(cloth,x-49,y+5,x-35,y-15,x+22,y-20,x+40,y-17,x+49,y,x+13,y-6,x-17,y+1);
    seam(trim,4,x-45,y+13,x-16,y+5,x+17,y-1,x+47,y+5);
    fill(ink,x-15,y+7,x+14,y+1,x+48,y+4,x+62,y+9,x+51,y+15,x+19,y+13);
    seam(gold,3,x-11,y+10,x+18,y+9,x+51,y+13);
    disk(ink,x+3,y-6,15);disk(gold,x+3,y-6,13);disk(shade,x+3,y-6,10);
    fill(ivory,x+3,y-22,x+7,y-9,x+17,y-6,x+7,y-2,x+3,y+8,x-1,y-2,x-11,y-6,x-1,y-9);
    fill(rose,x+3,y-20,x+6,y-6,x,y-6);
    gem(p,x-34,y+10,6,ice);
  }else if(s==='surf'){
    // A split coral sun visor and a hibiscus, with a white UV jacket below.
    fill(ink,x-46,y+16,x-31,y,x-8,y-6,x+22,y-7,x+40,y+1,x+62,y+6,x+61,y+12,x+46,y+18,x+22,y+11,x-16,y+17,x-42,y+29);
    fill(contrast,x-41,y+16,x-27,y+2,x-5,y-3,x+22,y-4,x+37,y+2,x+33,y+8,x+7,y+9,x-15,y+14,x-40,y+24);
    seam(ivory,3,x-33,y+13,x-11,y+4,x+18,y+1,x+35,y+5);
    fill(sea,x+3,y+10,x+22,y+3,x+44,y+4,x+59,y+9,x+46,y+14,x+24,y+9);
    seam(ice,3,x+6,y+9,x+27,y+4,x+48,y+6,x+56,y+8);
    blossom(p,x-30,y+11,16,'#9b2546','#ff6374');blossom(p,x-15,y+10,9,jewel,ivory);
  }else if(s==='pearl'){
    fill(dark,x-41,y+20,x-44,y-8,x-24,y+1,x-16,y-19,x-2,y-6,x+6,y-28,x+16,y-9,x+31,y-21,x+33,y+7);
    fill('#e4acd2',x-39,y+17,x-40,y-4,x-22,y+6,x-14,y-14,x-2,y-2,x+6,y-22,x+14,y-3,x+28,y-16,x+31,y+4);
    seam(trim,4,x-39,y+16,x-18,y+5,x+4,y,x+31,y+3);
    for(const [u,v] of [[-41,-6],[-15,-17],[6,-27],[30,-19],[-29,11],[-12,4],[20,1]]){
      disk(brass,x+u,y+v,6);disk(ivory,x+u,y+v,5);disk(white,x+u+1,y+v-2,3);
    }
    shell(p,x+5,y-4,14,white,shade);gem(p,x+6,y+8,8,jewel);
    for(const dir of [-1,1])for(let j=0;j<4;j++)disk(white,x+dir*(35+j),y+10+j*7,3);
  }else if(s==='sakura'){
    const a=x-33,b=y+12;
    seam(brass,5,a-22,b-22,a+11,b+18);seam(gold,3,a-22,b-22,a+11,b+18);
    for(let j=0;j<3;j++){
      const u=a-14+j*6;
      seam(brass,2,u,b+5,u,b+28+j*6);
      for(let i=0;i<4;i++)disk(i%2?petal:gold,u,b+14+i*5+j*3,3);
      fill(contrast,u,b+28+j*4,u+5,b+35+j*4,u,b+40+j*4,u-4,b+35+j*4);
    }
    fill(contrast,a-6,b+4,a-23,b-17,a-12,b-19,a+5,b,a+12,b-20,a+23,b-15,a+7,b+5);
    blossom(p,a,b,16,'#931743','#ef5176');blossom(p,a+16,b+4,10,shade,petal);blossom(p,a-2,b-15,9,rose,ivory);
    gem(p,x+35,y+11,8,petal);
  }
}
const blueEdge='#376391';
export function fieldGear(p:Brush,s:NewSuit,r:number,f:number,carry:boolean,pocket:Pair){
  const {fill,seam,disk,box}=p;
  const [u,v]=pocket;
  const front=!carry&&(r===0||r===3&&f===0);
  if(carry)return;
  if(!front&&r===3&&f===3)return;
  if(s==='researcher'){
    // A journal hangs from the belt, leaving the illustrated palms intact.
    const x=front?u-41:u-6,y=front?v+3:v+7;
    if(front){
      seam(ink,6,x-6,y-17,x+15,y-38,x+14,y-17);
      seam(brass,3,x-6,y-17,x+15,y-38,x+14,y-17);
      disk(gold,x+15,y-38,3);
    }
    fill(ink,x-17,y-21,x+16,y-17,x+13,y+20,x-21,y+15);
    fill('#92492e',x-15,y-18,x+14,y-15,x+10,y+17,x-18,y+14);
    fill(ivory,x-15,y-18,x+13,y-14,x+11,y+12,x-17,y+12);
    fill(sea,x-14,y-16,x+12,y-12,x+10,y+14,x-17,y+11);
    seam(ice,3,x-12,y-14,x-15,y+9);box(white,x-8,y-9,16,8);
    box('#cf7c44',x-6,y-6,11,2);box(gold,x-1,y+4,5,5);box(ice,x+4,y+5,3,3);
  }else if(s==='astro'){
    const x=front?u:u-5,y=front?v-4:v+8;
    const line=[x-15,y+7,x+20,y-8];
    seam(ink,15,...line);seam(brass,11,...line);seam(gold,6,x-13,y+4,x+21,y-10);
    for(const [dx,dy,k] of [[-18,8,6],[-7,4,6],[8,-3,7],[21,-8,10]]){
      disk(ink,x+dx,y+dy,k);disk(gold,x+dx,y+dy,k-2);
    }
    disk(sea,x+23,y-9,6);disk(ice,x+24,y-10,4);box(white,x+24,y-12,3,3);
  }
}
