import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS} from '../src/collection.ts';
import {WELCOME_COINS, COIN_HOUR, tankCoinRate} from '../src/economy.ts';
import {frameItems, frameOf} from '../src/frames.ts';
import {personaOutfits,partnerProduct} from '../src/partner-catalog.ts';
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

test('with 3 daily rounds, the cost of the framed catalog and the 16 persona outfits follows the projected timeline',()=>{
  assert.equal(new Set(goals.map(g=>g.id)).size,goals.length);
  const total=goals.reduce((v,g)=>v+g.price,0);
  const personaIDs=new Set(personaOutfits.map(partnerProduct));
  const framed=goals.filter(g=>!personaIDs.has(g.id)).reduce((v,g)=>v+g.price,0);
  const old=framed-frameItems.reduce((v,g)=>v+g.price,0);
  assert.equal(old,152030);
  assert.equal(framed,452030);
  assert.equal(total,535230);
  // Production only. Badge gates and seasonal sales can delay actual purchases.
  let capital=WELCOME_COINS,baseline,extended,complete;
  for(let day=1;day<=418;day++){
    const residents=CHAPTERS.filter(c=>c.days<=day&&c.dialogues<=day*3).flatMap(c=>c.rewards);
    capital+=24*tankCoinRate(residents);
    if(capital>=old)baseline??=day;
    if(capital>=framed)extended??=day;
    if(capital>=total)complete??=day;
    if(day===365)assert.equal(capital,452682);
  }
  assert.deepEqual([baseline,extended,complete,capital],[141,365,418,536316]);
});

test('a frame is independent of underwater furnishings and only replaces other frames',()=>{
  const [amber,laurel]=frameItems, placement=['water-moon','c1-kelp',amber.id];
  const {trial,replacing}=tryPlacement(placement,laurel);
  assert.equal(replacing,amber);
  assert.equal(frameOf(trial),laurel);
  assert.deepEqual(tryPlacement(trial,laurel).trial,['water-moon','c1-kelp']);
  assert.equal(frameOf(placement),amber);
});
