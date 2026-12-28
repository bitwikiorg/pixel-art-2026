// Keep all source links in the static document. Group them for filtering after load.
(() => {
  const article = document.querySelector('.bibliography .prose');
  const headings = Array.from(article.querySelectorAll(':scope > h2'));
  const sections = headings.slice(0,-1).map(heading => {
    const list = document.createElement('div');
    list.className='publications';
    let node=heading.nextElementSibling, entry;
    const entries=[];
    while(node && !node.matches('h2,nav')) {
      const next=node.nextElementSibling;
      if (!entry || node.matches('h3')) {
        entry=document.createElement('article');
        entries.push(entry);
        list.append(entry);
      }
      entry.append(node);
      node=next;
    }
    heading.after(list);
    return {heading,list,entries};
  });
  const toolbar=document.createElement('div');
  toolbar.className='search-tools';
  toolbar.innerHTML='<label>Find a source<input type="search" placeholder="Author, topic or title"></label><output role="status"></output>';
  headings[0].before(toolbar);
  const search=toolbar.querySelector('input');
  const filter=()=>{
    let n=0;
    const terms=search.value.toLowerCase().trim().split(/\s+/);
    for(const {heading,list,entries} of sections){
      for(const entry of entries) {
        const words=(heading.textContent+' '+entry.textContent).toLowerCase();
        entry.hidden=!terms.every(t=>words.includes(t));
        if(!entry.hidden) n++;
      }
      heading.hidden=list.hidden=entries.every(e=>e.hidden);
    }
    toolbar.querySelector('output').textContent=n+' entries';
  };
  search.addEventListener('input',filter);
  filter();
  const clear=()=>{search.value='';filter();};
  document.querySelector('.chapter-rail').addEventListener('click',clear);
  window.addEventListener('hashchange',clear);
})();
