(() => {
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const phase = $('#phase');
  if (phase) {
    const canvas = $('#wave'), ctx = canvas.getContext('2d');
    function draw() {
      const p = Number(phase.value) * Math.PI / 180;
      $('output').textContent = phase.value + '°';
      const colors = ['#101f32','#173e54','#007875','#49b9a7','#b2d8bd','#fff2ca','#ffba6d','#fa693b','#bd3228'];
      for (let y=0;y<66;y++) for (let x=0;x<120;x++) {
        const v = Math.cos(Math.hypot(x-34,y-36)*.37+p)+Math.cos(Math.hypot(x-86,y-29)*.37);
        ctx.fillStyle = colors[Math.round(4+2*v)];
        ctx.fillRect(x,y,1,1);
      }
    }
    phase.addEventListener('input', draw);
    draw();
  }
  all('[data-pattern]').forEach((c,i) => {
    const ctx = c.getContext('2d');
    ctx.fillStyle = ['#086861','#bf4623','#3a56a1','#754c91','#607625'][i%5];
    for(let x=0;x<9;x++) for(let y=0;y<9;y++) {
      if(Math.sin((x-4)**2*.32 + (y-4)**2*.2 + i*.85 + x*y*(i%3)*.13)>0) ctx.fillRect(x*4,y*4,4,4);
    }
  });
  function openTarget() {
    const target = document.querySelector('details:target');
    if (target) target.open = true;
  }
  window.addEventListener('hashchange',openTarget);
  openTarget();
  const search = $('[data-search]'), topic = $('[data-topic]');
  const headings = all('.prose h2');
  headings.forEach((h,i) => {
    if (!h.id) h.id = 'topic-'+i;
    const link = document.createElement('a');
    link.href = '#'+h.id;
    link.textContent = h.textContent;
    $('#contents').append(link);
    if (!search) return;
    const section = document.createElement('section');
    h.before(section);
    section.append(h);
    let target = section;
    while(section.nextElementSibling && section.nextElementSibling.tagName !== 'H2') {
      const el = section.nextElementSibling;
      if (el.tagName === 'H3' || target === section) {
        target = document.createElement('article');
        section.append(target);
      }
      target.append(el);
    }
  });
  if (!search) return;
  const status = document.createElement('p');
  status.setAttribute('role','status');
  (search.closest('.finder') || search).after(status);
  const groups = all('.collection,.library-map-row,.prose>section');
  function filter() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    groups.forEach((g,i) => {
      const title = g.querySelector('h2').textContent;
      const entries = g.querySelectorAll('.entry,.library-link-card,article');
      let matches = 0;
      entries.forEach(el => {
        const text = [title,el.textContent,el.dataset.keywords].join(' ').toLowerCase();
        el.hidden = (topic?.value && topic.value !== g.id) || !words.every(w => text.includes(w));
        if (!el.hidden) matches++;
      });
      g.hidden = !matches;
      const anchor = document.querySelector('#contents a[href="#'+g.id+'"],.glossary-tools a[href="#'+g.id+'"]');
      if (anchor) anchor.hidden = g.hidden;
      count += matches;
    });
    status.textContent = count ? '' : 'No matches. Try another term or clear the search.';
  }
  search.addEventListener('input',filter);
  topic?.addEventListener('change',filter);
  filter();
})();
