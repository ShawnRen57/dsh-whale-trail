import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {attachComposerWater} from '../src/client/composer-water.ts';
import {createTypingWater} from '../src/pixel/typing-water.ts';

function fixture() {
  const dom=new JSDOM('<main data-phase="hero"><section data-composer-card><div data-composer-input contenteditable="true">示例</div><input id="other"></section></main>',{pretendToBeVisual:true});
  const view=dom.window,doc=view.document,hero=doc.querySelector('main'),editor=hero.querySelector('[data-composer-input]');
  const frame=new Map(),events=[];
  let next=0,moving=true;
  view.requestAnimationFrame=fn=>{frame.set(++next,fn);return next;};
  view.cancelAnimationFrame=id=>frame.delete(id);
  const draw=()=>{const callbacks=[...frame.values()];frame.clear();for(const f of callbacks)f(16);};
  const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
  hero.firstChild.getBoundingClientRect=()=>rect(100,260,600,110);
  editor.getBoundingClientRect=()=>rect(110,274,580,50);
  const selection=doc.getSelection(),range=doc.createRange();
  range.selectNodeContents(editor);range.collapse(false);selection.addRange(range);
  view.Range.prototype.getBoundingClientRect=()=>rect(239,280,0,18);
  const detach=attachComposerWater(hero,()=>moving,(x,y)=>events.push([x,y]));
  const input=(type,target=editor,composing=false)=>target.dispatchEvent(new view.InputEvent('input',{bubbles:true,cancelable:true,inputType:type,isComposing:composing}));
  const composition=(type,data='')=>editor.dispatchEvent(new view.CompositionEvent(type,{bubbles:true,data}));
  return {dom,view,hero,editor,frame,events,input,composition,draw,detach,setMotion:value=>{moving=value;}};
}

test('native inserts release at the real caret on the upper rim; chrome, deletion and composition previews stay quiet',()=>{
 const f=fixture();
 try{
   assert.equal(f.hero.hasAttribute('data-whale-composer'),true);
   assert.equal(f.input('insertText'),true,'native event is not canceled');
   f.draw();assert.deepEqual(f.events,[[239,256]]);
   f.input('deleteContentBackward');f.input('historyUndo');f.input('historyRedo');
   f.input('insertText',f.hero.querySelector('#other'));f.draw();
   assert.equal(f.events.length,1);
   f.composition('compositionstart');f.input('insertCompositionText',f.editor,true);f.draw();
   f.input('insertText',f.editor,true);f.draw();assert.equal(f.events.length,1);
   f.composition('compositionend','鲸');f.input('insertFromComposition');f.draw();
   assert.equal(f.events.length,2,'one committed Chinese edit');
   f.composition('compositionstart');f.composition('compositionend','');f.draw();
   assert.equal(f.events.length,2,'canceled composition');
   f.input('insertFromPaste');f.draw();assert.equal(f.events.length,3);
   f.setMotion(false);f.input('insertText');f.draw();assert.equal(f.events.length,3);
   f.setMotion(true);f.input('insertText');f.hero.dataset.phase='active';f.draw();
   assert.equal(f.events.length,3,'active chat never emits');
   f.hero.dataset.phase='hero';f.input('insertText');f.detach();f.draw();f.input('insertText');f.draw();
   assert.equal(f.hero.hasAttribute('data-whale-composer'),false);assert.equal(f.events.length,3);
 }finally{f.detach();f.dom.window.close();}
});

test('a bubble rises, gently displaces nearby residents and vanishes; typematic cannot flood the tank',()=>{
 const water=createTypingWater();
 const record=[];
 const ctx={save(){},restore(){},fillRect(x,y){record.push([x,y]);}};
 water.release(.5,.6);
 for(let i=0;i<100;i++)water.release(.5,.6);
 water.advance(.16,1.5);water.draw(ctx,1000,700);
 assert.ok(record.length>0 && record.length<=16);
 assert.ok(record[0][1]<420);
 assert.ok(water.lift(.5,.59,1.5)>.1 && water.lift(.5,.59,1.5)<=1);
 assert.equal(water.lift(.7,.59,1.5),0);
 const initialY=record[0][1];record.length=0;water.advance(.45,1.5);water.draw(ctx,1000,700);
 assert.ok(record[0][1]<initialY-9);
 water.advance(4,1.5);record.length=0;water.draw(ctx,1000,700);assert.deepEqual(record,[]);
 assert.equal(water.lift(.5,.59,1.5),0);
});
