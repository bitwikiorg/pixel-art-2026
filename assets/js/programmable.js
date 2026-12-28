// One incoming bit per cell. Read the previous tick before writing any cell.
(() => {
  'use strict';
  const ops = {
    relay: (bit, old) => bit,
    invert: bit => 1-bit,
    latch: (bit, old) => old | bit,
    parity: (bit, old) => old ^ bit
  };
  function step(previous, program, input, cut=0) {
    return [input,...program.map((op,i)=>ops[op](cut===i+1 ? 0 : previous[i],previous[i+1]))];
  }

  // Independent batch reference: transform entire columns instead of ticking cells.
  function reference(program, tape, cut=0) {
    const columns=[[0,...tape]];
    for(const op of program) {
      const before=columns[columns.length-1];
      let sum=0;
      const column=[0];
      for(let i=0;i<tape.length;i++) {
        const value=columns.length===cut ? 0 : before[i];
        sum+=value;
        switch(op) {
          case 'latch': column.push(Number(sum>0)); break;
          case 'parity': column.push(sum%2); break;
          case 'relay': column.push(value); break;
          case 'invert': column.push(Number(!value)); break;
          default: throw Error('Unknown program');
        }
      }
      columns.push(column);
    }
    return columns[0].map((_,i)=>columns.map(c=>c[i]));
  }

  function run(program, input, cut=0) {
    if(!Array.isArray(program) || program.length!==3 || !program.every(op=>Object.hasOwn(ops,op))
      || !/^[01]{1,32}$/.test(input) || ![0,1,2,3].includes(cut)) throw Error('Use three operators and 1–32 binary digits.');
    const tape=Array.from(input+'000',Number);
    const field=[[0,0,0,0]];
    for(const bit of tape) field.push(step(field[field.length-1],program,bit,cut));
    const control=reference(program,tape,cut);
    const errors=field.reduce((n,row,t)=>n+row.filter((bit,j)=>bit!==control[t][j]).length,0);
    return {version:1,program,input,cut,flush:3,field,control,errors};
  }
  if(typeof module!=='undefined') module.exports={step,reference,run};
  if(typeof document==='undefined') return;
  const root=document.querySelector('[data-programmable]');
  if(!root) return;
  const q=id=>root.querySelector('#'+id);
  const selectors=['cellOne','cellTwo','cellThree'].map(q);
  let record, tick=0;
  function render() {
    const row=record.field[tick];
    q('cellStrip').innerHTML=row.map((v,i)=>
      '<div class="signal-bit" data-value="'+v+'"><small>'+i+' · '+(i?record.program[i-1]:'input')+'</small><strong>'+v+'</strong></div>').join('');
    q('cellTrace').innerHTML=record.field.slice(0,tick+1).map((state,i)=>
      '<tr><th>'+i+'</th>'+state.map(bit=>'<td>'+bit+'</td>').join('')+'<td>'+record.control[i][3]+'</td></tr>').join('');
    const total=record.field.length-1;
    const errors=record.field.slice(0,tick+1).reduce((n,state,t)=>n+state.filter((bit,j)=>bit!==record.control[t][j]).length,0);
    q('cellStatus').textContent='Tick '+tick+' of '+total+' · '+errors+' mismatches in '+(4*(tick+1))+' state comparisons'+
      (tick>record.input.length?' · flushing with zeros':'');
    q('cellStep').disabled=q('cellRun').disabled=tick===total;
    q('cellSave').disabled=tick!==total;
  }
  function reset() {
    tick=0;
    try {
      record=run(selectors.map(s=>s.value),q('cellTape').value,Number(q('cellCut').value));
      render();
    } catch(error) {
      record=null;
      q('cellStrip').replaceChildren();
      q('cellTrace').replaceChildren();
      q('cellStatus').textContent=error.message;
      q('cellSave').disabled=q('cellStep').disabled=q('cellRun').disabled=true;
    }
  }
  for(const control of [...selectors,q('cellTape'),q('cellCut')]) control.addEventListener('input',reset);
  q('cellReset').onclick=reset;
  q('cellStep').onclick=()=>{tick++;render();};
  q('cellRun').onclick=()=>{tick=record.field.length-1;render();};
  q('cellSave').onclick=()=>{
    const link=document.createElement('a');
    link.download='pixel-program.json';
    link.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  reset();
})();
