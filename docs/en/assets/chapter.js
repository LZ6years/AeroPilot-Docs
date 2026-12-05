(() => {
  const key = 'aeropilot.docs.chapters.';
  const tree = document.getElementById('guide-tree');
  const desktop = document.getElementById('desktop-slot');
  const mobile = document.getElementById('menu-drawer');
  for (const group of tree.querySelectorAll('details')) {
    const id = key + group.dataset.group;
    group.open = localStorage.getItem(id) !== 'closed';
    group.addEventListener('toggle', () => localStorage.setItem(id, group.open ? 'open' : 'closed'));
  }
  function restoreScroll(element, name) {
    element.scrollTop = Number(sessionStorage.getItem(key + name)) || 0;
    element.addEventListener('scroll', () => {
      if (element.clientHeight) sessionStorage.setItem(key + name, String(element.scrollTop));
    });
  }
  restoreScroll(desktop, 'sidebar');
  restoreScroll(mobile, 'drawer');
  document.getElementById('menu-open').addEventListener('click', () => {
    mobile.scrollTop = Number(sessionStorage.getItem(key + 'drawer')) || 0;
  });
  const article = document.querySelector('article');
  const sections = [...article.querySelectorAll('h2[id], h3[id]')];
  const list = document.querySelector('.section-links');
  for (const h of sections) {
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(h.id);
    link.textContent = h.textContent; link.dataset.level = h.tagName;
    list.append(link);
  }
  const mobileToc = document.createElement('nav'); mobileToc.className='mobile-toc';
  mobileToc.append(document.querySelector('.toc small').cloneNode(true),list.cloneNode(true));
  article.querySelector('h1')?.after(mobileToc);
  let scheduled=false;
  const links=[...document.querySelectorAll('.section-links a')];
  function highlight() {
    scheduled=false;
    let active=sections[0];
    for (const h of sections) { if(h.getBoundingClientRect().top<=95) active=h; }
    for (const a of links) {
      if(active && a.hash==='#'+active.id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(highlight);}}, {passive:true});
  highlight();
  const language=document.querySelector('a.lang');
  function syncLanguage(){const u=new URL(language.href);u.hash=location.hash;language.href=u.href;}
  syncLanguage();addEventListener('hashchange',syncLanguage);
  if(location.hash && !document.getElementById(decodeURIComponent(location.hash.slice(1)))){
    const slug=location.pathname.match(/\/(?:en|zh)\/(?:([^/]+)\/)?$/)?.[1]||'index';
    fetch(new URL('legacy-anchors.json',document.currentScript.src)).then(r=>r.json()).then(m=>{
      const id=m[slug]?.[decodeURIComponent(location.hash.slice(1))];
      if(id && document.getElementById(id)) location.replace('#'+id);
    });
  }
})();
