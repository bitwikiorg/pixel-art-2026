// Adapt the phase and discovery tools from 9232c59 to the existing page structure.
(() => {
  'use strict';
  const phase = document.getElementById('phase');
  if (phase) {
    const wave = document.getElementById('wave');
    const ctx = wave.getContext('2d');
    const colors = wave.closest('.phase-demo') ?
      ['#080e31','#18216c','#253cb3','#3c65ee','#80bcff','#c2eeff','#fff4cd','#ffa468','#ff593e'] :
      ['#101f32','#173e54','#007875','#49b9a7','#b2d8bd','#fff2ca','#ffba6d','#fa693b','#bd3228'];
    const draw = () => {
      const p = phase.valueAsNumber * Math.PI / 180;
      document.getElementById('phaseReadout').textContent = phase.value + '°';
      for (let y = 0; y < wave.height; y++) {
        for (let x = 0; x < wave.width; x++) {
          const v = Math.cos(Math.hypot(x-34,y-36)*.37+p) + Math.cos(Math.hypot(x-86,y-29)*.37);
          ctx.fillStyle = colors[Math.round(4+2*v)];
          ctx.fillRect(x,y,1,1);
        }
      }
    };
    phase.addEventListener('input', draw);
    draw();
  }

  const search = document.querySelector('[data-search]');
  if (!search) return;
  const topic = document.querySelector('[data-topic]');
  const purpose = document.querySelector('[data-purpose-filter]');
  const groups = Array.from(document.querySelectorAll('.atlas-group, .glossary-family'));
  const index = groups.map(group => {
    const title = group.querySelector('h2').textContent;
    const entries = Array.from(group.querySelectorAll('.atlas-row, .glossary-card'), el => ({
      el, text: [title, el.id, el.innerText, el.dataset.keywords].join(' ').toLowerCase()
    }));
    const anchor = document.querySelector('a[href="#' + group.id + '"]');
    return {group, entries, anchor};
  });
  function filter() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const {group, entries, anchor} of index) {
      let visible = 0;
      for (const {el, text} of entries) {
        const match = (!purpose?.value || purpose.value === el.dataset.purpose) && (!topic?.value || topic.value === group.id) && words.every(w => text.includes(w));
        el.style.display = match ? '' : 'none';
        if (match) visible++;
      }
      group.style.display = visible ? '' : 'none';
      if (anchor) anchor.style.display = visible ? '' : 'none';
      count += visible;
    }
    document.querySelector('[data-result-count]').textContent = count ? String(count) + ' shown' : 'No matches';
  }
  function revealTarget() {
    const target = document.getElementById(location.hash.slice(1));
    if (target && !target.getClientRects().length) {
      search.value = '';
      if (topic) topic.value = '';
      if (purpose) purpose.value = '';
      filter();
      target.scrollIntoView();
    }
  }
  search.addEventListener('input', filter);
  purpose?.addEventListener('change',filter);
  topic?.addEventListener('change', filter);
  window.addEventListener('hashchange', revealTarget);
  filter();
  revealTarget();
})();

// Topic filters progressively enhance ordinary links. Tiles are icons, never result data.
(() => {
  const topics = document.querySelector('.front .topics');
  if (!topics) return;
  topics.hidden = false;
  for (const button of topics.children) {
    button.addEventListener('click', () => {
      const group = button.dataset.group;
      for (const b of topics.children) b.setAttribute('aria-pressed', String(b === button));
      for (const entry of document.querySelectorAll('[data-subject]')) {
        entry.hidden = !!group && group !== entry.dataset.subject;
      }
    });
  }
})();
