import {outfitPersona,personaOutfits,type PersonaOutfit} from '../partner-catalog.ts';
import type {PersonaCode} from '../year-personas.ts';
import type {DailyState} from '../panorama/daily-motion.ts';
import {catAdornment} from './cat-coat.ts';
import type {DailyPose} from './keeper-scenes.ts';
import {pen,ink,gold,pearl,type Brush} from './daily-brush.ts';

/** Local coordinates on each complete 320px portrait. The skirt drapes over
 * two separately articulated boots. Their heights and pivots vary per outfit.
 * The last pair is the support point on the book, sleeve or instrument where
 * the kitten perches. It must not obscure a face, including when wearing a hat. */
type Rig={
 boots:[left:number,leftCuff:number,split:number,rightCuff:number,right:number];
 eyes:[lx:number,ly:number,rx:number,ry:number];
 glint:[x:number,y:number]; perch:[x:number,y:number];
};
const register:Record<PersonaCode,Rig>={
 INTJ:{boots:[129,275,164,272,201],eyes:[151,103,182,98],glint:[244,43],perch:[196,194]},
 INTP:{boots:[114,276,147,274,181],eyes:[159,111,187,106],glint:[269,112],perch:[186,207]},
 ENTJ:{boots:[131,275,164,274,201],eyes:[151,101,181,97],glint:[274,93],perch:[180,202]},
 ENTP:{boots:[129,277,159,277,191],eyes:[0,0,175,98],glint:[211,73],perch:[177,195]},
 INFJ:{boots:[153,280,178,281,205],eyes:[169,101,197,96],glint:[222,169],perch:[185,206]},
 INFP:{boots:[134,283,163,282,195],eyes:[0,0,0,0],glint:[221,95],perch:[197,205]},
 ENFJ:{boots:[130,275,159,276,192],eyes:[146,99,178,94],glint:[233,95],perch:[199,192]},
 ENFP:{boots:[124,266,161,266,210],eyes:[166,94,197,86],glint:[267,35],perch:[182,198]},
 ISTJ:{boots:[139,271,169,270,205],eyes:[166,99,195,93],glint:[245,137],perch:[196,201]},
 ISFJ:{boots:[134,279,163,280,197],eyes:[153,100,184,91],glint:[211,149],perch:[197,202]},
 ESTJ:{boots:[141,274,171,274,208],eyes:[159,97,189,95],glint:[242,110],perch:[190,206]},
 ESFJ:{boots:[128,280,161,280,200],eyes:[0,0,0,0],glint:[234,67],perch:[188,190]},
 ISTP:{boots:[114,275,164,274,225],eyes:[158,95,189,94],glint:[253,87],perch:[190,205]},
 ISFP:{boots:[122,273,154,273,194],eyes:[148,92,179,87],glint:[250,56],perch:[188,204]},
 ESTP:{boots:[126,272,164,272,216],eyes:[158,96,189,92],glint:[200,139],perch:[183,202]},
 ESFP:{boots:[118,273,158,272,203],eyes:[0,0,182,87],glint:[242,69],perch:[192,202]}
};
const colors=['#cc9de7','#7be0bd','#97ccff','#ffd666'];
function blink(p:Brush,x:number,y:number){
 if(!x)return;
 p.oval('#ffddbb',x,y,7,8);
 p.line(ink,3,x-7,y-1,x,y+2,x+6,y-2);
}
export function personaPin(c:CanvasRenderingContext2D,s:PersonaOutfit,size:number,frame:number){
 const p=pen(c,size),color=colors[Math.floor(personaOutfits.indexOf(s)/4)];
 const x=[182,193,193,195][frame],y=[101,103,104,99][frame];
 p.line(ink,11,x-26,y-5,x-5,y,x+9,y-3);
 p.line(color,6,x-26,y-5,x-5,y,x+9,y-3);
 p.oval(ink,x,y+5,9);p.oval(gold,x,y+5,7);
 p.oval(color,x,y+5,4);p.box(pearl,x-2,y,3,3);
}

type Context=CanvasRenderingContext2D;
function hinge(c:Context,x:number,y:number,angle:number){
 if(!angle)return;
 c.translate(x,y);c.rotate(angle);c.translate(-x,-y);
}

/** Rotate the original boots, including any embroidery, rather than stamping
 * generic shapes over the dress. The support leg bears the weight, then the
 * trailing heel rises. A few pixels of overlap stay hidden behind the hem. */
