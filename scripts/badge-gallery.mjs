// Regenerate the public README galleries from the existing badge originals.
// The 2027 festival sheet is produced alongside its illustrations by festival-art/build-2027.mjs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';

const catalog = JSON.parse(await readFile('assets/catalog.json', 'utf8'));
const calendar = JSON.parse(await readFile('assets/calendar-2026.json', 'utf8'));
const width = 2400;
const margin = 72;
const ink = '#102d49';
const bronze = '#aa7b42';
const muted = '#516573';
const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function regularCaption(badge) {
  const n = badge.threshold;
  switch (badge.family) {
    case 'days': return `累计 ${n} 天`;
    case 'streak': return `连续 ${n} 天`;
    case 'tokens': return `${badge.value} Token`;
    case 'dialogues': return `对话 ${n} 轮`;
    case 'exploration': {
      const captions = {tools:`${n} 种工具`, sessions:`${n} 个会话`, revisit:`同一会话 ${n} 天`, compaction:'压缩后续聊'};
      const caption = captions[badge.id.split('.')[1]];
      assert.ok(caption, badge.id);
      return caption;
    }
    default: throw new Error(`Unexpected family: ${badge.family}`);
  }
}

async function renderSheet(file, title, subtitle, edition, rows) {
  let type = `<text x="86" y="113" font-size="68" font-weight="bold" letter-spacing="5">${xml(title)}</text>
    <text x="86" y="173" font-size="30">${xml(subtitle)}</text>
    <text x="2315" y="151" fill="${bronze}" font-family="Georgia,serif" font-size="72" text-anchor="end">${xml(edition)}</text>
    <path d="M86 200H2314" stroke="${bronze}" stroke-width="2"/>`;
  const overlays = [];
  let top = 224;
  for (const {heading, badges, artSize, caption} of rows) {
    if (heading) {
      type += `<text x="86" y="${top+36}" font-size="36" font-weight="bold">${xml(heading)}</text>
        <path d="M310 ${top+26}H2314" stroke="#d8cdbb" stroke-width="2"/>`;
      top += 60;
    }
    const nameSize = heading ? 31 : 29;
    const nameY = top + artSize + 36;
    const cell = (width - margin * 2) / badges.length;
    for (const [index, badge] of badges.entries()) {
      const cx = Math.round(margin + cell * (index + 0.5));
      const image = badge.family === 'hidden' ? 'assets/hidden-placeholder.svg' : `assets/badges/${badge.id}.png`;
      overlays.push({
        input: await sharp(image, {density:144}).resize(artSize,artSize).png().toBuffer(),
        left:cx - Math.floor(artSize/2), top,
      });
      type += `<text x="${cx}" y="${nameY}" font-size="${nameSize}" font-weight="bold" text-anchor="middle">${xml(badge.name)}</text>`;
      if (caption) {
        type += `<text x="${cx}" y="${nameY+38}" fill="${muted}" font-size="${heading ? 25 : 22}" text-anchor="middle">${xml(caption(badge))}</text>`;
      }
    }
    top = nameY + (caption ? 78 : 45);
  }
  const height = top + 6;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="#f9f4e9"/>
    <g fill="${ink}" font-family="PingFang SC, Noto Sans CJK SC, Arial Unicode MS, sans-serif">${type}</g></svg>`;
  await sharp(Buffer.from(svg)).composite(overlays).webp({quality:90,smartSubsample:true}).toFile('docs/images/'+file);
}

const families = {days:'累计使用', streak:'连续使用', tokens:'Token 回响', dialogues:'累计对话', exploration:'探索航迹'};
const regularRows = Object.entries(families).map(([family,heading]) => {
  const badges = catalog.filter(badge => badge.family === family);
  // Catalog order keeps each exploration track together (tools, sessions, revisits and compaction).
  if (family !== 'exploration') badges.sort((a,b) => a.threshold-b.threshold);
  const artSize = Math.min(298, Math.floor((width-margin*2)/badges.length)-18);
  return {heading, badges, artSize, caption:regularCaption};
});
const seasonal = catalog.filter(badge => badge.family === 'festival' && badge.threshold === 2026);
const byId = new Map(seasonal.map(badge => [badge.id, badge]));
const dated = Object.entries(calendar.dates).sort(([,a],[,b]) => a.localeCompare(b)).map(([key,date]) => {
  const badge = byId.get(`festival.${key}.2026`);
  assert.ok(badge, key);
  return {...badge, caption:`${date.slice(5).replace('-', ' / ')}　${calendar.names[key].split(/[（(]/)[0]}`};
});
assert.equal(dated.length, seasonal.length);
const festivalRows = [];
for (let offset = 0; offset < dated.length; offset += 6) {
  festivalRows.push({badges:dated.slice(offset,offset+6), artSize:326, caption:badge=>badge.caption});
}
const hidden = catalog.filter(badge => badge.family === 'hidden');
const regularIds = regularRows.flatMap(row => row.badges.map(badge => badge.id));
const ids = [...regularIds, ...dated.map(b=>b.id), ...hidden.map(b=>b.id),
  ...catalog.filter(b=>b.family==='festival' && b.threshold===2027).map(b=>b.id)];
assert.equal(new Set(ids).size, catalog.length, 'Every active badge must appear exactly once in the public collection.');
assert.equal(ids.length, catalog.length);

await renderSheet('badges-regular.webp', '常规徽章', '鲸迹 · 五个成长与探索系列', regularIds.length, regularRows);
await renderSheet('festivals-2026.webp', '节日限定', '鲸迹 · 2026 节日印章', 2026, festivalRows);
await renderSheet('badges-hidden.webp', '隐藏典藏', '鲸迹 · 获得后揭晓图案', hidden.length, [{badges:hidden,artSize:294}]);
console.log(`Rendered ${regularIds.length} regular stamps, ${dated.length} festival stamps for 2026, and ${hidden.length} hidden placeholders.`);
