/** Details in the same local pose frame as the source fish. The atlas controls
 * swimming, roll and yaw. Soft parts follow a delayed beat of their own. */
const ink='#202344',gold='#ffbd59',white='#fffadc',ice='#8cffef',red='#fb6380',violet='#ad89fb',blue='#5376c9';
export function pixelPen(c:CanvasRenderingContext2D,u=2){
 const snap=(v:number)=>Math.round(v/u)*u;
 const dot=(color:string,x:number,y:number,w=u,h=w)=>{
   c.fillStyle=color;c.fillRect(snap(x),snap(y),Math.max(u,snap(w)),Math.max(u,snap(h)));
 };
 const star=(x:number,y:number,r:number,tone=white)=>{
   dot(tone,x-r,y,r*2+u,u);dot(tone,x,y-r-u,u,2*r+3*u);dot(white,x-u,y-u,u*3,u*3);
 };
 const line=(col:string,x:number,y:number,b:number,d:number,s=u)=>{
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(b-x),Math.abs(d-y))/u));
   for(let i=0;i<=n;i++)dot(col,x+(b-x)*i/n,y+(d-y)*i/n,s);
 };
 const jewel=(x:number,y:number,col:string,r=5)=>{
   for(let a=-r;a<=r;a+=u){
     const half=Math.max(0,(r-Math.abs(a))*.8);
     dot(ink,x-half-u,y+a-u,half*2+3*u,3*u);
   }
   for(let a=-r;a<=r;a+=u){
     const half=Math.max(0,(r-Math.abs(a))*.8);
     dot(a>0?col:white,x-half,y+a,half*2+u,u);
   }
 };
 return {dot,star,line,jewel};
}
export function paintForm(c:CanvasRenderingContext2D,k:string,t:number,p:number,left:number,top:number,w:number,h:number){
 const {dot,star,line,jewel}=pixelPen(c),wave=Math.sin(p-.8),beat=Math.sin(t*2);
 const drift=(color:string,x:number,y:number,r:number,count:number)=>{
  for(let i=0;i<count;i++){
    const q=(t*.24+i*.618)%1;
    const a=x-r*q,b=y+r*.42*Math.sin(i*7.25+t*1.9)*q-13*q;
    if(i%4===0)star(a,b,1+q*3,color);else dot(i%3?color:white,a,b,2+q*2);
  }
 };
 if(k==='whale'){
   // The first tool leaves a miniature brass astrolabe resting behind the eyes.
   const x=13,y=-33;
   line(ink,x-19,y+6,x+4,y,5);line(ink,x+4,y,x+22,y+3,5);
   line(gold,x-18,y+5,x+4,y-1,3);line(gold,x+4,y-1,x+21,y+2,3);
   for(let i=0;i<3;i++){
     const a=x+(i-1)*13,b=y-5-(i===1?9:0);
     line(gold,a,b,a,y,4);jewel(a,b,i===1?gold:ice,5);
   }
   star(x,y-19+beat*2,6,gold);
   drift(gold,-52,-13+wave*9,54,7);
 }else if(k==='clownfish'){
   const x=-23,y=top+24;
   for(let i=-2;i<3;i++){
     const a=x+i*9,b=y-20+Math.abs(i)*6+3*Math.sin(t+i*.65);
     line('#932e53',x,y+15,a,b,7);line(red,x,y+14,a,b,4);
     line(red,a,b+7,a+(i%2?-1:1)*8,b-2,4);
     dot('#ffcf95',a,b-3,5);
   }
   for(const [a,b] of [[x+12,y+8],[x-8,y+3],[x-21,y+16]]){
     dot('#fff5d0',a-6,b-2,16,6);dot('#ffd4b0',a-2,b-7,7,15);dot('#fb7a41',a,b,4);
   }
   drift('#ffaea4',left+5,-10,40,5);
 }else if(k==='turtle'){
   const x=left+w*.422,y=top+8;
   for(let j=0;j<3;j++){
     const a=x+(j-1)*14,H=8+(j===1?12:2);
     dot('#21433a',a,y-H,12,H+5);dot('#5fc993',a+2,y-H,8,H);
     dot(ice,a+3,y-H,4,H-2);jewel(a+5,y-H-2,'#45cb91',6);
   }
   for(let i=0;i<7;i++){
     const a=x+i*9-26,b=y+4+Math.cos(i*3.7+t)*2;
     dot('#1b634e',a,b,13,8);dot('#95e674',a+2,b,8,4);
   }
   drift(ice,x-37,y+3,45,6);
 }else if(k==='seahorse'){
   for(let i=0;i<8;i++){
     const a=-38+Math.sin(t*1.5+i*.67)*7-i*2,b=top+26+i*17;
     const end=a-19+beat*6;
     line('#284453',a,b,end,b-14,7);line('#279987',a,b,end,b-14,5);
     line('#a1eaac',a-6,b-4,end,b-14);
     dot('#f5cb69',a-4,b,6);
   }
   for(let j=-1;j<=1;j++)jewel(-14+j*13,top-4+4*Math.abs(j),'#df5591',7);
   star(-14,top-16,5,gold);
 }else if(k==='dolphin'){
   // A narrow foil traces a changing wave off the dorsal fin.
   for(let i=0;i<34;i++){
     const a=6-i*3,b=top+18-i*.64+Math.cos(p*.8-i*.16)*9;
     dot('#3381d6',a,b,4,Math.max(2,9-i*.23));
     dot(i%6===0?white:ice,a,b,4,3);
     if(i%10===0)star(a,b-3,4,ice);
   }
   drift('#affcff',-64,12,64,9);
 }else if(k==='jellyfish'){
   const x=left+w/2;
   for(let j=-1;j<=1;j+=2){
     const a=x+j*(w*.53+18+beat*5),b=top+h*(.47+j*.16)+9*Math.sin(t+j);
     for(let i=-6;i<=6;i++){
       const y=b-10*Math.sqrt(1-i*i/36);
       dot(violet,a+i*2,y,2,b-y+5);dot('#eedfff',a+i*2,y,2,4);
     }
     for(let i=-1;i<=1;i++)for(let n=0;n<14;n++)dot(n%4?violet:white,a+i*7+Math.sin(t*3+i-n*.38)*3,b+4+n*2);
   }
   for(let i=-8;i<=8;i++)dot(i%5===0?white:gold,x+i*8,top-8+Math.sin(i*.2+t)*4+Math.abs(i)*1.7,6,3);
   star(x,top-10+beat*4,8,gold);
 }else if(k==='manta'||k==='bluewhale'){
   const ray=k==='manta',tint=ray?'#ffc2fb':'#ffe2a7';
   const coords=ray?[[-23,-.24],[-14,-.12],[5,-.045],[-12,.01],[-22,.12],[-37,.22]]:[[-66,-.12],[-46,.02],[-18,-.035],[-3,.04],[15,-.01],[31,-.027]];
   let px=0,py=0;
   coords.forEach(([a,q],i)=>{
     const b=ray?top+h*(q+.5):q*184+Math.sin(p-i*.6)*Math.max(0,5-i);
     if(i)line(tint,px,py,a,b);
     px=a;py=b;
     if(i%2)star(a,b,4+beat*1.4,tint);else jewel(a,b,blue,3);
   });
   if(ray){
     for(const [a,b] of [[-30,top],[-36,top+h]])star(a,b,5+beat,tint);
   }else{
     for(let i=0;i<27;i++){
       const u=i/26;
       dot(i%3?ice:white,23-32*u+2*Math.sin(11*u+t*3),-16-62*u+u*u*26,3);
       if(i%8===0)star(23-32*u,-16-62*u+u*u*26,3,ice);
     }
   }
   drift(tint,-43,0,82,10);
 }else if(k==='orca'){
   for(let i=0;i<4;i++){
     const a=-42+i*12,b=-4-i*4;
     const r=8+i*3;
     line(ink,a,b,a-8,b-r,8);line(blue,a+1,b,a-7,b-r,6);line(ice,a+4,b,a-4,b-r);
     dot(white,a-7,b-r,4);
   }
   drift(ice,-63,0,60,10);
 }else if(k==='whaleshark'){
   for(let i=0;i<45;i++){
     const a=52-i*3,b=-9+Math.sin((a*.04)+t*1.4)*10-i*.11;
     dot(i%3===0?gold:ice,a,b,3,3);
     dot('#9493fb',a,b+7,2);
     if(i%10===1)star(a,b,5+beat,gold);
   }
   drift('#ffc4ff',-61,-4,62,8);
 }else if(k==='beluga'){
   for(let i=0;i<31;i++){
     const a=32-i*4,b=-29+Math.sin(t*1.5-i*.23)*9;
     const r=Math.round((31-i)*.57);
     dot(i%4===0?'#91fff5':'#76d6f4',a,b-r,4,r+2);dot(white,a,b+2,4,2);dot(violet,a,b-r-4,4,4);
   }
   for(let i=-1;i<=1;i++)jewel(38+i*10,-31+Math.abs(i)*4,blue,5);
   star(38,-40,5,gold);
 }else if(k==='galaxybetta'){
   // Silk strands trail the painted halfmoon, each with its own phase offset.
   for(let j=-3;j<=3;j++)for(let i=0;i<28;i++){
      const q=i/27,a=left+w*.43-i*3.5,b=top+h*.5+j*w*(.044+.027*q)+q*wave*9+Math.sin(t*2-i*.21+j*.7)*q*11;
      dot(j%2?ice:'#ffbdef',a,b,4,4);
      if(i===27)jewel(a,b,j%2?ice:gold,3);
   }
 }
}

