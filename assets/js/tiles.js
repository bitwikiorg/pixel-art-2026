// Decorative chapter and experiment icons.
(() => {
  for (const tile of document.querySelectorAll('[data-preview]')) {
    const ctx = tile.getContext('2d');
    const palette = ['#172457','#3353dc','#88b5ff','#d7eeff','#ff9464','#ff582d'];
    for (let x=0; x<32; x++) for (let y=0; y<32; y++) {
      const u=x-15.5, v=y-15.5, r=Math.hypot(u,v), a=Math.atan2(v,u);
      const bit = ((x>>2) ^ (y>>2)) & 1;
      const cell = Math.floor(x/4)*7 + Math.floor(y/4);
      const n = Math.abs(Math.sin(cell*421.4));
      const c = {
        '01': n>.7 ? 1 : n>.3 ? 3 : 0,
        '01C': (Math.floor(x/4)+Math.floor(y/8)*2)%6,
        '02': (x%8===0 || y%8===0) ? 0 : n>.9 ? 5 : bit+2,
        '04': (x%8 + y%8 < 8) ? 3 : bit*3+1,
        '05': (y+Math.floor(Math.sin(x*44)*12)+12)%5,
        '06': Math.floor(Math.max(Math.abs(u),Math.abs(v))/3),
        '03': (r<12 && r>8) ? 4 : n>.95 ? 2 : 0,
        '08': ((x+y)>>2)%4,
        'A1': 2+2*Math.sin(r*.9+a*2),
        '07': r<4 ? 5 : 2+Math.cos(u*.6)+Math.cos(v*.6),
        '09': n>.8 ? 3 : r<10 ? 1 : 0,
        '10': y>8+(x>>3)*4 ? (x>>3)+1 : 0,
        '11': Math.abs(v-Math.sin(x*.36)*10)<2 ? 4 : Math.abs(v+Math.sin(x*.36)*10)<2 ? 2 : 0,
        '12': r<9+4*Math.cos(a*5) ? r<5 ? 5 : 3 : 0,
        '14': y>11 && y<20 && x%8<6 ? (x<16?4:2) : 0,
        '13': 2+2*Math.sin(.5*r+Math.sin(a*6))
      }[tile.dataset.preview];
      ctx.fillStyle=palette[Math.round(c)] || palette[1];
      ctx.fillRect(x,y,1,1);
    }
  }
})();

for (const c of document.querySelectorAll('[data-art]')) {
  const ctx=c.getContext('2d');
  const palette=['#172560','#2c4cc5','#476eff','#98c6ff','#cfeaff','#ffdea3','#ff8054'];
  for (let i=0;i<c.width;i++) for (let j=0;j<c.height;j++) {
    const x=i-56,y=j-15;
    const values={
      '06':Math.cos(.34*Math.hypot(x-26,y)) + Math.cos(.28*Math.hypot(x+29,y)),
      '04':Math.cos(.7*Math.floor(i/4)+Math.floor(j/4)) + Math.sin(.8*Math.floor(j/4)),
      '05':Math.sin(.27*x+Math.sin(y*.32)) + Math.cos(.3*y+x*.08)
    };
    ctx.fillStyle=palette[Math.round(3+1.5*values[c.dataset.art])];
    ctx.fillRect(i,j,1,1);
  }
}
