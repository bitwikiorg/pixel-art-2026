'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(__dirname + '/../' + name, 'utf8');
const page = read('experiment/mathematical-organism/index.html');
const nodes = {};
let clock = 0, tick, pixels;
const context = {
  createImageData: (w,h) => ({data: new Uint8ClampedArray(w*h*4)}),
  putImageData(image) { pixels = Buffer.from(image.data); }
};
const document = {
  querySelector(selector) {
    assert.ok(page.includes(selector.slice(1,-1)));
    return {};
  },
  getElementById(id) {
    assert.ok(page.includes('id="' + id + '"'), id);
    return nodes[id] ??= {
      value: id === 'mathOrgMode' ? 'recurrent' : id === 'mathOrgTempo' ? '80' : 'seed',
      getContext: () => context,
      addEventListener(name, handler) { this[name] = handler; }
    };
  }
};
vm.runInNewContext(read('assets/js/mathematical-organism.js'), {
  document, performance: {now: () => clock}, requestAnimationFrame: fn => { tick = fn; }
});
function replay(mode, hz) {
  nodes.mathOrgMode.value = mode;
  clock = 0;
  nodes.mathOrgReset.click();
  for (let i = 1; i <= hz; i++) {
    clock = i * 1000 / hz;
    tick(clock);
  }
  return pixels;
}
const first = replay('recurrent', 30);
assert.ok(first.equals(replay('recurrent', 30)));
assert.ok(!first.equals(replay('recurrent', 60)));
const fixed = replay('fixed', 30);
assert.ok(fixed.equals(replay('fixed', 60)));
assert.ok(fixed.equals(replay('fixed', 144)));
assert.ok(fixed.equals(replay('recurrent', 60)));
assert.ok(replay('equation', 30).equals(replay('equation', 60)));
nodes.mathOrgPause.click();
const last = pixels;
tick(1050);
assert.ok(last.equals(pixels));
for (let i = 0; i < 45; i++) {
  clock++;
  const before = nodes.mathOrgGenome.textContent;
  nodes.mathOrgMutate.click();
  const after = nodes.mathOrgGenome.textContent;
  let distance = 0;
  for (let j = 0; j < before.length; j++) {
    let x = parseInt(before[j],16) ^ parseInt(after[j],16);
    while (x) { distance += x & 1; x >>>= 1; }
  }
  assert.ok(distance >= 1 && distance <= 3);
  assert.equal(distance, parseInt(nodes.mathOrgDistance.textContent,10));
}
console.log('Mathematical organism replay, timing, pause and mutation passed.');
