// Exercise the private transition in isolation without adding a browser API.
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync('assets/js/pixel-universe.js','utf8');
const scope = {document:{addEventListener(){}}};
vm.runInNewContext(source.replace(/\}\)\(\);\s*$/, `
  globalThis.probe = sign => {
    mode='memory';
    state=Array.from({length:N*N},()=>Array(16).fill(0));
    const i=idx(6,6);
    state[i][1]=sign;
    state[i][9]=-sign;
    return [state.map(color).join('|'), color(memoryStep(i))];
  };
})();`),scope);
const positive=scope.probe(1),negative=scope.probe(-1);
assert.equal(positive[0],negative[0]);
assert.equal(positive[1],'rgb(135,135,128)');
assert.equal(negative[1],'rgb(135,135,142)');
console.log('Hidden state counterexample passed.');
