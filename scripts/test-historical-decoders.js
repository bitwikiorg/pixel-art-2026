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
  assert.deepEqual(active.earlierRaster(genome, false), decoders[0].renderGenome(genome));
  assert.deepEqual(active.earlierRaster(genome, true), decoders[1].renderGenome(genome));
  assert.deepEqual(active.earlierRaster(genome, true), decoders[2].renderGenome(genome));
  assert.deepEqual(active.paletteFromGenome(genome), decoders[1].paletteFromGenome(genome));
  for (const previous of decoders) {
    assert.deepEqual(previous.genomeFromSeed(seed), genome);
    assert.ok(!Buffer.from(previous.renderGenome(genome)).equals(Buffer.from(active.renderGenome(genome))));
  }
  const body = organism.genomeFromSeed(seed);
  assert.deepEqual(oldOrganism.genomeFromSeed(seed), body);
  assert.equal(oldOrganism.simulate(body,'w',80).score, organism.simulate(body,'w',80).score);
}
console.log('Historical decoders and fixed-world scores passed.');

const compare = require('../experiments/compare.js');
const fixture = compare();
assert.deepEqual(fixture.carrier.original, fixture.carrier.current);
assert.equal(fixture.carrier.current.motifBits, 217);
assert.equal(fixture.carrier.current.query.predicted, 1);
assert.equal(fixture.carrier.current.query.actual, 0);
assert.deepEqual(fixture.memoryTie, { original: 1, integrated: 1, standard: 0 });
assert.deepEqual(fixture.red, { xyzY: 0.2126729, relativeLuminance: 0.2126 });
assert.equal(fixture.rasters.binary.changedBits, 0);
assert.equal(fixture.rasters.indexed.changedBits, 0);
assert.equal(fixture.rasters.exact.changedBits, 2);
assert.equal(fixture.rasters.current.changedBits, 2);
assert.equal(fixture.lifetimes.original.changedBits, 0);
assert.equal(fixture.lifetimes.current.changedBits, 2);
assert.equal(fixture.lifetimes.original.parentScore, fixture.lifetimes.current.parentScore);
console.log('Carrier, memory tie, luminance and cancelling mutations passed.');
