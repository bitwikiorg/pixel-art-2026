const assert = require('node:assert/strict');
const nodes = {};
const context = {
  createImageData: (w,h) => ({data:new Uint8ClampedArray(w*h*4)}),
  putImageData: image => {context.frame = Buffer.from(image.data);}
};
global.document = {
  querySelector: () => ({}),
  getElementById: id => nodes[id] ??= {
    value:'seed',getContext:()=>context,
    addEventListener(name,fn) {this[name]=fn;}
  }
};
global.requestAnimationFrame = () => {};
require('../assets/js/mathematical-organism.js');
const genome = nodes.mathOrgGenome.textContent;
const frame = context.frame;
assert.ok(frame?.some(x=>x));
nodes.mathOrgSeed.value='other';
nodes.mathOrgGenerate.click();
assert.notEqual(nodes.mathOrgGenome.textContent,genome);
nodes.mathOrgSeed.value='seed';
nodes.mathOrgGenerate.click();
assert.deepEqual(context.frame,frame);
assert.equal(nodes.mathOrgGenome.textContent,genome);
