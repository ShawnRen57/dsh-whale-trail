import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import sharp from 'sharp';

test('expedition turns keep a connected frontal body through the near bank', async () => {
  const bundle = await build({
    entryPoints: ['src/pixel/art/expedition-poses.ts'], bundle: true, platform: 'node',
    format: 'esm', write: false, loader: {'.webp': 'empty'},
  });
  const {expeditionCells, expeditionClips} = await import(
    'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64')
  );
  const positions = Buffer.from(expeditionCells, 'base64');
  const pages = new Map();
  for (const [kind, [start, phases, angles]] of Object.entries(expeditionClips)) {
    assert.ok(angles >= 7, kind + ' needs both shallow quarter-turns');
    for (const phase of [0, Math.floor(phases / 2)]) {
      const offset = (start + phase) * 13;
      const page = positions.readUInt8(offset + 12);
      if (!pages.has(page)) {
        pages.set(page, await sharp('src/pixel/art/expedition-' + (page - 32) + '.webp')
          .ensureAlpha().raw().toBuffer({resolveWithObject: true}));
      }
      const {data,info} = pages.get(page);
      const [x,y,w,h] = [0,2,4,6].map(i => positions.readUInt16LE(offset+i));
      assert.ok(x+w<=info.width && y+h<=info.height, kind);
      // Reflected flank ends form a bow-tie: the lips alone cross the center, and
      // both sides of the image have identical colours, highlights and markings.
      let middleRows = 0, asymmetric = 0, visible = 0;
      for (let row=0; row<h; row++) {
        const left = ((y+row)*info.width+x)*4;
        const middle = left + Math.floor(w/2)*4;
        if (data[middle-1] || data[middle+3] || data[middle+7]) middleRows++;
        for (let col=0; col<Math.floor(w/2); col++) {
          const a=left+col*4, b=left+(w-1-col)*4;
          if (!data[a+3] && !data[b+3]) continue;
          visible++;
          if ([0,1,2,3].some(c=>Math.abs(data[a+c]-data[b+c])>13)) asymmetric++;
        }
      }
      assert.ok(middleRows/h > .45, kind+' lost its central body');
      assert.ok(asymmetric/visible > .15, kind+' has two mirrored face halves');
    }
  }
});
