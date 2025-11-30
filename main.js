
(function(){
    'use strict';
    function ensureModal(){
      if(document.getElementById('detail-modal')) return;
      const modal = document.createElement('div');
      modal.id = 'detail-modal';
      modal.innerHTML = `
        <div class="modal-overlay" tabindex="-1">
          <div class="modal-content" role="dialog" aria-modal="true">
            <button class="modal-close" aria-label="Close">✕</button>
            <div class="modal-body"></div>
          </div>
        </div>`;
      document.body.appendChild(modal);

      modal.querySelector('.modal-overlay').addEventListener('click', function(e){ if(e.target === this) hideModal(); });
      modal.querySelector('.modal-close').addEventListener('click', hideModal);
      document.addEventListener('keydown', function(e){ if(e.key === 'Escape') hideModal(); });
    }

    const prefersReduced = (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function showModal(html){
      ensureModal();
      const modal = document.getElementById('detail-modal');
      const body = modal.querySelector('.modal-body');
      body.innerHTML = html;
      try{
        const typeEl = body.querySelector('.pokemon-type');
        if(typeEl && /\bbug\b/i.test(typeEl.textContent || '')){
          const desc = body.querySelector('.pokemon-description');
          if(desc) desc.textContent = 'Error';
        }
      }catch(e){}

      const anchors = Array.from(body.querySelectorAll('a'));
      anchors.forEach(a => {
        const txt = (a.textContent || '').trim().toLowerCase();
        const href = a.getAttribute('href') || '';
        if(txt === 'back' || /index\.html?$/.test(href) || a.classList.contains('back-btn')){
          const btn = document.createElement('button');
          btn.className = 'modal-back';
          btn.textContent = 'Back';
          btn.addEventListener('click', hideModal);
          a.parentNode.replaceChild(btn, a);
        }
      });

      const existingBacks = Array.from(body.querySelectorAll('.modal-back'));
      existingBacks.forEach((b, idx) => { if(idx>0) b.remove(); });
      let topBack = body.querySelector('.modal-back');
      if(!topBack){
        topBack = document.createElement('button');
        topBack.className = 'modal-back';
        topBack.textContent = 'Back';
        topBack.addEventListener('click', hideModal);
      }
      if(body.firstChild) body.insertBefore(topBack, body.firstChild);
      modal.style.display = 'block';
      setTimeout(()=> modal.classList.add('open'),10);
      initCarousel(body);
      try{
        if(!prefersReduced){
          const prev = body.querySelectorAll('.modal-child');
          prev.forEach(n => { n.classList.remove('show'); n.classList.remove('modal-child'); n.style.animationDelay = ''; });
          const selectors = ['.pokemon-image', 'h1','h2','h3','p','.pokemon-info > *', '.detail-card > *'];
          const elems = Array.from(body.querySelectorAll(selectors.join(','))).filter(Boolean);
          elems.forEach((el, idx) => {
            el.classList.add('modal-child');
            el.style.animationDelay = (idx * 80) + 'ms';
            requestAnimationFrame(()=> { setTimeout(()=> el.classList.add('show'), 20 + idx * 80); });
          });
        } else {
          const elems = Array.from(body.querySelectorAll('img,h1,h2,h3,p,.pokemon-info > *,.detail-card > *'));
          elems.forEach(el => { el.classList.remove('modal-child'); el.classList.add('show'); el.style.animationDelay = ''; });
        }
      }catch(e){}
    }

    function hideModal(){
      const modal = document.getElementById('detail-modal');
      if(!modal) return;
      modal.classList.remove('open');
      setTimeout(()=> modal.style.display = 'none', 200);
    }

    function attachLinks(root=document){
      const links = root.querySelectorAll('.view-details-btn');
      links.forEach(a => {
        if(a.dataset.modalAttached) return;
        a.dataset.modalAttached = '1';
        a.addEventListener('click', function(e){
          const href = a.getAttribute('href');
          if(!href) return;
          e.preventDefault();
          fetch(href).then(r => r.text()).then(text => {
            try{
              const parser = new DOMParser();
              const doc = parser.parseFromString(text, 'text/html');
              const detail = doc.querySelector('.detail-card') || doc.querySelector('main') || doc.body;
              if(detail) showModal(detail.innerHTML);
              else showModal(text);
            }catch(err){ showModal('<p>Unable to load details.</p>'); }
          }).catch(()=> showModal('<p>Unable to load details (fetch failed).</p>'));
        });
      });
    }

    function createMenu(){
      if(document.getElementById('site-topbar')) return;
      const topbar = document.createElement('div');
      topbar.id = 'site-topbar';
      topbar.innerHTML = `
        <div class="brand">✨ <strong>PokéGallery</strong></div>
        <div class="menu-items">
          <a class="menu-link" href="#" data-href="about.html">🧑‍💻 About Us</a>
          <a class="menu-link" href="#" data-href="why.html">❓ Why</a>
          <a class="menu-link" href="index.html">📚 All Pokémon</a>
          <a class="menu-link" href="#" data-href="compare.html">⚖️ Compare</a>
          <a class="menu-link" href="#" data-href="question.html">💬 Question</a>
        </div>
        <button id="menu-toggle" class="menu-toggle" aria-label="Open menu">☰</button>
      `;
      document.body.appendChild(topbar);

      const overlay = document.createElement('div');
      overlay.id = 'site-menu-overlay';
      overlay.innerHTML = `<div class="overlay-inner"></div>`;
      document.body.appendChild(overlay);
      try{
        const overlayInner = overlay.querySelector('.overlay-inner');
        const menuHtml = topbar.querySelector('.menu-items').innerHTML;
        overlayInner.innerHTML = menuHtml;
        overlayInner.querySelectorAll('.menu-link').forEach(a => {
          a.addEventListener('click', function(e){
            const href = a.getAttribute('data-href') || a.getAttribute('href');
            if(!href) return;
            if(href === 'index.html' || href === '/index.html') return;
            e.preventDefault();
            document.body.classList.remove('menu-open');
            const toggleBtn = document.getElementById('menu-toggle');
            if(toggleBtn) toggleBtn.setAttribute('aria-expanded','false');
            if(href === 'compare.html'){ showCompareFromPage(); return; }
            fetch(href).then(r => r.text()).then(text => {
              try{
                const parser = new DOMParser();
                const doc = parser.parseFromString(text, 'text/html');
                const detail = doc.querySelector('.detail-card') || doc.querySelector('main') || doc.body;
                if(detail) showModal(detail.innerHTML);
                else showModal(text);
              }catch(err){ showModal('<p>Unable to load content.</p>'); }
            }).catch(()=> showModal('<p>Unable to load content (fetch failed).</p>'));
          });
        });
      }catch(e){}

      const toggle = topbar.querySelector('#menu-toggle');
      toggle.addEventListener('click', function(){ document.body.classList.toggle('menu-open'); });
      overlay.addEventListener('click', function(){ document.body.classList.remove('menu-open'); });
    }

    function showCompareFromPage(){
      ensureModal();
      const modal = document.getElementById('detail-modal');
      const body = modal.querySelector('.modal-body');
      const cards = Array.from(document.querySelectorAll('.pokemon-card'));
      const items = cards.map(c => {
        const name = (c.querySelector('.pokemon-name')||{textContent:''}).textContent.trim();
        const link = c.querySelector('.view-details-btn');
        const href = link ? link.getAttribute('href') : '';
        return { name, href };
      }).filter(it=>it.name && it.href);

      const html = `
        <div class="detail-card">
          <h1>Compare ⚖️</h1>
          <p class="pokemon-description">Compare two Pokémon from the current list.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;align-items:center">
            <label style="flex:1">Left: <select id="cmpLeft"></select></label>
            <label style="flex:1">Right: <select id="cmpRight"></select></label>
            <button id="cmpRun" style="flex:0">Compare</button>
          </div>
          <div id="cmpResult" style="display:flex;gap:12px;margin-top:12px;flex-wrap:wrap"></div>
        </div>`;

      showModal(html);
      setTimeout(()=>{
        const left = modal.querySelector('#cmpLeft');
        const right = modal.querySelector('#cmpRight');
        const run = modal.querySelector('#cmpRun');
        const result = modal.querySelector('#cmpResult');
        items.forEach(it=>{
          const o1 = document.createElement('option'); o1.value = it.href; o1.text = it.name; left.appendChild(o1);
          const o2 = document.createElement('option'); o2.value = it.href; o2.text = it.name; right.appendChild(o2);
        });
        run.addEventListener('click', async ()=>{
          const l = left.value; const r = right.value; if(!l||!r){ alert('Choose two Pokémon'); return; }
          result.innerHTML = '<p>Loading...</p>';
          try{
            const [Ltxt,Rtxt] = await Promise.all([fetch(l).then(x=>x.text()), fetch(r).then(x=>x.text())]);
            const p = new DOMParser();
            const Ldoc = p.parseFromString(Ltxt,'text/html');
            const Rdoc = p.parseFromString(Rtxt,'text/html');
            const Lnode = Ldoc.querySelector('.detail-card') || Ldoc.querySelector('main') || Ldoc.body;
            const Rnode = Rdoc.querySelector('.detail-card') || Rdoc.querySelector('main') || Rdoc.body;
            result.innerHTML = '';
            const leftPanel = document.createElement('div'); leftPanel.className='compare-card'; leftPanel.style.flex='1 1 320px'; leftPanel.innerHTML = Lnode ? Lnode.innerHTML : '<p>Unable to load left</p>';
            const rightPanel = document.createElement('div'); rightPanel.className='compare-card'; rightPanel.style.flex='1 1 320px'; rightPanel.innerHTML = Rnode ? Rnode.innerHTML : '<p>Unable to load right</p>';
            result.appendChild(leftPanel); result.appendChild(rightPanel);
          }catch(err){ result.innerHTML = '<p>Compare failed.</p>'; }
        });
      },40);
    }

    function initCarousel(container){
      const imgs = container.querySelectorAll('img');
      if(imgs.length < 2) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'tiny-carousel';
      imgs.forEach(img => wrapper.appendChild(img));
      const controls = document.createElement('div');
      controls.className = 'tiny-controls';
      controls.innerHTML = '<button class="prev">◀</button><button class="next">▶</button>';
      container.prepend(controls);
      container.prepend(wrapper);
      let i = 0;
      function show(iNow){
        const imgs = wrapper.querySelectorAll('img');
        imgs.forEach((im, idx)=> im.style.display = idx===iNow ? 'block' : 'none');
      }
      controls.querySelector('.prev').addEventListener('click', ()=>{ i = (i-1+imgs.length)%imgs.length; show(i); });
      controls.querySelector('.next').addEventListener('click', ()=>{ i = (i+1)%imgs.length; show(i); });
      show(0);
    }

    function injectBackgroundAccents(){
      if(document.querySelector('.bg-accent--1')) return;
      const a1 = document.createElement('div'); a1.className = 'bg-accent bg-accent--1'; a1.setAttribute('aria-hidden','true');
      const a2 = document.createElement('div'); a2.className = 'bg-accent bg-accent--2'; a2.setAttribute('aria-hidden','true');
      document.body.appendChild(a1);
      document.body.appendChild(a2);
    }

    document.addEventListener('DOMContentLoaded', function(){
      ensureModal();
      attachLinks(document);
      try{ injectBackgroundAccents(); }catch(e){}
      createMenu();
      try{
        const cards = Array.from(document.querySelectorAll('.pokemon-card'));
        if(!prefersReduced){
          cards.forEach((c, i) => { c.style.animationDelay = (i * 80) + 'ms'; c.classList.add('card-pop'); });
        } else {
          cards.forEach(c => { c.classList.remove('card-pop'); c.style.animationDelay = ''; });
        }
      }catch(e){}
      try{
        const toggle = document.getElementById('menu-toggle');
        const overlay = document.getElementById('site-menu-overlay');
        const mainAreas = Array.from(document.querySelectorAll('main, header, footer, .pokemon-list-container'));
        function setMainHidden(h){ mainAreas.forEach(n=>{ if(n) { if(h) n.setAttribute('aria-hidden','true'); else n.removeAttribute('aria-hidden'); } }); }
        if(toggle){
          toggle.setAttribute('aria-expanded', 'false');
          toggle.addEventListener('click', function(){
            const open = document.body.classList.toggle('menu-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            setMainHidden(open);
            if(open){ const first = document.querySelector('#site-menu-overlay .menu-link'); if(first) first.focus(); }
          });
        }
        if(overlay){ overlay.addEventListener('click', ()=>{ document.body.classList.remove('menu-open'); if(toggle) toggle.setAttribute('aria-expanded','false'); setMainHidden(false); }); }
        document.addEventListener('keydown', function(ev){ if(ev.key === 'Escape' && document.body.classList.contains('menu-open')){ document.body.classList.remove('menu-open'); if(toggle) toggle.setAttribute('aria-expanded','false'); setMainHidden(false); } });
      }catch(e){}
      document.addEventListener('click', function(e){
        const a = e.target.closest && e.target.closest('.menu-link');
        if(!a) return;
        const href = a.getAttribute('data-href') || a.getAttribute('href');
        if(!href) return;
        if(href === 'index.html' || href === '/index.html') return;
        e.preventDefault();
        document.body.classList.remove('menu-open');
        const toggleBtn = document.getElementById('menu-toggle'); if(toggleBtn) toggleBtn.setAttribute('aria-expanded','false');
        if(href === 'compare.html'){ showCompareFromPage(); return; }
        fetch(href).then(r => r.text()).then(text => {
          try{
            const parser = new DOMParser();
            const doc = parser.parseFromString(text, 'text/html');
            const detail = doc.querySelector('.detail-card') || doc.querySelector('main') || doc.body;
            if(detail) showModal(detail.innerHTML);
            else showModal(text);
          }catch(err){ showModal('<p>Unable to load content.</p>'); }
        }).catch(()=> showModal('<p>Unable to load content (fetch failed).</p>'));
      });
    });
  })();
