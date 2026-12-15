// Original glass ornaments. Keep edges on integer device pixels even when a thumbnail is tiny.
export type Paint=CanvasRenderingContext2D;
export const ink='#242643',berry='#9e3042',vermilion='#ee4c3a',peach='#ff9165',brass='#a95537',gold='#ffbf54',ivory='#fff5bd';
const {round,abs,max}=Math;

export class Grid {
  readonly ctx:Paint;
  readonly x:number;
  readonly y:number;
  readonly u:number;
  readonly alpha:number;
  constructor(ctx:Paint,x:number,y:number,u:number,alpha=1){
    this.ctx=ctx;this.x=x;this.y=y;this.u=u;this.alpha=alpha;
  }
  at(x:number,y:number,u=1,alpha=1) {
    return new Grid(this.ctx,this.x+x*this.u,this.y+y*this.u,this.u*u,this.alpha*alpha);
  }
  box(x:number,y:number,w:number,h:number,color:string,alpha=1) {
    const c=this.ctx,s=this.u;
    const px=round(this.x+round(x)*s),py=round(this.y+round(y)*s);
    c.fillStyle=color;
    c.globalAlpha=this.alpha*alpha;
    c.fillRect(px,py,max(1,round(this.x+round(x+w)*s)-px),max(1,round(this.y+round(y+h)*s)-py));
  }
  glow(x:number,y:number,r:number,color:string,alpha:number) {
    const c=this.ctx,px=this.x+x*this.u,py=this.y+y*this.u,radius=r*this.u;
    const wash=c.createRadialGradient(px,py,0,px,py,radius);
    wash.addColorStop(0,color);
    wash.addColorStop(.36,color+'84');
    wash.addColorStop(1,color+'00');
    c.globalAlpha=this.alpha*alpha;
    c.fillStyle=wash;
    c.fillRect(px-radius,py-radius,2*radius,2*radius);
  }
  line(x:number,y:number,a:number,b:number,color:string,weight=1) {
    const n=max(1,round(max(abs(a-x),abs(b-y))/weight));
    for(let i=0;i<=n;i++) this.box(x+(a-x)*i/n,y+(b-y)*i/n,weight,weight,color);
  }
  glint(x:number,y:number,size:number,color:string,alpha=1) {
    this.box(x-size,y,size*2+1,1,color,alpha);
    this.box(x,y-size-1,1,size*2+3,color,alpha);
    if(size>=3)this.box(x-1,y-1,3,3,color,alpha);
    this.box(x,y,1,1,'#ffffff',alpha);
  }
  // Each row is centred. Adjacent cells with the same colour share one draw call.
  sprite(rows:readonly string[],palette:Record<string,string>){
    for(let y=0;y<rows.length;y++){
      const row=rows[y],left=-Math.floor(row.length/2);
      for(let i=0;i<row.length;){
        const key=row[i];
        let j=i+1;
        while(j<row.length&&row[j]===key)j++;
        if(palette[key])this.box(left+i,y,j-i,1,palette[key]);
        i=j;
      }
    }
  }
}

const trims={X:ink,b:brass,r:berry,c:vermilion,h:peach,o:gold,'*':ivory,'+':'#ffffff',
  f:'#482d40',m:'#ba7341',p:'#e99c4c',u:'#2f6a7c',t:'#55b5af',v:'#b4eace',g:'#153e53'};

const lamp=[
  'XXXXXXX','XbpppbX','XbX...XbX','XoX...XbX','XbX...XbX',
  'XXXbXXX','XXp*oobXX','Xbo**ppbbX','XufmmpmmffX','XXXuufffggXXX',
  'XXotvttttuuugbgX','XXotvtttuuggffbbbXX','XbovvtuuugffbppbffgX',
  'XXbo*otggggbopppoobffgXX','Xbovotgfffbo*o*****pbbffgX',
  'XttuuuffmppoooooppppmbfffgX','Xpmppo***ooooppmmmbbbbbbbfX','XXXXXXXXXXXXXXXXXXXXXXXXX',
  'XoXffXbXccccccccXbXffXbX','XoXrrXoXhhohhhhhXoXrrXbX','XoXchXoXhooohoohXoXccXbX',
  'XoXchXoXo*ooo**oXoXhcXbX','XoXhoXoXo***o**oXoXocXbX','XoXhoXoXo******oXoXohXbX',
  'XoXooXpXo******oXpXohXbX','XoXooXpXo******oXpXohXbX','XoXooXpXo******oXpXohXbX',
  'XpXhoXpXo******oXpXohXbX','XpXhoXpXo******oXpXohXbX','XpXhoXpXo******oXpXohXbX',
  'XpXhoXpXo*****ooXpXohXbX','XpXchXmXoo***oooXmXhcXbX','XpXchXmXhoooooohXmXccXbX',
  'XmXccXmXhhhhhchhXmXccXfX','XmXrrXbXccccccccXbXrrXfX','XbXffXbXrrrrrrrrXbXffXfX',
  'XXXXXXXXXXXXXXXXXXXXXXXXX','Xbo****ppooooooooooopbbbbX','Xbggggtgfffo*bffuggggggggX',
  'XuttttgggfppbffgggggggX','XXppppmmmmmmmmmmffXX','XXXuggggufffgggXXX','XXXmbpppbbXXX','XXp*oobXX','XbobX','XXX'
];

