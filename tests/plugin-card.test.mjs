import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {readPluginMeta} from '@deepseek-ai/dsh-app-boot';
import sharp from 'sharp';

const name = 'dsh-whale-trail';
const manifest = JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
const meta = readPluginMeta(name,import.meta.url);

test('Harness can read the installed card without starting the plugin', () => {
  assert.equal(manifest.name,name);
  assert.equal(meta?.error,undefined);
  assert.equal(meta?.title.zh,'鲸迹 · Whale Trail');
  assert.equal(meta?.title.en,'Whale Trail');
  assert.ok(manifest.files.includes('locale/*.json'));
  for (const language of ['zh','en','ja','de','es','fr','pt','ru']) {
    const locale = JSON.parse(readFileSync(new URL(import.meta.resolve(name+'/locale/'+language+'.json'))));
    assert.equal(meta.title[language],locale.meta.title);
    assert.equal(meta.description[language],locale.meta.description);
    assert.ok(meta.description[language].trim());
    assert.doesNotMatch(meta.description[language],/[\r\n]/);
  }
  assert.match(meta.description.zh,/徽章.*水族馆/);
  assert.ok([...meta.description.zh].length <= 40);
});

test('the packaged icon is square, local, and the host resolves its exact bytes', async () => {
  const png = readFileSync(new URL(import.meta.resolve(name+'/icon')));
  const {width,height,format,hasAlpha} = await sharp(png).metadata();
  assert.equal(format,'png');
  assert.ok(width===height && width>=96 && hasAlpha);
  assert.ok(png.length<=256*1024);
  assert.ok(manifest.files.includes(manifest.icon.slice(2)));
  assert.equal(meta.icon,'data:image/png;base64,'+png.toString('base64'));
});
