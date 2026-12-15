import {useLayoutEffect,useRef} from 'react';
import {pixelCompanionSheet,pixelKittenSheet} from '../pixel/companion-art.ts';
import {paintSky,paintSnow} from '../pixel/weather-art.ts';
import type {WeatherKind} from '../pixel/weather.ts';
import {drawFestival,type FestivalKind} from '../pixel/festivals.ts';
import {artUrl} from './art-url.ts';
import {ShopPortrait} from './ShopPortrait.tsx';
import {festivalClock} from './seasons.ts';
import type {Memory} from './journal.ts';

/** A single frozen crop of the renderer. No animation timers or new discoveries on the shelf. */
const framing:Record<FestivalKind,[left:number,top:number,scale:number]>={
  'winter-solstice':[12,28,1.03], christmas:[0,364,.80],countdown:[20,0,.48],
  'new-year':[126,0,.4],'new-year-eve':[0,3,.58],spring:[0,0,.66]
};
export function JournalPostcard({memory}:{memory:Memory}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const [category,kind]=memory.id.split(':');
  const life=category==='life',cold=kind==='snow',dark=memory.light==='night';
  useLayoutEffect(()=>{
    const el=ref.current;
    if(!el||!el.ownerDocument.defaultView?.CanvasRenderingContext2D)return;
    const c=el.getContext('2d');
    if(!c)return;
    c.clearRect(0,0,el.width,el.height);
    c.save();
    if(category==='festival'){
      const phase=kind as FestivalKind;
      const [left,top,scale]=framing[phase];
      c.scale(scale,scale);c.translate(-left,-top);
      drawFestival(c,phase,900,535,1.26,festivalClock(phase,1,undefined,true),true);
    } else {
      const weather=kind as WeatherKind;
      paintSky(c,168,['bloom','whales','snow'].includes(kind)?116:264,1.25,weather,1);
      if(cold)paintSnow(c,168,116,1.25,1);
      if(weather==='plankton'){
        for(let i=0;i<85;i++){
          const x=(i*71)%168,y=Math.round(56+18*Math.sin(x*.045)+12*Math.cos(i*17));
          c.fillStyle=i%6?'#44fdff':'#fafff4';c.fillRect(x,y,i%3+1,i%3+1);
        }
      }
    }
    c.restore();
  },[category,kind,cold]);
  const cat=kind==='play'||kind==='follow';
  return <div aria-hidden="true" className="wt-pair wt-postcard" data-night={dark}>
    <ShopPortrait id={cold?'water-ice':dark?'water-moon':life?'water-harbour':'water-sunlit'}/>
    {life?<i className="wt-life-sprite" data-cat={cat} style={{
      backgroundImage:'url("'+artUrl(kind==='react'?pixelCompanionSheet:pixelKittenSheet)+'")',
      backgroundSize:cat?'400% 300%':kind==='held'?'400% 150%':'400% 500%',
      backgroundPosition:cat?(kind==='play'?'100% 100%':'33.333% 100%'):kind==='held'?'66.667% 0%':'66.667% 75%'
    }}/>:<canvas ref={ref} width={168} height={96}/>}
  </div>;
}