const lantern=[
  'XXX','XoX','XbppbX','XXoooooooXX','Xpo****ooopbX','XffufufufuffX','XpmppppppmpbX',
  'XXbcrchhochhrccbXX','XbrcrhhhoohhhcrcrbX','XbcrchhooooooooohrcrbX',
  'XrcrchohoooohoooohhcrcrX','XrcrchhooooohhooooohhcrcrX','XrcrchhoooooohoooooohhcrcrX',
  'XrccrchcoohooooooohoohrccrrX','XrcchchhcoooooooooocchhhcrcrX','Xrchhrhhhooo***oooohhhhrccrX',
  'Xrchhrhoooo*****oooohohrccrX','Xrchhrhooo*******ooohohrccrX','Xrchhrhoooo*****oooohohrccrX',
  'Xrchhrhhhooo***oooohhhhrccrX','XrcchchhcoooooooooocchhhcrcrX','XrccrchcoohooooooohoohrccrrX',
  'XrcrchhoooooohoooooohhcrcrX','XrcrchhooooohhooooohhcrcrX','XrcrchohoooohoooohhcrcrX',
  'XbcrchhooooooooohrcrbX','XbrcrhhhoohhhcrcrbX','XXbcrchhochhrccbXX',
  'XpmppppppmpbX','XffufufufuffX','Xpo****ooopbX','XXoooooooXX','XboppobX','XobX','XXX'
];

export function hanging(g:Grid,t:number,silk=false){
  const sway=Math.sin(t*.66)*1.55,dy=silk?18:27;
  const body=g.at(sway,-dy);
  const drop=Math.ceil((body.y+2)/g.u);
  body.box(-1,-drop,2,drop+1,silk?berry:ink);
  body.box(-1,-drop,1,drop+1,silk?vermilion:brass);
  for(let i=8;i<drop;i+=13){
    body.box(-2,-i,4,3,ink);body.box(-1,-i,2,2,gold);body.box(-1,-i,1,1,ivory);
  }
  const power=.5+.1*Math.sin(t*2.2)+.04*Math.sin(t*3.7+1);
  g.glow(sway,0,47,'#ffba55',power*.84);
  body.sprite(silk?lantern:lamp,trims);
  if(silk) {
    for(let k=0;k<5;k++){
      const a=k*2*Math.PI/5;
      g.box(sway+Math.sin(a)*3-1,Math.cos(a)*3-2,3,3,vermilion);
    }
    g.box(sway-1,-2,3,3,ivory);
    const tail=body.at(0,34);
    for(let i=0;i<3;i++){
      const x=2.2*(i-1),end=x+Math.sin(t*.86+.5)*2-sway;
      tail.line(x,2,end,13-2*Math.abs(i-1),berry,2);
      tail.line(x,2,end,12-2*Math.abs(i-1),i===1?peach:vermilion);
      tail.box(end,13-2*Math.abs(i-1),1,2,gold);
    }
    tail.box(-3,1,7,2,brass);tail.box(-2,1,5,1,gold);
  } else {
    for(const d of [-1,1]){
      g.line(sway+3*d,-2,sway,2,brass);g.line(sway+3*d,-2,sway,-6,brass);
    }
    g.glint(sway,-2,1,'#ffffff');
  }
  g.glow(sway,0,17,'#ffca67',power*.64);
}

