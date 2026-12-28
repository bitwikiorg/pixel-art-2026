(() => {
  const q = id => document.getElementById(id);
  const fits = JSON.parse(q('observations').textContent);
  const colors = ['#ba481b','#3052e5','#007a71','#803bb3'];
  const names = ['A only','Vector','Tensor','Inner tokens'];
  const distances = [2,3,4,5,6,7,8];
  function draw() {
    const i = +q('separation').value - 2, key = q('quantity').value;
    const sample = fits.filter(f=>!q('trial').value || f.seed === +q('trial').value);
    const series = ['anchor','vector','tensor','transformer'].map(mode => distances.map((d,j)=>{
      if (mode === 'anchor') {
        const r=sample[0].checks[j];
        return (key==='correct' ? r.anchor : r['anchor_'+key])/r.n;
      }
      const rows=sample.filter(f=>f.mode===mode).map(f=>f.checks[j]);
      return rows.reduce((sum,r)=>sum+r[key]/r.n,0)/rows.length;
    }));
    const x=k=>56+k*84, y=v=>225-200*v;
    const grid=[0,.25,.5,.75,1].map(t=>`<path d="M56 ${y(t)}H560" stroke="#d8dfec"/><text x="44" y="${y(t)+5}" text-anchor="end">${t*100}%</text>`).join('');
    const lines=series.map((values,n)=>`<polyline points="${values.map((v,k)=>x(k)+','+y(v)).join(' ')}" stroke="${colors[n]}" stroke-width="3" fill="none" ${n?'':'stroke-dasharray="7 5"'}/>`+
      values.map((v,k)=>`<circle cx="${x(k)}" cy="${y(v)}" r="${k===i?6:3}" fill="${colors[n]}"/>`).join('')).join('');
    q('pair-chart').innerHTML=`<svg viewBox="0 0 602 265" aria-hidden="true"><rect x="266" y="25" width="310" height="200" fill="#eff3ff"/>${grid}<path stroke="#929fbc" d="M${x(i)} 20v208"/>${lines}${distances.map((d,k)=>`<text x="${x(k)}" y="249" text-anchor="middle">${d}</text>`).join('')}</svg>`;
    q('gap').textContent=i+2;
    document.querySelector('.plot-values').innerHTML=series.map((values,n)=>`<span style="color:${colors[n]}">${names[n]}<b>${(100*values[i]).toFixed(2)}%</b></span>`).join('');
    q('denominator').textContent=sample[0].checks[i].n+' ordered pairs per fit at distance '+(i+2)+'. Shaded distances were outside training.';
  }
  document.querySelector('[data-plot]').hidden=false;
  for(const id of ['quantity','trial','separation']) q(id).addEventListener('input',draw);
  draw();
})();
