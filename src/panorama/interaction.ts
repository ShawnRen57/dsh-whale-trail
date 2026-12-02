export interface ClickRegion {left:number;top:number;width:number;height:number;exclude?:{left:number;top:number;width:number;height:number};}
const interactive='a,button,input,textarea,select,option,label,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="combobox"],[role="menu"],[data-whale-companion],[data-whale-instrument]';
export function mapSceneClick(target:EventTarget|null,x:number,y:number,r:ClickRegion,previewStage?:Element|null):{x:number;y:number}|undefined {
 if(!target||!Number.isFinite(x)||!Number.isFinite(y)||r.width<=0||r.height<=0)return;
 const el=(target as Element).closest?target as Element:(target as Node).parentElement;
 if(!el||el.closest(interactive))return;
 const dialog=el.closest('[role="dialog"]');
 if(dialog&&!(previewStage?.contains(el)&&dialog.contains(previewStage)))return;
 if(x<r.left||y<r.top||x>r.left+r.width||y>r.top+r.height)return;
 const e=r.exclude;if(e&&x>=e.left&&x<=e.left+e.width&&y>=e.top&&y<=e.top+e.height)return;
 return{x:(x-r.left)/r.width,y:(y-r.top)/r.height};
}
