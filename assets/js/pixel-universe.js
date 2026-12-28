(()=>{
  'use strict';
  const MODES={
    scalar:{label:'Scalar pixel',dims:1,kind:'scalar',desc:'One number per address. This is the smallest control: spatial organization exists, but each pixel carries only one degree of freedom.',formula:'xᵢⱼ ∈ ℝ'},
    vector:{label:'Vector pixel',dims:8,kind:'vector',desc:'Each address carries an 8-dimensional state. This is the familiar NCA/MPF-local interpretation.',formula:'xᵢⱼ ∈ ℝ⁸'},
    tensor:{label:'Tensor pixel',dims:16,kind:'tensor',desc:'Each address carries a 4×4 latent tensor. Internal axes can organize information before the cell communicates with neighbors.',formula:'xᵢⱼ ∈ ℝ⁴ˣ⁴'},
    neural:{label:'Neural-unit pixel',dims:8,kind:'neural',desc:'Each address carries an 8D state transformed by the same tiny nonlinear neural rule. The pixel behaves like a reusable neural unit, not a color.',formula:'xᵢⱼ′ = MLPθ(xᵢⱼ, nᵢⱼ)'},
    transformer:{label:'Micro-transformer pixel',dims:18,kind:'transformer',desc:'Each address contains three 6D latent tokens. Shared self-attention mixes those internal tokens, while a compressed neighbor message enters the cell.',formula:'Xᵢⱼ ∈ ℝ³ˣ⁶;  X′ = Attnθ(X, n)'},
    memory:{label:'Memory-object pixel',dims:16,kind:'memory',desc:'Half the state is fast activity and half is slower memory. The cell can preserve information after the original signal has moved on.',formula:'xᵢⱼ = [state₈, memory₈]'},
    subfield:{label:'Subfield pixel',dims:9,kind:'subfield',desc:'Each visible address contains its own 3×3 inner field. This is a one-level nested field-of-fields; it is not yet a recursively reused operator across levels.',formula:'xᵢⱼ ≡ Sᵢⱼ ∈ ℝ³ˣ³'}
  };
  const N=12;
  let mode='scalar', state=[], step=0, running=false, timer=null, selected=0;
  let canvas,ctx,modeTitle,modeDesc,modeFormula,modeDims,modeScalars,modeStep,inspector,runBtn;
  let weights={};
  const clamp=(x,a=-1,b=1)=>Math.max(a,Math.min(b,x));
  const sigmoid=x=>1/(1+Math.exp(-x));
  function seeded(seed){let s=seed>>>0;return()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296;};}
  function makeMatrix(rows,cols,rng,scale=.45){return Array.from({length:rows},()=>Array.from({length:cols},()=>((rng()*2)-1)*scale));}
  function matVec(m,v){return m.map(row=>row.reduce((a,w,i)=>a+w*(v[i]||0),0));}
  function softmax(a){const mx=Math.max(...a), ex=a.map(v=>Math.exp(v-mx)), s=ex.reduce((x,y)=>x+y,0)||1;return ex.map(v=>v/s);}
  function initWeights(){const r=seeded(20260815);weights.neural1=makeMatrix(12,16,r,.28);weights.neural2=makeMatrix(8,12,r,.25);weights.q=makeMatrix(6,6,r,.32);weights.k=makeMatrix(6,6,r,.32);weights.v=makeMatrix(6,6,r,.32);weights.o=makeMatrix(6,6,r,.28);}
  function cellDim(){return MODES[mode].dims;}
  function idx(x,y){return y*N+x;}
  function neighbors(i){const x=i%N,y=Math.floor(i/N),out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx>=0&&xx<N&&yy>=0&&yy<N)out.push(idx(xx,yy));}return out;}
  function averageNeighbor(i,d=cellDim()){const ns=neighbors(i),o=Array(d).fill(0);ns.forEach(j=>{for(let k=0;k<d;k++)o[k]+=state[j][k]||0;});for(let k=0;k<d;k++)o[k]/=Math.max(1,ns.length);return o;}
  function reset(keepAddress=false){stop();step=0;const r=seeded(4242+Object.keys(MODES).indexOf(mode)*97);state=Array.from({length:N*N},(_,i)=>Array.from({length:cellDim()},(_,d)=>{const x=i%N,y=Math.floor(i/N);const pulse=Math.exp(-((x-3)**2+(y-6)**2)/7);return clamp((r()-.5)*.12+(d===0?pulse:.05*Math.sin((i+1)*(d+1))));}));if(!keepAddress)selected=idx(3,6);render();}
  function inject(){const cx=selected%N,cy=Math.floor(selected/N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=state[idx(x,y)],p=Math.exp(-((x-cx)**2+(y-cy)**2)/3);q[0]=clamp((q[0]||0)+p);if(mode==='tensor'||mode==='subfield')for(let d=1;d<q.length;d++)q[d]=clamp(q[d]+p*Math.cos(d*.7)*.35);if(mode==='transformer')for(let d=0;d<6;d++)q[d]=clamp(q[d]+p*(d===0?1:.2));if(mode==='memory')q[8]=clamp((q[8]||0)+p*.6);}render();}
  function scalarStep(i){const n=averageNeighbor(i,1)[0],v=state[i][0];return [clamp(.72*v+.28*n+.045*Math.sin(step*.35+i*.17))];}
  function vectorStep(i){const n=averageNeighbor(i,8),v=state[i];return v.map((x,d)=>clamp(.76*x+.2*n[d]+.06*Math.tanh(n[(d+1)%8]-n[(d+3)%8])));}
  function tensorStep(i){const n=averageNeighbor(i,16),v=state[i],o=Array(16).fill(0);for(let r=0;r<4;r++)for(let c=0;c<4;c++){const k=r*4+c;const internal=((r>0?v[(r-1)*4+c]:0)+(r<3?v[(r+1)*4+c]:0)+(c>0?v[r*4+c-1]:0)+(c<3?v[r*4+c+1]:0))/4;o[k]=clamp(.68*v[k]+.16*internal+.16*n[k]);}return o;}
  function neuralStep(i){const n=averageNeighbor(i,8),inp=state[i].concat(n);const h=matVec(weights.neural1,inp).map(Math.tanh);const delta=matVec(weights.neural2,h).map(x=>Math.tanh(x)*.22);return state[i].map((v,d)=>clamp(.86*v+delta[d]));}
  function transformerStep(i){const flat=state[i],tokens=[flat.slice(0,6),flat.slice(6,12),flat.slice(12,18)],n=averageNeighbor(i,18);const qs=tokens.map(t=>matVec(weights.q,t)),ks=tokens.map(t=>matVec(weights.k,t)),vs=tokens.map(t=>matVec(weights.v,t));const out=tokens.map((t,a)=>{const scores=ks.map(k=>qs[a].reduce((s,q,d)=>s+q*k[d],0)/Math.sqrt(6));const att=softmax(scores);let mix=Array(6).fill(0);for(let b=0;b<3;b++)for(let d=0;d<6;d++)mix[d]+=att[b]*vs[b][d];mix=matVec(weights.o,mix);return t.map((v,d)=>clamp(.82*v+.18*Math.tanh(mix[d]+(a===0?.22*n[d]:0))));});return out.flat();}
  function memoryStep(i){const n=averageNeighbor(i,16),fast=state[i].slice(0,8),mem=state[i].slice(8,16),nf=[],nm=[];for(let d=0;d<8;d++){const candidate=Math.tanh(.55*fast[d]+.35*n[d]+.3*mem[d]);const gate=sigmoid(1.1*Math.abs(fast[d])-.25);nf[d]=clamp(.7*fast[d]+.3*candidate);nm[d]=clamp((1-.08*gate)*mem[d]+.08*gate*nf[d]);}return nf.concat(nm);}
  function subfieldStep(i){const n=averageNeighbor(i,9),v=state[i],coarse=n.reduce((a,b)=>a+b,0)/9,o=Array(9).fill(0);for(let r=0;r<3;r++)for(let c=0;c<3;c++){const k=r*3+c;let s=0,m=0;if(r){s+=v[(r-1)*3+c];m++;}if(r<2){s+=v[(r+1)*3+c];m++;}if(c){s+=v[r*3+c-1];m++;}if(c<2){s+=v[r*3+c+1];m++;}o[k]=clamp(.67*v[k]+.23*(s/Math.max(1,m))+.1*coarse);}return o;}
  function advance(){const prev=state;state=prev.map((_,i)=>{switch(mode){case'scalar':return scalarStep(i);case'vector':return vectorStep(i);case'tensor':return tensorStep(i);case'neural':return neuralStep(i);case'transformer':return transformerStep(i);case'memory':return memoryStep(i);case'subfield':return subfieldStep(i);default:return prev[i].slice();}});step++;render();}
  function start(){if(running)return;running=true;runBtn.textContent='Pause';timer=setInterval(advance,180);}
  function stop(){running=false;if(timer)clearInterval(timer);timer=null;if(runBtn)runBtn.textContent='Run';}
  function project(v){if(mode==='scalar')return[v[0],v[0]*.35,-v[0]];if(mode==='tensor'||mode==='subfield'){const a=v.slice(0,Math.ceil(v.length/3)).reduce((x,y)=>x+y,0)/(v.length/3),b=v.slice(Math.ceil(v.length/3),Math.ceil(2*v.length/3)).reduce((x,y)=>x+y,0)/(v.length/3),c=v.slice(Math.ceil(2*v.length/3)).reduce((x,y)=>x+y,0)/(v.length/3);return[a,b,c];}if(mode==='memory')return[v[0],v[8],(v[1]+v[9])*.5];return[v[0]||0,v[1]||0,v[2]||0];}
  function color(v){const p=project(v),c=p.map(x=>Math.round(40+190*sigmoid(2.4*x)));return`rgb(${c[0]},${c[1]},${c[2]})`;}
  function renderCanvas(){const css=canvas.getBoundingClientRect();const size=Math.max(240,Math.min(680,Math.floor(css.width||600)));canvas.width=size;canvas.height=size;const s=size/N;ctx.clearRect(0,0,size,size);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y);ctx.fillStyle=color(state[i]);ctx.fillRect(x*s,y*s,s+.4,s+.4);ctx.strokeStyle='rgba(4,20,15,.16)';ctx.strokeRect(x*s,y*s,s,s);}const sx=(selected%N)*s,sy=Math.floor(selected/N)*s;ctx.lineWidth=Math.max(2,size/220);ctx.strokeStyle='#fff';ctx.strokeRect(sx+1,sy+1,s-2,s-2);}
  function fmt(v){return Number(v).toFixed(3);}
  function inspectorHTML(v){if(mode==='tensor')return`<div class="mini-matrix">${v.map((x,i)=>`<span>${fmt(x)}</span>`).join('')}</div>`;if(mode==='transformer')return`<div class="token-stack">${[0,1,2].map(t=>`<div><strong>token ${t}</strong><code>[${v.slice(t*6,t*6+6).map(fmt).join(', ')}]</code></div>`).join('')}</div>`;if(mode==='memory')return`<div class="token-stack"><div><strong>fast state</strong><code>[${v.slice(0,8).map(fmt).join(', ')}]</code></div><div><strong>slow memory</strong><code>[${v.slice(8).map(fmt).join(', ')}]</code></div></div>`;if(mode==='subfield')return`<div class="mini-matrix sub3">${v.map(x=>`<span>${fmt(x)}</span>`).join('')}</div>`;return`<code class="state-code">[${v.map(fmt).join(', ')}]</code>`;}
  function updateText(){const m=MODES[mode],x=selected%N,y=Math.floor(selected/N);modeTitle.textContent=m.label;modeDesc.textContent=m.desc;modeFormula.textContent=m.formula;modeDims.textContent=String(m.dims);modeScalars.textContent=(N*N*m.dims).toLocaleString();modeStep.textContent=String(step);inspector.innerHTML=`<div class="kicker">Selected pixel (${x}, ${y})</div><h3>${m.label}</h3>${inspectorHTML(state[selected])}<p class="lab-explain">The visible square is only a projection. Its internal state contains <strong>${m.dims}</strong> scalar values in this demo.</p>`;}
  function render(){if(!canvas||!state.length)return;renderCanvas();updateText();}
  function setMode(next){if(!MODES[next])return;mode=next;document.querySelectorAll('[data-pixel-mode]').forEach(b=>b.classList.toggle('active',b.dataset.pixelMode===mode));reset(true);}
  function onCanvas(e){const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*N),y=Math.floor((e.clientY-r.top)/r.height*N);if(x>=0&&x<N&&y>=0&&y<N){selected=idx(x,y);render();}}
  document.addEventListener('DOMContentLoaded',()=>{
    canvas=document.getElementById('pixelUniverseCanvas');if(!canvas)return;ctx=canvas.getContext('2d');modeTitle=document.getElementById('pixelModeTitle');modeDesc=document.getElementById('pixelModeDesc');modeFormula=document.getElementById('pixelModeFormula');modeDims=document.getElementById('pixelModeDims');modeScalars=document.getElementById('pixelModeScalars');modeStep=document.getElementById('pixelUniverseStep');inspector=document.getElementById('pixelInspector');runBtn=document.getElementById('pixelUniverseRun');initWeights();document.querySelectorAll('[data-pixel-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.pixelMode)));document.getElementById('pixelUniverseStepBtn').addEventListener('click',advance);runBtn.addEventListener('click',()=>running?stop():start());document.getElementById('pixelUniverseReset').addEventListener('click',()=>reset());document.getElementById('pixelUniverseInject').addEventListener('click',inject);canvas.addEventListener('click',onCanvas);
    canvas.tabIndex=0;
    canvas.setAttribute('aria-label','Select a pixel with arrow keys or click');
    canvas.addEventListener('keydown', event=>{
      const direction={ArrowLeft:-1,ArrowRight:1,ArrowUp:-N,ArrowDown:N}[event.key];
      if(!direction)return;
      event.preventDefault();
      if(direction===1&&selected%N===N-1 || direction===-1&&selected%N===0)return;
      selected=clamp(selected+direction,0,N*N-1);
      render();
    });window.addEventListener('resize',renderCanvas);reset();
  });
})();
