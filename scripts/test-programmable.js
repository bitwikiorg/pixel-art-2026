'use strict';
const assert=require('node:assert/strict');
const {run}=require('../assets/js/programmable');
const ops=['relay','invert','latch','parity'];
let count=0;
for(const a of ops) for(const b of ops) for(const c of ops)
  for(let cut=0;cut<4;cut++) for(let n=0;n<64;n++) {
    const r=run([a,b,c],n.toString(2).padStart(6,'0'),cut);
    assert.deepEqual(r.field,r.control);
    assert.equal(r.errors,0);
    count++;
  }
const target=['relay','latch','relay'];
assert.deepEqual(run(target,'100').field.map(row=>row[3]),[0,0,0,0,1,1,1]);
for(const cut of [1,2,3]) assert.ok(run(target,'100',cut).field.every(r=>r[3]===0));
assert.equal(run(['relay','parity','relay'],'101').field.at(-1)[3],0);
assert.throws(()=>run(target,'2'));
console.log(count,'program, tape and link combinations passed');
