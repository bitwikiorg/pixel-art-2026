(() => {
  'use strict'; if(typeof document==='undefined'||typeof window==='undefined'||!window.PixelCore)return;
  document.addEventListener('DOMContentLoaded',()=>{const root=document.querySelector('[data-carrier-lab]');if(!root)return;const C=window.PixelCore,SIZE=16;let bits=C.specimenFromHash(location.hash) || C.preset('smile',SIZE);const sourceGrid=root.querySelector('#carrierSourceGrid'),decodedGrid=root.querySelector('#carrierDecodedGrid');
  function buildGrid(target,editable){target.innerHTML='';for(let i=0;i<SIZE*SIZE;i++){const el=document.createElement(editable?'button':'span');el.className='binary-cell';if(editable){el.type='button';el.setAttribute('aria-label',`toggle pixel ${i%SIZE},${Math.floor(i/SIZE)}`);el.addEventListener('click',()=>{bits[i]^=1;render();});}target.appendChild(el);}}
  function paint(target,data){[...target.children].forEach((el,i)=>el.classList.toggle('on',Boolean(data[i])));}function render(){const bytes=C.bitsToBytes(bits);paint(sourceGrid,bits);clearReports();
    decodedGrid.style.display = 'none';
    root.querySelector('#carrierRoundTrip').textContent = 'Decode to compare this field.';
    root.querySelector('#carrierTextStatus').textContent = 'Maximum payload 30 UTF-8 bytes.';
    root.querySelectorAll('[data-specimen]').forEach(link => {
      link.hash = 'field-v1=' + C.bytesToHex(bytes).replace(/ /g, '');
    });
    root.querySelector('#carrierBits').textContent=C.bitString(bits,SIZE);root.querySelector('#carrierHex').textContent=C.bytesToHex(bytes);root.querySelector('#carrierBitCount').textContent=bits.length;root.querySelector('#carrierByteCount').textContent=bytes.length;root.querySelector('#carrierEntropy').textContent=`${C.binaryEntropy(bits).toFixed(3)} bits/pixel`;root.querySelector('#carrierCrc').textContent=C.crcHex(bytes);root.querySelector('#carrierOnes').textContent=bits.reduce((a,b)=>a+b,0);}
  root.querySelectorAll('[data-carrier-preset]').forEach(btn=>btn.addEventListener('click',()=>{bits=C.preset(btn.dataset.carrierPreset,SIZE,0xC0FFEE);render();}));root.querySelectorAll('[data-carrier-transform]').forEach(btn=>btn.addEventListener('click',()=>{bits=C.transform(bits,btn.dataset.carrierTransform,SIZE);render();}));
  root.querySelector('#carrierDecode').addEventListener('click',()=>{const decoded=C.bytesToBits(C.bitsToBytes(bits),bits.length);decodedGrid.style.removeProperty('display');paint(decodedGrid,decoded);root.querySelector('#carrierRoundTrip').textContent=`Packed → decoded Hamming distance: ${C.hammingDistance(bits,decoded)}.`;});
  root.querySelector('#carrierEncodeText').addEventListener('click',()=>{const out=root.querySelector('#carrierTextStatus');try{bits=C.textToCarrier(root.querySelector('#carrierText').value,SIZE*SIZE);const payloadBytes=new TextEncoder().encode(root.querySelector('#carrierText').value).length;render();out.textContent=`Encoded ${payloadBytes} UTF-8 payload bytes + 2 length bytes into the 32-byte carrier.`;}catch(err){out.textContent=err.message;}});root.querySelector('#carrierDecodeText').addEventListener('click',()=>{const out=root.querySelector('#carrierTextStatus');try{out.textContent=`Decoded UTF-8: ${JSON.stringify(C.carrierToText(bits))}`;}catch(err){out.textContent=`Decode failed: ${err.message}`;}});
  // Shared mutable carrier, as in 3fbc025. Keep this local to the editor.
  const get = id => root.querySelector('#' + id);
  const memory = C.makeHopfield(256);
  let original;
  function clearReports() {
    get('channelReport').textContent = '';
    get('inspection').textContent = '';
    get('fieldReport').textContent = memory.patterns.length + '/4 stored.';
  }
  function valid(...inputs) {
    return inputs.every(input => {
      input.required = true;
      return input.reportValidity();
    });
  }
  const rate = get('channelRate'), seed = get('channelSeed');
  for (const input of [rate, seed]) input.oninput = () => {
    get('channelReport').textContent = 'Channel settings changed. Send to measure again.';
  };
  get('carrierText').oninput = () => {
    get('carrierTextStatus').textContent = 'Text edited. Encode to update the field.';
  };
  get('channelSend').onclick = () => {
    if (!valid(rate, seed)) return;
    original = bits.slice();
    const random = C.seededUnit(seed.valueAsNumber);
    const p = rate.valueAsNumber / 100;
    const raw = C.flipRandomBits(bits, p, random);
    const noisy = C.flipRandomBits(C.hamming74Encode(bits), p, random);
    const corrected = C.hamming74Decode(noisy.bits);
    bits = raw.bits;
    render();
    get('channelRestore').disabled = false;
    get('channelReport').textContent = 'Raw errors: ' + raw.flips + '/256. Encoded flips: ' +
      noisy.flips + '/448. Residual errors after Hamming decoding: ' +
      C.hammingDistance(corrected.bits, original) + '/256.';
  };
  get('channelRestore').onclick = () => {
    if (!original) return;
    bits = original.slice();
    render();
    get('channelReport').textContent = 'Restored the last pre-channel field.';
  };
  get('fieldStore').onclick = () => {
    get('fieldReport').textContent = memory.store(bits) ?
      'Stored pattern ' + memory.patterns.length + '/4.' : 'Memory full.';
  };
  get('fieldClear').onclick = () => {
    memory.reset();
    get('fieldReport').textContent = 'Memory cleared.';
  };
  get('fieldRecall').onclick = () => {
    if (!memory.patterns.length) {
      get('fieldReport').textContent = 'Store a pattern first.';
      return;
    }
    for (let i = 0; i < 8; i++) bits = memory.recallSweep(bits, null, true);
    render();
    const near = memory.nearest(bits);
    get('fieldReport').textContent = 'Nearest pattern ' + (near.index + 1) + ', distance ' + near.distance + '.';
  };
  const x = get('fieldX'), y = get('fieldY');
  for (const input of [x,y]) input.oninput = () => { get('inspection').textContent = ''; };
  get('fieldInspect').onclick = () => {
    if (!valid(x,y)) return;
    const code = C.motifCodec(bits);
    const error = C.hammingDistance(bits, C.motifDecode(code));
    const field = C.buildFieldHypervector(bits, SIZE, 4096);
    const query = C.hypervectorQuery(field, x.valueAsNumber, y.valueAsNumber);
    get('inspection').textContent = 'Motifs: ' + code.totalBits + ' bits, ' + error +
      ' reconstruction errors. Vector prediction: ' + query.predicted +
      ', actual: ' + bits[y.valueAsNumber * SIZE + x.valueAsNumber] + '.';
  };

  buildGrid(sourceGrid,true);buildGrid(decodedGrid,false);render();

  const play = root.querySelector('#carrierSound');
  const status = root.querySelector('#carrierSoundStatus');
  play.addEventListener('click', async () => {
    let audio;
    play.disabled = true;
    const samples = C.carrierSamples(bits);
    try {
      audio = new AudioContext();
      await audio.resume();
      const buffer = audio.createBuffer(1, samples.length, 8000);
      buffer.copyToChannel(samples, 0);
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(audio.destination);
      status.textContent = 'Playing the field captured at click time.';
      await new Promise(resolve => {
        source.onended = resolve;
        source.start();
      });
      status.textContent = 'Played 256 bits in 2.56 seconds.';
    } catch {
      status.textContent = 'Audio playback is unavailable.';
    } finally {
      play.disabled = false;
      if (audio) await audio.close();
    }
  });
  });
})();
