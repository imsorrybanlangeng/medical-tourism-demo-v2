import assert from 'node:assert/strict';
import test from 'node:test';
import en from '../src/en.js';
import zh from '../src/zh.js';
import {blankPlan, cleanPlan, costModel, findDestinations, formatCurrency, initialFilters} from '../src/model.js';
import {destinations, hospitals, services, byCity, byHospital, byService} from '../data/directory.js';
import {scenarios} from '../data/scenarios.js';
import {costRanges, markets} from '../data/pricing.js';
import {sources} from '../data/sources.js';

test('both languages contain the same message keys and placeholders', () => {
  assert.deepEqual(Object.keys(en),Object.keys(zh));
  for (const key of Object.keys(en)) {
    assert.ok(en[key] && zh[key]);
    assert.deepEqual([...en[key].matchAll(/\{\w+\}/g)].map(m => m[0]).sort(),[...zh[key].matchAll(/\{\w+\}/g)].map(m => m[0]).sort(),key);
  }
});

test('directory, pricing, sources and fictional scenario references are consistent', () => {
  for (const city of destinations) assert.ok(sources[city.source].urls.length);
  for (const h of hospitals) {
    assert.ok(byCity[h.city] && sources[h.source].urls.length);
    assert.ok(h.services.every(id => byService[id]));
  }
  for (const service of services) {
    assert.equal(costRanges[service.id].length,markets.length);
    assert.ok(costRanges[service.id].every(([min,max]) => min >= 0 && max > min));
  }
  for (const scenario of scenarios) {
    assert.ok(byService[scenario.service]);
    assert.equal(byHospital[scenario.hospital].city,scenario.city);
    assert.ok(scenario.shortlist.length <= 3 && scenario.shortlist.every(id => byHospital[id]));
    assert.ok(costModel(scenario));
  }
});

test('budget totals use two travelers per room and separate both cost bounds', () => {
  const data = {...blankPlan(),city:'shanghai',service:'screening',nights:2,companions:2,interpretation:1,coordination:true};
  const actual = costModel(data);
  assert.equal(actual.travelers,3);
  assert.equal(actual.rooms,2);
  assert.deepEqual(actual.parts,{medical:[130,420],lodging:[220,460],transportCost:[108,270],other:[160,320]});
  assert.deepEqual(actual.total,[618,1470]);
  assert.equal(costModel({...data,mode:'customRange',low:100,high:10}),null);
  assert.deepEqual(costModel({...data,mode:'customRange',low:0,high:0}).parts.medical,[0,0]);
  assert.match(formatCurrency(1175,'CNY','en'),/8,226/);
});

test('saved drafts reject stale references and sanitize repeatable numeric settings', () => {
  assert.deepEqual(cleanPlan(null),blankPlan());
  const result = cleanPlan({city:'beijing',hospital:'ruijin',service:'eye',nights:-1,companions:50,interpretation:10,stage:80});
  assert.deepEqual([result.city,result.hospital,result.stage,result.nights,result.companions,result.interpretation],['beijing','',5,1,5,2]);
  assert.equal(cleanPlan({city:'toString',service:'__proto__'}).service,'');
});

test('destination filters compose bilingual search, budget, service and saved status', () => {
  const saved = new Set(['shanghai']);
  assert.deepEqual(findDestinations({...initialFilters(),query:'上 海'.replace(' ',''),specialty:'dental',saved:true},saved).map(city => city.id),['shanghai']);
  assert.equal(findDestinations({...initialFilters(),query:'ＳＨＡＮＧＨＡＩ',ceiling:'100'},saved).length,0);
  assert.deepEqual(findDestinations({...initialFilters(),hospital:'sysu',access:'rail'},saved).map(city => city.id),['guangzhou']);
});
