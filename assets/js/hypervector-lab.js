(() => {'use strict';if(typeof document==='undefined'||typeof window==='undefined'||!window.PixelCore)return;document.addEventListener('DOMContentLoaded',()=>{const root=document.querySelector('[data-hypervector-lab]');if(!root)return;const C=window.PixelCore,SIZE=16;let bits=C.specimenFromHash(location.hash) || C.preset('smile',SIZE),field=null,dim=4096;const grid=root.querySelector('#hvSourceGrid');grid.innerHTML='';for(let i=0;i<SIZE*SIZE;i++){const el=document.createElement('span');el.className='binary-cell';grid.appendChild(el);}const paint=()=>[...grid.children].forEach((el,i)=>el.classList.toggle('on',Boolean(bits[i])));function build(){dim=Number(root.querySelector('#hvDim').value);field=C.buildFieldHypervector(bits,SIZE,dim);const acc=C.hypervectorAccuracy(field,bits,SIZE);root.querySelector('#hvAccuracy').textContent=`${(acc*100).toFixed(1)}%`;const totals=[0,0],hits=[0,0];
    bits.forEach((bit,i)=>{
      totals[bit]++;
      const q=C.hypervectorQuery(field,i%SIZE,Math.floor(i/SIZE));
      hits[bit]+=Number(q.predicted===bit);
    });
    const majority=100*Math.max(...totals)/bits.length;
    const rate=i=>totals[i]?hits[i]+'/'+totals[i]:'absent';
    root.querySelector('#hvComparison').textContent='Correct lit pixels '+rate(1)+
      ' · Correct dark pixels '+rate(0)+' · Majority baseline '+majority.toFixed(1)+'%';
    root.querySelector('#hvLogical').textContent=`${dim.toLocaleString()} bipolar dimensions ≈ ${dim.toLocaleString()} logical bits if bit-packed`;root.querySelector('#hvBrowser').textContent=`${field.byteLength.toLocaleString()} bytes in this Int8Array implementation`;query();}function query(){if(!field)return;
    if (['#hvX', '#hvY'].some(id => {
      const n = root.querySelector(id).valueAsNumber;
      return !Number.isInteger(n) || n < 0 || n >= SIZE;
    })) {
      root.querySelector('#hvQueryStatus').textContent = 'Enter whole coordinates from 0 to 15.';
      return;
    }
    const x=Math.max(0,Math.min(15,Number(root.querySelector('#hvX').value))),y=Math.max(0,Math.min(15,Number(root.querySelector('#hvY').value))),q=C.hypervectorQuery(field,x,y),truth=bits[y*SIZE+x];root.querySelector('#hvQueryStatus').textContent=`(${x},${y}) truth=${truth}; score(0)=${q.score0.toFixed(4)}, score(1)=${q.score1.toFixed(4)} → predicted ${q.predicted} ${q.predicted===truth?'✓':'✗'}`;}function sweep(){const rows=[];for(const d of[256,512,1024,2048,4096]){const f=C.buildFieldHypervector(bits,SIZE,d);rows.push(`${d.toString().padStart(4)}D  ${(100*C.hypervectorAccuracy(f,bits,SIZE)).toFixed(1).padStart(5)}%`);}root.querySelector('#hvSweep').textContent=rows.join('\n');}root.querySelectorAll('[data-hv-preset]').forEach(btn=>btn.addEventListener('click',()=>{bits=C.preset(btn.dataset.hvPreset,SIZE,0xBEEF);root.querySelector('#hvSweep').textContent = 'Source changed. Run the dimension sweep again.';paint();build();}));root.querySelector('#hvDim').addEventListener('change',build);root.querySelector('#hvBuild').addEventListener('click',build);for (const id of ['#hvX','#hvY']) root.querySelector(id).addEventListener('input', query);
  root.querySelector('#hvQuery').addEventListener('click',query);root.querySelector('#hvRunSweep').addEventListener('click',sweep);paint();build();});})();