function stride(c:Context,rig:Rig,run:boolean,frame:number,draw:()=>void){
 const [left,a,split,b,right]=rig.boots;
 const passing=frame%2===1,sign=frame<2?1:-1;
 const angle=run ? .59 : .39;
 const lift=passing?(run?9:3):0;
 const swing=(run ? .055 : .020)+sign*(passing ? .005 : .010);
 c.translate(run?4:0,-lift);
 hinge(c,160,235,swing);
 for(const side of [-1,1]){
   const x0=side<0?left:split,x1=side<0?split:right;
   const y=side<0?a:b;
   const front=sign===side;
   const start=y-6;
   c.save();
   if(passing&&front)c.translate(0,run?-4:-5);
   hinge(c,(x0+x1)/2,start,passing ? (front ? .36 : -.08) : front ? -angle : angle);
   c.beginPath();c.rect(x0,start,x1-x0,318-start);c.clip();
   draw();
   c.restore();
 }
 c.beginPath();c.moveTo(0,0);
 for(const [x,y] of [[320,0],[320,320],[right,320],[right,b],[split,b],[split,a],[left,a],[left,320],[0,320]]){
   c.lineTo(x,y);
 }
 c.closePath();c.clip();draw();
}

/** Only the seated kitten is borrowed, from the transparent animal row.
 * Its palette, hat, bow and jewel use the same source and proportions as the
 * free-walking cat. No rectangular slices from the keeper's arms or dress. */
function cradle(c:Context,rig:Rig,atlas:CanvasImageSource,suit:PersonaOutfit,stroke:boolean,d?:DailyState){
 const [x,y]=rig.perch;
 c.save();
 c.translate(x-(stroke?5:0),y+(stroke?5:9));
 hinge(c,0,0,stroke?-.12:.025);
 c.scale(.76,.76);c.translate(-160,-142);
 c.drawImage(atlas,0,320,320,160,0,0,320,160);
 if(d&&d.collar!=='none')catAdornment(c,d.collar,320,0,false);
 else personaPin(c,suit,320,0);
 c.restore();
 if(stroke)pen(c,320).heart(x+37,y-55,7);
}

/** One complete illustration per costume, even when reading, steering or
 * greeting. Pivot around the shoes, so the hands, hair and personal tools
 * follow the same motion. No extra clock, bitmap cache or pixel readbacks. */
export function paintPersona(c:Context,size:number,sheet:HTMLImageElement,suit:PersonaOutfit,
 row:number,frame:number,hold:number|undefined,gesture:CanvasImageSource|undefined,d?:DailyState,pose?:DailyPose,helm=false){
 const id=personaOutfits.indexOf(suit),rig=register[outfitPersona(suit)];
 const [lx,ly,rx,ry]=rig.eyes,[gx,gy]=rig.glint;
 const draw=()=>c.drawImage(sheet,(id%4)*320,Math.floor(id/4)*320,320,320,0,0,320,320);
 const resting=d?.still;
 const held=hold===1||hold===2;
 const hello=row===3&&!pose;
 const pulse=pose&&!resting?Math.sin(pose.step/440)*pose.show:0;
 c.save();
 c.translate(Math.round(16*size/320),Math.round(25*size/320));
 const ratio=Math.round(.9*size)/320;
 c.scale(ratio,ratio);
 if(row===1||row===2)stride(c,rig,row===2,frame,draw);
 else {
   const lift=hello?[0,-3,9,1][frame]:frame===3&&!pose&&hold===undefined?2:0;
   const bow=hello ? [.018,.055,-.037,.026][frame] : held ? (hold===2 ? .047 : .025) :
     hold===3 ? .061 : hold===0 ? .032 : pose?.seated ? .025 : helm ? .018 : 0;
   c.translate(0,(pose&&!resting?Math.round(pose.offset):0)-lift);
   if(pose?.seated){
     const settle=.05*pose.show;
     c.translate(0,306*settle);c.scale(1,1-settle);
   }
   hinge(c,160,306,bow+.011*pulse);
   draw();
   const p=pen(c,320);
   if((row===0&&hold===undefined&&frame===2)||hold===2){
     blink(p,lx,ly);blink(p,rx,ry);
   }
   if(hello&&frame>0){
     p.heart([0,77,55,40][frame],[0,87,57,40][frame],frame===2?11:6);
     if(frame===2)p.ray(44,105,8,colors[id>>2]);
   }
   if(held&&gesture)cradle(c,rig,gesture,suit,hold===2,d);
   else if(hold===undefined&&frame===3&&!pose){
     p.ray(gx,gy,9,colors[id>>2]);p.ray(gx+17,gy-10,4);
   }
 }
 c.restore();
}
