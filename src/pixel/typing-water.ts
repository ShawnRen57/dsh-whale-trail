interface Bubble {
  x: number; y: number; originX: number; age: number; life: number;
  phase: number; rise: number; radius: number;
}

/** A small, screen-time current, independent of click-to-feed and swimming speed. */
export function createTypingWater() {
  const bubbles: Bubble[] = [];
  let cooldown = 0, sequence = 0;
  function release(x: number, y: number) {
    if (cooldown > 0 || x < 0 || y < 0 || x > 1 || y > 1 || !Number.isFinite(x + y)) return;
    cooldown = .105;
    const count = sequence % 3 === 0 ? 2 : 1;
    for (let i = 0; i < count && bubbles.length < 22; i++) {
      const phase = ++sequence * 2.39996;
      const radius = 2 + sequence % 3;
      bubbles.push({x,y,originX:x,age:0,life:1.7+.34*radius,phase,
        rise:.057+.009*radius,radius});
    }
  }
  function advance(seconds:number, aspect:number) {
    cooldown = Math.max(0,cooldown-seconds);
    for (let i=bubbles.length-1;i>=0;i--) {
      const b=bubbles[i]!;
      b.age+=seconds;
      if (b.age>=b.life || b.y<0) { bubbles.splice(i,1); continue; }
      b.y-=b.rise*seconds*(.72+.3*Math.min(1,b.age));
      b.x=b.originX + (.006*(Math.sin(b.phase+b.age*3)-Math.sin(b.phase))+.004*Math.sin(b.phase)*b.age)/aspect;
    }
  }
  function lift(x:number,y:number,aspect:number) {
    let strongest=0;
    for (const b of bubbles) {
      const dx=(x-b.x)*aspect,dy=y-b.y;
      if (Math.abs(dx)>.075 || Math.abs(dy)>.075) continue;
      const proximity=Math.max(0,1-(dx*dx+dy*dy)/(.075*.075));
      const fade=Math.min(1,b.age*5,(b.life-b.age)*2);
      strongest=Math.max(strongest,proximity*proximity*fade);
    }
    return strongest;
  }
  function draw(ctx:CanvasRenderingContext2D,w:number,h:number) {
    if (!bubbles.length) return;
    ctx.save();
    for (const b of bubbles) {
      const x=Math.round(b.x*w),y=Math.round(b.y*h);
      const r=Math.max(2,Math.round((b.radius+.35*b.age)*Math.min(1.35,Math.max(.85,h/720))));
      ctx.globalAlpha=.86*Math.min(1,b.age*12,(b.life-b.age)*2.2);
      ctx.fillStyle='#367e9c';
      ctx.fillRect(x-r+1,y-r,r*2-2,1);ctx.fillRect(x-r+1,y+r,r*2-2,1);
      ctx.fillRect(x-r,y-r+2,1,r*2-3);ctx.fillRect(x+r-1,y-r+2,1,r*2-3);
      ctx.fillStyle='#a1ecf0';
      ctx.fillRect(x-r+1,y-r+1,2,2);ctx.fillRect(x+r-2,y+r-1,1,1);
      ctx.fillStyle='#f1ffef';
      ctx.fillRect(x-r+2,y-r,2,1);
    }
    ctx.restore();
  }
  return {release,advance,lift,draw};
}
