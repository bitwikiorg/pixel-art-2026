const assert = require('assert');
const t = require('../assets/js/relation-task.js');
for (const seed of [1, 7, 17, 29, 2026]) {
  const a = t.dataset({count: 80, grid: 12, minDist: 2, maxDist: 8, seed});
  const b = t.dataset({count: 80, grid: 12, minDist: 2, maxDist: 8, seed});
  assert.deepEqual(Array.from(a.xs), Array.from(b.xs)); assert.deepEqual(Array.from(a.ys), Array.from(b.ys));
  const counts = [0,0,0,0]; for (const ex of a.examples) { assert.ok(t.validateExample(ex, 12)); assert.ok(ex.dist >= 2 && ex.dist <= 8); counts[ex.label]++; }
  assert.deepEqual(counts, [20,20,20,20]);
}
console.log('relation-task behavioral tests passed');

const options = { count: 640, seed: 400007, balanced: false };
const draw = t.dataset(options);
assert.deepStrictEqual(draw, t.dataset(options));
assert.notDeepStrictEqual(draw.ys, t.dataset({...options, balanced: true}).ys);
assert.ok(draw.examples.every(ex => t.validateExample(ex)));

const train = t.dataset({count:768,seed:400007}).examples;
const group = distances => distances.flatMap(d => t.dataset({
  count:96,seed:800000+d*1009,minDist:d,maxDist:d
}).examples);
const near = t.splitCheck(train, group([2,3,4]));
const far = t.splitCheck(train, group([5,6,7,8]));
assert.strictEqual(near.repeated,133);
assert.deepStrictEqual(far,{count:384,repeated:0,correct:204});
assert.equal(t.unseenPairs([]).length,1296);
for(const balanced of [true,false]) {
  const training=t.dataset({count:balanced?768:640,seed:400007,balanced}).examples;
  const key=(a,b)=>[a,b].sort((u,v)=>u-v).join(',');
  const used=new Set(training.map(e=>key(e.a.y*12+e.a.x,e.b.y*12+e.b.x)));
  const rows=t.unseenPairs(training);
  assert.equal(rows.length,1296-2*used.size);
  rows.forEach(({a,b,label},i)=>{
    assert(!used.has(key(a,b)));
    assert.deepStrictEqual(rows[i^1],{a:b,b:a,label:label^1});
  });
}
