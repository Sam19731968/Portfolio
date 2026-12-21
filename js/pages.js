/* =========================================================
   PAGES — About, Contact, Work
   ========================================================= */
(() => {
  const { $, $$, gsap, on, page, pad } = PV;
  const D = PV_DATA;

  /* ================= ABOUT ================= */
  if (page === 'about') {
    // Listes de mots (Clients / Agences)
    $$('.words-list__list[data-words]').forEach((ul) => {
      ul.innerHTML = ul.dataset.words.split('|').map((w) => `<li class="words-list__item"><span class="words-list__name">${w}</span></li>`).join('');
    });
    // Sortie : le contenu s'efface avant le calque blanc
    PV.onLeave(() => { gsap.to(['.page__content__inner', '#footer'], { opacity: 0, duration: 0.65, ease: 'power4.out' }); return null; });
  }

  /* ================= CONTACT ================= */
  if (page === 'contact') {
    on('enter', () => {
      if (!PV.mq.mobile.matches) gsap.to('.contact__modules', { gap: 'var(--gutter-double)', duration: 2, ease: 'expo.inOut', delay: 0.5 });
      gsap.to('.contact__module', { opacity: 1, duration: 0.5, ease: 'expo.out', delay: 1 });
      gsap.to('.contact__module [data-transition-el]', { y: 0, delay: 1, ease: 'power4.out', stagger: 0.1, force3D: true, duration: 1.5 });
      gsap.to('.contact__media', { clipPath: 'inset(0%)', delay: 1, ease: 'power4.out', stagger: 0.1, duration: 1.5 });
    });
    PV.onLeave(() => { gsap.to('[data-transition-target-inner]', { opacity: 0, duration: 0.65, ease: 'power4.out' }); return null; });
  }

  /* ================= WORK = PAGE PROJET ================= */
  if (page === 'work') {
    const slug = new URLSearchParams(location.search).get('p') || D.projects[0].slug;
    const p = D.projects.find((x) => x.slug === slug) || D.projects[0];
    const L = D.landings[p.slug.replace(/-\d+$/, '')] || {};   // nu3-2 → nu3
    const IMG = (f) => f.startsWith('@') ? f.slice(1) : /^(https?:|img\/)/.test(f) ? f : 'https://www.paolovendramini.com/cms/uploads/' + f + '?format=webp';
    const idx = D.projects.indexOf(p);
    const brand = L.brand || p.title.split(' — ')[0];
    const date = L.year && /^\d{4}$/.test(L.year) ? L.year : (p.counter || '');
    // 8 emplacements d'images (rectangles gris) : landings[slug].slots = ['@img/xxx.jpg', ...]
    const slots = L.slots || [];
    const slot = (i, cls = '') => `<figure class="pj-slot ${cls}" data-up>${slots[i] ? `<img src="${IMG(slots[i])}" alt="" loading="lazy">` : ''}</figure>`;
    document.title = `${p.title} — Paolo Vendramini`;

    // Couleur du surlignage : celle du projet, assombrie si elle est trop claire pour le fond gris
    const hex = (p.color || '#c83922').replace('#', ''); const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    const hl = lum > 0.6 ? `rgb(${rgb.map((c) => Math.round(c * 0.55)).join(',')})` : p.color;
    document.body.style.setProperty('--accent', p.color);
    document.body.style.setProperty('--hl', hl);
    document.body.style.setProperty('--wait', p.color); // texte en attente = couleur du pinceau

    // Mise en page libre (data.js → landings[slug].rows), mesures prises sur la maquette :
    //  { cols: [largeurs], h: hauteur, imgs: [...] }  rangée d'images
    //  { stack: true, cols: [gauche, droite], rows: [haut, bas], h, imgs: [haut, bas, droite] }  deux empilées + une haute
    //  'text'  le texte centré
    const media = (f) => /\.(mp4|webm|mov)$/i.test(f) ? `<video src="${IMG(f)}" poster="${IMG(f).replace(/\.\w+$/, "-poster.jpg")}" autoplay muted loop playsinline preload="metadata"></video>` : `<img src="${IMG(f)}" alt="" loading="lazy">`;
    const W = L.rowsWidth || 299, img1 = (f) => `<figure class="pj-slot" data-up>${f ? media(f) : ''}</figure>`;
    const rowsHTML = (rows) => rows.map((r) => r === 'text' ? `<p class="pj-text pj-center" data-hl>${L.about || ''}</p>`
      : r.stack ? `<div class="pj-grid pj-row pj-stack" style="grid-template-columns:${r.cols.map((c) => c + 'fr').join(' ')};grid-template-rows:${r.rows.map((c) => c + 'fr').join(' ')};aspect-ratio:${W}/${r.h}">${r.imgs.map(img1).join('')}</div>`
      : `<div class="pj-grid pj-row" style="grid-template-columns:${r.cols.map((c) => c + 'fr').join(' ')};aspect-ratio:${W}/${r.h}">${r.imgs.map(img1).join('')}</div>`).join('');
    $('.page.work').innerHTML = `<div class="pj">
      <section class="pj-hero" data-cursor-action="scroll">
        <div class="pj-hero__media" data-transition-target><img src="${p.cover}" alt=""></div>
        <span class="pj-hero__corner pj-hero__num">${pad(idx + 1)}</span>
        <span class="pj-hero__corner pj-hero__name">${p.title}</span>
        <span class="pj-hero__corner pj-hero__cats">${p.categories.join(', ')}</span>
      </section>
      <section class="pj-body">
        <canvas class="pj-paint"></canvas>
        <div class="pj-intro">
          <p class="pj-text" data-hl>${L.intro || ''}</p>
          <dl class="pj-meta" data-up>
            <div><dt>Brand</dt><dd>${brand}</dd></div>
            <div><dt>Name</dt><dd>${L.name || L.kicker || p.title}</dd></div>
            <div><dt>Date</dt><dd>${date}</dd></div>
            <div><dt>Catégories</dt><dd>${p.categories.join(', ')}</dd></div>
          </dl>
        </div>
        ${L.rows ? rowsHTML(L.rows) : L.layout === 'b' ? `
        <div class="pj-grid pj-b-a">${slot(0)}${slot(1)}</div>
        <div class="pj-grid pj-b-b">${slot(2)}${slot(3)}</div>
        <p class="pj-text pj-center" data-hl>${L.about || ''}</p>
        <div class="pj-grid pj-b-c">${slot(4, 'c1')}${slot(5, 'c2')}${slot(6, 'c3')}</div>
        ${slot(7, 'pj-b-d')}` : `
        <div class="pj-grid pj-grid--2">${slot(0)}${slot(1)}</div>
        <div class="pj-grid pj-grid--3">${slot(2)}${slot(3)}${slot(4)}</div>
        <p class="pj-text pj-center" data-hl>${L.about || ''}</p>
        <div class="pj-grid pj-grid--wide">${slot(5)}${slot(6)}</div>
        ${slot(7, 'pj-banner')}`}
      </section>
    </div>`;

    /* ---- Texte surligné : les lettres passent du gris au noir, précédées d'une tête de couleur ---- */
    const HEAD = 26, SPEED = 75, HOLD = 1600, RESET = 700; // lettres de tête, lettres/s, pauses (ms)
    $$('.pj [data-hl]').forEach((el) => {
      el.innerHTML = el.textContent.trim().split(/(\s+)/).map((w) => /^\s+$/.test(w) ? ' ' : `<span class="w">${[...w].map((ch) => `<span class="c">${ch}</span>`).join('')}</span>`).join('');
      const cs = $$('.c', el), N = cs.length, state = new Array(N).fill(0); // 0 gris · 1 tête · 2 noir
      let pos = 0, phase = 'run', wait = 0, visible = false, t0 = 0;
      const set = (i, v) => { if (state[i] === v) return; state[i] = v; cs[i].classList.toggle('is-on', v === 2); cs[i].classList.toggle('is-head', v === 1); };
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 }).observe(el);
      gsap.ticker.add((time, dt) => {
        if (!visible) return;
        if (phase === 'run') {
          pos += SPEED * dt / 1000;
          for (let i = 0; i < N; i++) set(i, i < pos - HEAD ? 2 : i < pos ? 1 : 0);
          if (pos - HEAD >= N) { phase = 'hold'; wait = HOLD; }
        } else if ((wait -= dt) <= 0) {
          if (phase === 'hold') { cs.forEach((_, i) => set(i, 0)); phase = 'reset'; wait = RESET; }
          else { phase = 'run'; pos = 0; }
        }
      });
    });

    /* ---- Pinceau : la souris peint le fond gris clair avec la couleur du projet ---- */
    const body = $('.pj-body'), paint = $('.pj-paint'), ctx = paint.getContext('2d');
    let last = null, normal = null, bristles = [];
    const fit = () => { const w = body.offsetWidth, h = body.offsetHeight; if (paint.width !== w || paint.height !== h) { paint.width = w; paint.height = h; last = null; } };
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    const loadBrush = () => { bristles = Array.from({ length: 150 }, () => { const o = gauss(); return { off: o * 0.5, w: (2.2 + Math.random() * 4) * (1.3 - Math.abs(o) * 0.7), ink: 1, dry: 0.00005 + Math.random() * 0.0002 + o * o * 0.0016, seed: Math.random() * 100, freq: 0.008 + Math.random() * 0.025, dist: 0 }; }); };
    const BRUSH_W = 140;
    const step = (x0, y0, n0, x1, y1, n1, d) => {
      for (const b of bristles) {
        b.dist += d; b.ink = Math.max(0.1, b.ink - d * b.dry);
        const dry = 0.5 + 0.5 * Math.sin(b.dist * b.freq + b.seed) * Math.sin(b.dist * b.freq * 0.37 + b.seed * 2);
        if (dry > b.ink * 1.05 || Math.random() < (1 - b.ink) * 0.08) continue;
        ctx.globalAlpha = Math.min(1, 0.7 + b.ink * 0.35); ctx.lineWidth = b.w;
        ctx.beginPath(); ctx.moveTo(x0 + n0.x * b.off * BRUSH_W, y0 + n0.y * b.off * BRUSH_W); ctx.lineTo(x1 + n1.x * b.off * BRUSH_W, y1 + n1.y * b.off * BRUSH_W); ctx.stroke();
      }
    };
    const stroke = (x0, y0, x1, y1) => {
      const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy); if (d < 0.5) return;
      let n = { x: -dy / d, y: dx / d }; if (normal && n.x * normal.x + n.y * normal.y < 0) n = { x: -n.x, y: -n.y };
      const ns = normal || n, ne = { x: ns.x + (n.x - ns.x) * 0.35, y: ns.y + (n.y - ns.y) * 0.35 }, l = Math.hypot(ne.x, ne.y); ne.x /= l; ne.y /= l;
      ctx.strokeStyle = p.color; ctx.lineCap = 'round';
      const k = Math.max(1, Math.ceil(d / 4)); let px = x0, py = y0, pn = ns;
      for (let i = 1; i <= k; i++) { const t = i / k, cx = x0 + dx * t, cy = y0 + dy * t, cn = { x: ns.x + (ne.x - ns.x) * t, y: ns.y + (ne.y - ns.y) * t }; step(px, py, pn, cx, cy, cn, d / k); px = cx; py = cy; pn = cn; }
      normal = ne; ctx.globalAlpha = 1;
    };
    const paintAt = (cx, cy) => {
      const r = body.getBoundingClientRect();
      if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) { last = null; normal = null; return; }
      fit(); const x = cx - r.left, y = cy - r.top;
      if (!last || Math.hypot(x - last.x, y - last.y) > 160) { loadBrush(); normal = null; } else stroke(last.x, last.y, x, y);
      last = { x, y };
    };
    let mouse = null;
    addEventListener('mousemove', (e) => { mouse = [e.clientX, e.clientY]; paintAt(e.clientX, e.clientY); });
    PV.lenis.on('scroll', () => { if (mouse) paintAt(mouse[0], mouse[1]); }); // la page défile sous le pinceau
    addEventListener('resize', fit);
    PV.cursor?.setColor?.(p.color);

    on('enter', () => {
      fit();
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
      $$('.pj [data-up]').forEach((el) => io.observe(el));
      gsap.fromTo('.pj-hero__media img', { scale: 1.08 }, { scale: 1, duration: 2, ease: 'expo.out' });
    });
    // vers une autre page projet : transition blanche
    PV.onLeave(({ url }) => { if (/work\.html/.test(url)) sessionStorage.setItem('pv-transition', 'white'); return null; });
  }

  PV.start();
})();
