import {useRenderSettings} from './render-settings.ts';

export function PlaybackOptions({profile,english:en,compact}:{profile?:string;english?:boolean;compact?:boolean}){
 const [settings,set]=useRenderSettings(profile);
 const title=en?'Animation':'动画画质';
 return <section className={'wt-playback'+(compact?' is-inline':'')} aria-label={title}>
  <div className="wt-playback-row">
    <strong>{title}</strong>
    <div className="wt-rate" role="group" aria-label={en?'Frame limit':'帧率上限'}>
     {([30,60] as const).map(fps=><button type="button" key={fps} aria-pressed={!settings.lowPower&&settings.fps===fps} onClick={()=>set({fps,lowPower:false})}>{fps} FPS</button>)}
     <button type="button" aria-pressed={settings.lowPower} onClick={()=>set({lowPower:!settings.lowPower})}>{en?'Low power':'低功耗'}</button>
    </div>
  </div>
  {!compact&&<p>{settings.lowPower
    ?(en?'Up to 24 FPS with lighter effects. Hidden aquariums pause.':'最高 24 帧，减少光效和粒子。切到后台后暂停绘制。')
    :(en?'The aquarium eases off under load and pauses when hidden.':'生物较多、渲染吃力时会自动降低画质，恢复流畅后再调回。切到后台后暂停绘制。')}</p>}
 </section>;
}
