import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS} from '../src/collection.ts';
import {WELCOME_COINS, COIN_HOUR, tankCoinRate} from '../src/economy.ts';
import {frameItems, frameOf} from '../src/frames.ts';
import {goals, goalForecast, timeToAfford, tryPlacement} from '../src/client/shop-rules.ts';
import {searchSpecies, chapterName} from '../src/client/species-search.ts';

test('search matches either language, aliases and chapter titles without combining unrelated chapter/species words',()=>{
  const ids=CHAPTERS.flatMap(c=>c.rewards);
  const find=q=>ids.filter(searchSpecies(q));
  assert.equal(find('   ').length,160);
  assert.deepEqual(find('ＢＬＵＥ Whale'),find('蓝鲸'));
  assert.equal(find('blue whale').length,2);
  assert.ok(find('hǔjīng').some(id=>id.endsWith('-orca')));
  assert.deepEqual(find('初见浅湾'),find('First Shallows'));
  for(const chapter of CHAPTERS) {
    const english=chapterName(chapter,true);
    assert.doesNotMatch(english,/\p{Script=Han}/u);
    assert.deepEqual(find(english),chapter.rewards);
  }
});

test('saving goal keeps earned fractions and simulates the new rate only on unearned coins',()=>{
  const wallet={balance:8,remainder:COIN_HOUR/2,coinsPerHour:1,asOf:0};
  const first=CHAPTERS[0].rewards;
  assert.deepEqual(goalForecast(wallet,10,COIN_HOUR/8,[first[0]],first),
    {balance:8,delay:4_950_000,afterRate:8,afterDelay:618_750});
  assert.equal(timeToAfford(wallet,10,-540),540+COIN_HOUR*1.5);
  assert.equal(timeToAfford(wallet,10,COIN_HOUR*2),0);
  assert.equal(timeToAfford({...wallet,coinsPerHour:0},10,0),null);
});

test('with 3 daily rounds and immediate settlement, the full price of the catalog now spans about a year',()=>{
  assert.equal(new Set(goals.map(g=>g.id)).size,goals.length);
  const total=goals.reduce((v,g)=>v+g.price,0);
  const old=total-frameItems.reduce((v,g)=>v+g.price,0);
  assert.equal(old,152030);
  assert.equal(total,452030);
  // Production only. Badge gates and seasonal sales can delay actual purchases.
  let capital=WELCOME_COINS,baseline,extended;
  for(let day=1;day<=365;day++){
    const residents=CHAPTERS.filter(c=>c.days<=day&&c.dialogues<=day*3).flatMap(c=>c.rewards);
    capital+=24*tankCoinRate(residents);
    if(capital>=old)baseline??=day;
    if(capital>=total)extended??=day;
  }
  assert.deepEqual([baseline,extended,capital],[141,365,452682]);
});

test('a frame is independent of underwater furnishings and only replaces other frames',()=>{
  const [amber,laurel]=frameItems, placement=['water-moon','c1-kelp',amber.id];
  const {trial,replacing}=tryPlacement(placement,laurel);
  assert.equal(replacing,amber);
  assert.equal(frameOf(trial),laurel);
  assert.deepEqual(tryPlacement(trial,laurel).trial,['water-moon','c1-kelp']);
  assert.equal(frameOf(placement),amber);
});