/** Extra gestures are in body lengths, radians and pose phase. Keep the physical
 * trajectory unchanged so that feeding and symbiosis still meet at their marks.
 * Each beat modulates the pose index before the atlas is sampled. */
export function formPose(k:string,t:number,p:number){
 const pulse=(rate:number)=>Math.max(0,Math.cos(rate*t))**4;
 switch(k){
   case 'whale': { // Bob up to sight a star, then settle.
     const q=pulse(1.22);
     return [-.056*q,-.12*q*Math.sin(1.22*t+.36),.44*Math.sin(t*1.22)];
   }
   case 'clownfish': return [.043*Math.sin(t*3.8),.063*Math.cos(t*3.8),.42*Math.sin(p*.5)];
   case 'turtle': return [.012*Math.sin(t*.93),.032*Math.sin(t*.93-.8),.36*Math.cos(p)];
   case 'seahorse': return [.055*Math.sin(t*2.23),.089*Math.sin(t*1.17),.24*Math.sin(p)];
   case 'dolphin': {
     const leap=pulse(1.48);
     return [-.093*leap,.27*leap*Math.sin(1.48*t),.46*Math.sin(t*1.48)];
   }
   case 'jellyfish': return [.042*Math.sin(p+.64),.048*Math.cos(t),-.32*Math.cos(p)];
   case 'manta': return [.027*Math.sin(p),.054*Math.cos(p*.5),.49*Math.sin(p)];
   case 'orca': return [-.033*pulse(1.32),-.076*pulse(1.32),-.28*Math.sin(p)];
   case 'bluewhale': return [-.024*pulse(.86),-.041*Math.sin(.86*t+.87),.33*Math.cos(p*.5)];
   case 'whaleshark': return [.018*Math.sin(t*.85),-.036*Math.cos(t*.85),-.29*Math.sin(t*1.3)];
   case 'beluga': return [.035*Math.sin(t*1.49),.098*Math.cos(t*1.49),.29*Math.cos(p)];
   case 'galaxybetta':return [.024*Math.sin(p*.34),-.06*Math.sin(t*1.6),.28*Math.sin(p)];
   default:return [0,0,0];
 }
}
