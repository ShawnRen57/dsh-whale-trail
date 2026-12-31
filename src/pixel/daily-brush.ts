/** All painted coordinates use the original 320-pixel atlas, on a two-pixel step.
 * Pixel runs share one boundary after scaling even at fractional DPR. */
export const ink='#26213c', shade='#645278', blue='#207487', cyan='#63d7cb', aqua='#bdfbea',
  pearl='#ffefce', gold='#ffcb59', copper='#be683b', berry='#b53a55', rose='#ff8172';
export function pen(c:CanvasRenderingContext2D,size:number) {
  const sx=(x:number)=>Math.round(Math.round(x/2)*2*size/320);
  let previous='';
  function box(color:string,x:number,y:number,w:number,h:number){
    const a=sx(x),b=sx(y),dx=sx(x+w)-a,dy=sx(y+h)-b;
    if(!dx||!dy)return;
    if(color!==previous){c.fillStyle=color;previous=color;}
    c.fillRect(a,b,dx,dy);
  }
  function oval(color:string,x:number,y:number,rx:number,ry=rx){
    for(let j=-ry;j<ry;j+=2){
      const reach=rx*Math.sqrt(Math.max(0,1-Math.pow((j+1)/ry,2)));
      box(color,x-reach,y+j,2*reach,2);
    }
  }
  // Scan-convert convex, small pixel-art shapes in the same grid as the outlines.
  function poly(color:string,...points:number[]){
    let top=Infinity,bottom=-Infinity;
    for(let i=1;i<points.length;i+=2){top=Math.min(top,points[i]);bottom=Math.max(bottom,points[i]);}
    for(let y=top;y<bottom;y+=2){
      let left=Infinity,right=-Infinity;
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
        const a=points[i+1],b=points[j+1],s=y+1;
        if((s<a)===(s<b))continue;
        const x=points[i]+(s-a)*(points[j]-points[i])/(b-a);
        left=Math.min(left,x);right=Math.max(right,x);
      }
      if(right>left)box(color,left,y,right-left,2);
    }
  }
  function line(color:string,width:number,...points:number[]){
    const r=width/2;
    for(let i=0;i<points.length-2;i+=2){
      const x=points[i],y=points[i+1],dx=points[i+2]-x,dy=points[i+3]-y;
      const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2));
      for(let n=0;n<=steps;n++)box(color,x+dx*n/steps-r,y+dy*n/steps-r,width,width);
    }
  }
  function ray(x:number,y:number,r:number,color=gold){
    box(color,x-2,y-r,4,r*2);box(color,x-r,y-2,r*2,4);box(pearl,x-3,y-3,6,6);
  }
  function heart(x:number,y:number,r=6){
    const h=r/2;
    for(const side of [-1,1]){
      oval(ink,x+side*h,y-h,r*.72);
      line(ink,r,x+side*h,y,x,y+r*.6);
    }
    for(const side of [-1,1]){
      oval(rose,x+side*h,y-h,r*.52);
      line(rose,r*.66,x+side*h,y,x,y+r*.6);
    }
    box(pearl,x-r*.75,y-r*.7,3,3);
  }
  function doze(x:number,y:number,m:number){
    for(let i=0;i<3;i++){
      const t=(m/2600+i/3)%1;
      if(t>.91)continue;
      const a=x+Math.sin(t*4.1)*6+24*t,b=y-55*t,q=5+t*10;
      const v=[a,b,a+q,b,a,b+q,a+q,b+q];
      line(ink,6,...v);line(aqua,3,...v);
    }
  }
  return {box,oval,poly,line,ray,heart,doze};
}
export type Brush=ReturnType<typeof pen>;