const koiColors={...trims,w:'#fffbd8',y:'#ffe180',l:'#fb9656',j:'#ffc44d',s:'#c0754f',a:'#6c3750'};
const koiBody=[
  '....abbbbbbbb..........',
  '.....brcchhhhba........',
  '....aayoojjjyyoaa......',
  '...bwwyyjjyyjyywwya....',
  '..byyjhhyhhyjhhyyyya...',
  '.bojjhhyhhjyhjjyjhjya..',
  'ayjhjjhjjhjjhjooyjjXXXa',
  'ajjhjjhjllljoohhyhoXwXy',
  'asllljlhlclljjjjhjyXXXo',
  '.bcrclllccljjjjjyjjjjoy',
  '..arbcccrhooojyyyyywwwb',
  '....aabbhrchyyyyyywwba.',
  '.........brhybbssbba...',
  '...........ba..........',
];
const coralKoi={...koiColors,j:'#ff6446',l:'#c83343',h:'#ffb25b',y:'#ffda7b',o:'#fff4b6',c:'#ad2844',r:'#862449'};
const tail=[
  '....bccccaa',
  '..bcchhhba.',
  '.bchhyba...',
  'bhhhha.....',
  'hhoocca....',
  'hhccchhba..',
  '..bcchhccba',
  '....bbbccaa',
];
export function koi(g:Grid,phase:number,red:boolean){
  const palette=red?coralKoi:koiColors;
  const beat=Math.sin(phase),sweep=Math.sin(phase-.9);
  const root=g.at(-11,beat*.7);
  // Pair of long translucent tail lobes with a travelling curl, trailing the body.
  for(let i=0;i<tail.length;i++){
    const row=tail[i];
    for(let j=0;j<row.length;j++){
      const paint=palette[row[j] as keyof typeof palette];
      if(!paint)continue;
      const fin=i<4?-1:1;
      root.box(-j-1,i-4+fin*(j/3+beat*j*.1)+sweep*j*.12,1,2,paint);
    }
  }
  g.at(0,-7).sprite(koiBody,palette);
  const tip=-5+beat*1.4;
  g.line(0,1,tip,3+sweep*1.2,brass,2);
  g.line(0,1,tip,2+sweep*1.2,red?ivory:gold);
}

export function blossom(g:Grid){
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5;
    const x=Math.sin(a)*3.6,y=-Math.cos(a)*3.6;
    g.box(x-2,y-1,5,4,berry);
    g.box(x-1,y-2,3,5,vermilion);
    g.box(x-1,y-2,3,2,peach);
    g.box(x,y-2,2,1,'#ffcf9d');
  }
  g.box(-1,-1,3,3,gold);
  g.box(0,0,1,1,ivory);
}

// Miniature lion-dance mask. The two pupils glance after the carp while the knot sways.
const lionMask=[
  '............**o**............',
  '...........o*ccroo...........',
  '........b...omob...b........',
  '....***cooXbpppppboocc***....',
  '...*occbcohrro*orrhoccbo*o...',
  '..*orrcchoorbo*obroohccrro*..',
  '...*corhcorbocccobrcohroc*...',
  '....XXrbbpbooc*coobpbbrrX....',
  '...****ooohhrrorrhhho****....',
  '..*wwwwwwwoorrroroowwwwwww*..',
  '.*wwwwwwwww*rohor*wwwwwwwww*.',
  '.*wwffffffww*ror*wwffffffww*.',
  '*wwffooooffww*c*wwffooooffww*',
  '*wwfoXXXXofww*o*wwfoXXXXofww*',
  '*wwfoXXXXofwoobooowfoXXXXofww*',
  '.*wfoXXXXofwoo*oowfoXXXXofw*.',
  '.*wffooooffwohrhowffooooffw*.',
  '.*wwffffffwcXXXXXXcwffffffww*.',
  '.*owwwwwwocrffXXffrcowwwwwwo*.',
  '.*woccccro*****o*****orcccow*.',
  '..*wwrrbo*wwwwwwwwwww*obrrww*..',
  '...*woob*************boow*...',
  '.....*rbXXXXXXXXXXXbr*.....',
  '.....*bo*XXXrrrXXX*ob*.....',
  '.....*wbowbrrrrrbwobw*.....',
  '......**owwwwwwwwwo**......',
  '.......*o**o***o**o*.......',
  '........*..*****..*........',
  '...........*o*...........',
];
const embroidery={...trims,w:'#fffdf3'};
export function lion(g:Grid,t:number) {
  const shift=Math.sin(t*.72);
  const x=shift*1.8;
  g.line(0,0,x,19,berry,2);
  g.line(0,0,x,19,gold);
  const charm=g.at(x,16);
  const cuff=charm.at(0,29);
  cuff.box(-2,-3,5,9,berry);
  cuff.box(-1,0,3,6,vermilion);
  cuff.box(-2,1,5,2,gold);
  for(let i=-2;i<=2;i++)cuff.line(i,5,i+2*Math.sin(t+.2),15-Math.abs(i),i%2?vermilion:berry);
  charm.glow(0,13,27,'#ff9537',.19);
  charm.sprite(lionMask,embroidery);
  for(const side of [-1,1]){
    charm.box(8*side-1+Math.round(shift),13,2,2,'#ffffff');
    charm.box(8*side+1,15,1,1,ivory);
  }
}
