// Draw only measured prefixes of a trained trajectory, never extrapolated steps.
(() => {
  const q = id => document.getElementById(id);
  const runs = JSON.parse(q('chain-runs').textContent);
  const modes = ['persistent','per_step','fixed'];
  const names = ['Persistent','Reshuffled','Fixed map'];
  const colors = ['#2948d2','#00766b','#a64015'];
  function draw() {
    const depth = +q('depth').value, metric = q('score').value;
    const seed = +q('seed').value;
    const steps = Array.from({length:depth+1}, (_,i)=>i);
    const denom = metric==='id' ? 84 : 512;
    const x = i => 60+480*i/depth, y = v => 236-216*v;
    let n;
    const series = modes.map(mode=>{
      const subset = runs.filter(r=>r.depth===depth && r.mode===mode && (!seed || seed===r.seed));
      n = subset.length;
      return steps.map(i=>subset.reduce((s,r)=>s+r[metric][i],0)/(denom*n));
    });
    const horizontal = [0,.25,.5,.75,1].map(t=>
      `<path d="M60 ${y(t)}H540" stroke="#d8dfec"/><text x="49" y="${y(t)+5}" text-anchor="end">${100*t}%</text>`).join('');
    const lines = series.map((values,j)=>
      `<polyline points="${values.map((v,i)=>x(i)+','+y(v)).join(' ')}" fill="none" stroke="${colors[j]}" stroke-width="3" stroke-dasharray="${['none','10 4','3 4'][j]}"/>`+
      values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${colors[j]}"/>`).join('')).join('');
    const axis = steps.map(i=>`<text x="${x(i)}" y="262" text-anchor="middle">${i}</text>`).join('');
    q('chain-chart').innerHTML = `<svg viewBox="0 0 570 276" aria-hidden="true">${horizontal}${axis}${lines}</svg>`;
    q('chain-legend').innerHTML = series.map((values,j)=>
      `<span style="color:${colors[j]}">${names[j]}<b>${(100*values[depth]).toFixed(2)}%</b></span>`).join('');
    q('chain-rows').innerHTML = steps.map(i=>`<tr><th>${i}</th>`+
      series.map(v=>`<td>${(100*v[i]).toFixed(2)}%</td>`).join('')+'</tr>').join('');
    q('chain-caption').textContent = 'Recurrent updates · '+denom+' examples per seed · '+n+' seed'+(n===1?'':'s')+'. Values below show the final update.';
  }
  for (const id of ['seed','score','depth']) q(id).addEventListener('change',draw);
  draw();
  q('chain-plot').hidden = false;
})();
