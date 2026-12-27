'use strict';
const assert = require('node:assert/strict');
const active = require('../assets/js/pixel-genome.js');
const organism = require('../assets/js/pixel-organism.js');
const past = name => require('../experiments/history/decoders/' + name + '.js');
const oldOrganism = past('organism');
const decoders = ['binary', 'indexed', 'indexed-exact'].map(past);
for (let i = 0; i < 64; i++) {
  const seed = 'test-' + i;
  const genome = active.genomeFromSeed(seed);
  for (const previous of decoders) {
    assert.deepEqual(previous.genomeFromSeed(seed), genome);
    assert.ok(!Buffer.from(previous.renderGenome(genome)).equals(Buffer.from(active.renderGenome(genome))));
  }
  const body = organism.genomeFromSeed(seed);
  assert.deepEqual(oldOrganism.genomeFromSeed(seed), body);
  assert.equal(oldOrganism.simulate(body,'w',80).score, organism.simulate(body,'w',80).score);
}
console.log('Historical decoders and fixed-world scores passed.');
