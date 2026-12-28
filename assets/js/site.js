(() => {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

    const header = document.querySelector('[data-site-header]');
    const navToggle = document.querySelector('[data-nav-toggle]');
    if (header && navToggle) {
      const setOpen = open => {
        header.classList.toggle('nav-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
        const label = navToggle.querySelector('span');
        if (label) label.textContent = open ? 'CLOSE' : 'MENU';
      };
      navToggle.addEventListener('click', () => setOpen(!header.classList.contains('nav-open')));
      header.querySelectorAll('a.brand').forEach(link => link.addEventListener('click', () => setOpen(false)));
      document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });
      window.addEventListener('resize', () => { if (window.innerWidth >= 840) setOpen(false); });
    }

    const search = document.querySelector('[data-library-search]');
    const topic = document.querySelector('[data-library-topic]');
    if (search && topic) {
      function filter() {
        const words = search.value.trim().toLowerCase().split(/\s+/);
        let count = 0;
        document.querySelectorAll('[data-research-tags]').forEach(card => {
          const show = (!topic.value || card.dataset.researchTags.split(' ').includes(topic.value))
            && words.every(word => card.textContent.toLowerCase().includes(word));
          card.style.display = show ? '' : 'none';
          if (show) count++;
        });
        document.querySelectorAll('.library-map-row').forEach(row => {
          const cards = [...row.querySelectorAll('[data-research-tags]')];
          if (cards.length) row.style.display = cards.some(c => c.style.display !== 'none') ? '' : 'none';
        });
        document.querySelector('[data-library-count]').textContent = count === 1 ? '1 chapter' : count + ' chapters';
        document.querySelector('.feature-link').hidden = !!(search.value.trim() || topic.value);
      }
      search.addEventListener('input', filter);
      topic.addEventListener('change', filter);
      filter();
    }
    const contents = document.querySelector('[data-chapter-index]');
    if (contents) {
      for (const heading of document.querySelectorAll('.prose h2[id]')) {
        const link = document.createElement('a');
        link.href = '#' + heading.id;
        link.textContent = heading.textContent;
        const item = document.createElement('li');
        item.append(link);
        contents.querySelector('ol').append(item);
        contents.hidden = false;
      }
    }
    if (contents) {
      const wide = window.matchMedia('(min-width: 1000px)');
      const expand = () => { contents.open = wide.matches; };
      expand();
      wide.addEventListener('change',expand);
      const headings = [...document.querySelectorAll('.prose h2[id]')];
      const links = [...contents.querySelectorAll('a')];
      function follow() {
        let current=0;
        headings.forEach((h,i)=>{if(!h.hidden && h.getBoundingClientRect().top<165) current=i;});
        links.forEach((link,i)=>{
          if (i===current) link.setAttribute('aria-current','location');
          else link.removeAttribute('aria-current');
        });
      }
      window.addEventListener('scroll',follow,{passive:true});
      contents.addEventListener('click',e=>{
        if(!wide.matches && e.target.closest('a')) contents.open=false;
      });
      follow();
    }
    function openSection() {
      const target = document.getElementById(location.hash.slice(1));
      if (!target) return;
      const closed = target.closest('details:not([open])');
      if (closed) {
        closed.open = true;
        target.scrollIntoView();
      }
    }
    window.addEventListener('hashchange', openSection);
    openSection();
    const aliases = new Map([
      ['experiment/#pixelUniverseLab','experiment/interpretation/#apparatus'],
      ['experiment/#neuralFieldLab','experiment/learned-local-field/#apparatus'],
      ['experiment/#originalFieldLab','experiment/dynamics/#apparatus'],
      ['experiment/#experimentMap','research/02-experiment-protocol/'],
      ['carrier/#text-pixelizer','carrier/#carrierText'],
      ['carrier/#corruption-channel','experiment/reliability/#apparatus'],
      ['carrier/#associative-memory','experiment/memory/#apparatus'],
      ['carrier/#motif-codec','experiment/motif-codec/#apparatus'],
      ['carrier/#hypervector-field','experiment/hypervector/#apparatus'],
      ['carrier/#pixel-sound','carrier/#carrierSound'],
      ['#thesis','research/00-research-thesis/'],
      ['learn/#cell','glossary/#cell-state'],
      ['learn/#hierarchy','glossary/#subfield'],
      ['learn/#local-rule','glossary/#ca'],
      ['learn/#training','research/06-learning-and-training/']
    ]);
    function resolveBookmark() {
      const home = document.querySelector('a.brand');
      if (!home) return;
      const base = new URL(home.href);
      if (!location.pathname.startsWith(base.pathname)) return;
      const target = aliases.get(location.pathname.slice(base.pathname.length) + location.hash);
      if (target) location.replace(new URL(target,base));
    }
    window.addEventListener('hashchange', resolveBookmark);
    resolveBookmark();
  });
})();
