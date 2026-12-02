import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {build} from 'esbuild';

const art = new URL('../src/pixel/art/', import.meta.url);
test('the pixel companion has four registered transparent pose cycles with the idle boots on the walkway', async () => {
  const sheet = await sharp(fileURLToPath(new URL('gallery-companion.webp', art))).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const {data,info:{width,height}} = sheet;
  const source = await sharp(fileURLToPath(new URL('../scripts/pixel-art/gallery-maid-source.png',import.meta.url))).metadata();
  assert.ok(source.width / 4 >= 277 && source.height / 4 >= 277,'drawings provide genuine detail above the target grid');
  assert.equal(width,1280);
  assert.equal(height,1600);
  for(const cell of [320,160]) for(let row=0;row<4;row++){
    const poses = new Set();
    for(let col=0;col<4;col++){
      const tile=row*4+col, left=cell===320?col*cell:(tile%8)*cell;
      const top=cell===320?row*cell:1280+Math.floor(tile/8)*cell;
      let foot=-1, crown=cell, numPigmented=0;
      const pigments=new Set();
      const signature=createHash('sha256');
      for(let y=0;y<cell;y++){
        const i=((top+y)*width+left)*4;
        const line=data.subarray(i,i+cell*4);
        signature.update(line);
        for(let x=0;x<cell;x++){
          const alpha=line[x*4+3];
          assert.ok(alpha===0 || alpha===255,'alpha edges stay within the pixel grid');
          if(alpha){
            assert.ok(x>0 && x<cell-1 && y>0 && y<cell-1,'hair or shoes would bleed into an adjacent frame');
            foot=y;crown=Math.min(y,crown);numPigmented++;
            pigments.add(line.readUInt32BE(x*4));
          }
        }
      }
      poses.add(signature.digest('base64'));
      assert.ok(numPigmented>cell*cell*.17 && numPigmented<cell*cell*.36,'the slim character keeps a readable silhouette and clear space around the fluke');
      if(row===2){
        if(col%2===1) assert.ok(foot<cell*.85,'both airborne strides lift the boots');
        else assert.ok(Math.abs(foot-cell*.944)<2,'both extended strides make contact');
      }
      assert.ok(pigments.size>=44 && pigments.size<=50,'eyes, embroidery, skin and hair retain their material inks');
      if(row===0 || row===3){
        assert.ok(Math.abs(foot-cell*.944)<1.4,'standing shoes stay planted, including in the compact cells');
        assert.ok(foot-crown>cell*.83,'the settled pose fills the native grid');
      }
    }
    assert.equal(poses.size,4,'each action uses drawn pose changes');
  }
});

test('near coral redraws the same pixels as its scenic plate and leaves the open water transparent', async () => {
  const decoded = await Promise.all(['gallery-water.webp','gallery-reef.webp'].map(name =>
    sharp(fileURLToPath(new URL(name,art))).ensureAlpha().raw().toBuffer({resolveWithObject:true})));
  const [back,reef]=decoded;
  assert.equal(reef.info.width,back.info.width);
  assert.equal(reef.info.height,back.info.height);
  let opaque=0, midWaterOpaque=0, mismatch=0;
  for(let y=0;y<reef.info.height;y++) for(let x=0;x<reef.info.width;x++){
    const i=(y*reef.info.width+x)*4;
    if(reef.data[i+3]===0)continue;
    opaque++;
    if((x>reef.info.width*.36 && x<reef.info.width*.75)||y<reef.info.height*.60)midWaterOpaque++;
    if(reef.data[i]!==back.data[i]||reef.data[i+1]!==back.data[i+1]||reef.data[i+2]!==back.data[i+2])mismatch++;
  }
  assert.equal(mismatch,0);
  assert.equal(midWaterOpaque,0);
  assert.ok(opaque>9000 && opaque<reef.info.width*reef.info.height*.10);
});


test('the keeper paints a registered tile on physical pixels and reuses it while moving', async () => {
  const module = await build({entryPoints:['src/pixel/companion-art.ts'],bundle:true,platform:'node',format:'esm',loader:{'.webp':'empty'},write:false});
  const {pixelCompanionPainter} = await import('data:text/javascript;base64,' + Buffer.from(module.outputFiles[0].text).toString('base64'));
  const paints=[], flips=[];
  const ctx={
    imageSmoothingEnabled:true, clearRect(){}, fillRect(){},save(){},restore(){},translate(){},
    scale(x){flips.push(x);}, drawImage(...args){paints.push(args);},
  };
  const canvas={style:{}, width:0,height:0,getContext:()=>ctx};
  const view={devicePixelRatio:2};
  const button={firstElementChild:canvas,ownerDocument:{defaultView:view},style:{},dataset:{}};
  let sheet;
  const paint=pixelCompanionPainter(button,()=>sheet);
  const state={height:211.2,x:545.55,footY:676.125,action:'idle',actionMs:0,clock:0,facing:1};
  paint(state);
  assert.equal(paints.length,0,'a late image decode is allowed');
  sheet={};
  paint(state);
  assert.equal(paints.length,1,'the now-ready sheet also appears in reduced motion');
  assert.deepEqual(paints[0].slice(1,5),[0,0,320,320]);
  assert.equal(ctx.imageSmoothingEnabled,false);
  assert.equal(canvas.width,Math.round(state.height*320/270*2));
  assert.equal(canvas.width,parseFloat(canvas.style.width)*2);
  const before=button.style.transform;
  paint({...state,x:520.25});
  assert.notEqual(button.style.transform,before);
  assert.equal(paints.length,1,'position-only frames do not redraw either the sprite or the contact shadow');
  paint({...state,action:'run',actionMs:525,facing:-1});
  assert.deepEqual(flips,[-1]);
  assert.equal(paints[1][2],640);
  assert.equal(button.dataset.action,'run');
  view.devicePixelRatio=1;
  paint(state);
  assert.equal(canvas.width,Math.round(state.height*320/270));
  assert.equal(paints.length,3);
  paint({...state,height:106,action:'react',actionMs:0});
  assert.deepEqual(paints.at(-1).slice(1,5),[640,1440,160,160],'small controls select a prefiltered gesture cell');
  view.devicePixelRatio=2;
  paint({...state,height:106,action:'react',actionMs:0});
  assert.deepEqual(paints.at(-1).slice(1,5),[0,960,320,320],'a Retina control uses high resolution when its backing surface allows');
  for (const [actionMs,expectedPose] of [[140,1],[400,2],[780,1],[1000,3]]) {
    paint({...state,action:'react',actionMs});
    assert.equal(button.dataset.frame,String(expectedPose),'the greeting follows the hand out and back into its resting smile');
  }

});
