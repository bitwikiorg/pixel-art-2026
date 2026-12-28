// Deterministic stress tests of the browser implementations. Run with Node.
const assert = require('node:assert/strict');
const C = require('../assets/js/pixel-core.js');
const O = require('../assets/js/pixel-organism.js');
const G = require('../assets/js/pixel-genome.js');

const recall = [];
for (const name of ['smile', 'frame', 'checker']) {
  const source = C.preset(name, 16);
  const ones = source.reduce((a,b) => a+b,0);
  const majority = Math.max(ones,256-ones);
  for (const dim of [256,512,1024,2048,4096]) {
    const field = C.buildFieldHypervector(source,16,dim);
    const correct = 256*C.hypervectorAccuracy(field,source,16);
    let detected = 0;
    for (let i=0;i<256;i++) {
      detected += source[i] && C.hypervectorQuery(field,i%16,i>>4).predicted;
    }
    recall.push({name,dim,majority,correct,ones,detected});
  }
}
const outcomes=[];
let unchanged=0, sameRGB=0, differentBodies=0;
for (let i=0;i<128;i++) {
  const genome=G.genomeFromSeed('morphology-'+i);
  const ref=G.renderGenome(genome,24);
  const child=G.mutateGenome(genome,'edit-'+i);
  const raster=G.renderGenome(child,24);
  if (C.hammingDistance(ref,raster)===0) unchanged++;
  const a=G.paletteFromGenome(genome), b=G.paletteFromGenome(child);
  if (ref.every((idx,j)=>a[idx].every((value,c)=>value===b[raster[j]][c]))) sameRGB++;
  const parent=O.genomeFromSeed('lineage-'+i);
  const {selected,candidates,winner}=O.selectGeneration(parent,'arena-'+i,1,160,8);
  const twin = Uint8Array.from(parent);
  for(let j=0;j<O.MORPHOLOGY_BYTES;j++) twin[j]^=255;
  const observed=O.simulate(twin,'arena-'+i,160);
  assert.deepEqual(observed.state.path,candidates[0].train.state.path);
  assert.equal(observed.score,candidates[0].train.score);
  if (C.hammingDistance(O.renderBody(twin),O.renderBody(parent))>0) differentBodies++;
  const gain=selected.train.score-candidates[0].train.score;
  const transfer=selected.heldOut.mean-candidates[0].heldOut.mean;
  assert.ok(gain>=0);
  assert.equal(gain>0,winner!==0);
  outcomes.push({gain,transfer});
}
const improved=outcomes.filter(x=>x.gain>0);
const mean=key=>outcomes.reduce((a,b)=>a+b[key],0)/outcomes.length;
const selection={trials:outcomes.length,changed:improved.length,
  better:improved.filter(x=>x.transfer>1e-9).length,
  worse:improved.filter(x=>x.transfer< -1e-9).length,
  meanGain:mean('gain'),meanTransfer:mean('transfer')};
console.log(JSON.stringify({recall,unchanged,sameRGB,differentBodies,selection},null,2));
