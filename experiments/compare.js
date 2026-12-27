'use strict';
// Reproduce the old and current interpretations on identical inputs, without a browser.
const current = require('../assets/js/pixel-core.js');
const carrier = require('./history/pre-atlas/assets/js/binary-carrier.js');
const genome = require('../assets/js/pixel-genome.js');
const binary = require('./history/decoders/binary.js');
const indexed = require('./history/decoders/indexed.js');
const exact = require('./history/decoders/indexed-exact.js');
const organism = require('../assets/js/pixel-organism.js');
const initial = require('./history/decoders/organism.js');
const color = require('../assets/js/color-carrier.js');

function carrierReadout(core, bits) {
  const code = core.motifCodec(bits);
  const field = core.buildFieldHypervector(bits, 16, 4096);
  return {
    bytes: core.bytesToHex(core.bitsToBytes(bits)),
    motifBits: code.totalBits,
    errors: core.hammingDistance(bits, core.motifDecode(code)),
    query: { x: 4, y: 4, actual: bits[68], ...core.hypervectorQuery(field, 4, 4, 4096) }
  };
}

function tieCase() {
  const zeros = new Uint8Array(256), one = zeros.slice();
  one[0] = 1;
  const a = carrier.makeHopfield(), b = current.makeHopfield(256);
  for (const memory of [a,b]) {
    memory.store(zeros);
    memory.store(one);
  }
  return {
    original: a.recallStep(zeros)[0],
    integrated: b.recallSweep(zeros, null, true)[0],
    standard: b.recallSweep(zeros)[0]
  };
}

function compare(payload = 'TEST', seed = 'PIXEL-0001', world = 'w',
                 rasterMutation = 'case-129', bodyMutation = 'case-265') {
  const bits = current.textToCarrier(payload, 256);
  const parent = genome.genomeFromSeed(seed);
  const body = organism.genomeFromSeed(seed);
  const rasters = {};
  for (const [name, api] of Object.entries({binary, indexed, exact, current: genome})) {
    const mutant = api.mutateGenome(parent, rasterMutation);
    rasters[name] = {
      changedBits: genome.genomeBitDistance(parent, mutant),
      palette: api.paletteFromGenome?.(parent) || [[12,12,12],[245,245,245]],
      original: Array.from(api.renderGenome(parent)),
      mutated: Array.from(api.renderGenome(mutant))
    };
  }
  const lifetimes = {};
  for (const [name, api] of Object.entries({original: initial, current: organism})) {
    const {genome: child, flips} = api.mutateGenome(body, bodyMutation);
    lifetimes[name] = {
      requestedFlips: flips, changedBits: organism.genomeBitDistance(body, child),
      parentScore: api.simulate(body, world, 80).score,
      childScore: api.simulate(child, world, 80).score
    };
  }
  const red = color.parseHex('#ff0000');
  return {
    inputs: { payload, seed, world, steps: 80, rasterMutation, bodyMutation },
    carrier: {original: carrierReadout(carrier, bits), current: carrierReadout(current, bits)},
    memoryTie: tieCase(),
    red: { xyzY: color.rgbToXyz(red).y, relativeLuminance: color.relativeLuminance(red) },
    rasters, lifetimes
  };
}
module.exports = compare;
if (require.main === module) console.log(JSON.stringify(compare(...process.argv.slice(2)), null, 2));
