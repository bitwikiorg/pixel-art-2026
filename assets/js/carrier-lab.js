(() => {
  'use strict'; if(typeof document==='undefined'||typeof window==='undefined'||!window.PixelCore)return;
  document.addEventListener('DOMContentLoaded',()=>{const root=document.querySelector('[data-carrier-lab]');if(!root)return;const C=window.PixelCore,SIZE=16;let bits=C.specimenFromHash(location.hash) || C.preset('smile',SIZE);const sourceGrid=root.querySelector('#carrierSourceGrid'),decodedGrid=root.querySelector('#carrierDecodedGrid');
  function buildGrid(target,editable){target.innerHTML='';for(let i=0;i<SIZE*SIZE;i++){const el=document.createElement(editable?'button':'span');el.className='binary-cell';if(editable){el.type='button';el.setAttribute('aria-label',`toggle pixel ${i%SIZE},${Math.floor(i/SIZE)}`);el.addEventListener('click',()=>{bits[i]^=1;render();});}target.appendChild(el);}}
  function paint(target,data){[...target.children].forEach((el,i)=>el.classList.toggle('on',Boolean(data[i])));}function render(){const bytes=C.bitsToBytes(bits);paint(sourceGrid,bits);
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
