import {forwardRef} from 'react';

/** Only the character's body-sized control receives input. The open water can still be fed. */
export const Companion = forwardRef<HTMLButtonElement,{onReact:()=>void;pixel?:boolean;english?:boolean;preview?:boolean;status?:string}>(({onReact,pixel,english,preview,status},ref) =>
  <><button ref={ref} type="button" data-whale-companion="" data-pixel-companion={pixel ? '' : undefined}
    aria-label={english?'Say hello to the whale keeper':'和鲸鱼娘打个招呼'}
    title={status??(preview?(english?'Click to say hello':'点我打招呼'):(english?'Click to say hello, or click the open water to walk with me':'点我打招呼，也可以点击空白处带我散步'))}
    onPointerDown={event=>{if(event.button===0)event.preventDefault();}}
    onMouseDown={event=>{if(event.button===0)event.preventDefault();}} onClick={onReact}
    style={{position:'absolute',left:0,top:0,willChange:'transform',padding:0,border:0,backgroundColor:'transparent',
      pointerEvents:'auto',cursor:'pointer',WebkitTapHighlightColor:'transparent',overflow:'visible'}}>
    {pixel
      ? <canvas data-whale-pixel-sprite="" aria-hidden="true" style={{position:'absolute',pointerEvents:'none',imageRendering:'pixelated'}}/>
      : <span aria-hidden="true" style={{position:'absolute',pointerEvents:'none',backgroundRepeat:'no-repeat',
        backgroundSize:'300% 200%',filter:'drop-shadow(0 5px 3px #18364720)'}}/>}
  </button>{pixel&&<>
    <span aria-hidden="true" data-kitten-shadow="" hidden style={{position:'absolute',top:0,left:0,width:1,height:1,transformOrigin:'top left',background:'#50455242',pointerEvents:'none'}}/>
    <canvas data-whale-kitten="" aria-hidden="true" hidden style={{position:'absolute',top:0,left:0,imageRendering:'pixelated',pointerEvents:'none',willChange:'transform'}}/>
  </>}</>
);
Companion.displayName='WhaleCompanion';
