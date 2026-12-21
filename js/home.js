/* =========================================================
   HOME — slider infini : médias plein écran + panneau central
   · scroll infini Lenis + aimantation
   · panneau : index / compteur / titre / catégories (flou → net)
   · vignettes qui défilent en sync avec la progression
   · Click & Hold (1 s) → le panneau s'agrandit (Flip) et liste les projets
   ========================================================= */
(() => {
  const { $, $$, gsap, lenis, mq, pad, on } = PV;
  const projects = PV_DATA.projects;
  const N = projects.length;
  const slider = $('#slider');
  const href = (p) => `work.html?p=${p.slug}`; // landing page du projet

  /* ---------- Markup ---------- */
  const projectBlock = (p, i, clone = false) => `
    <div class="panel__project${clone ? ' clone' : ''}" data-project="${p.slug}" data-index="${i}">
      <div class="panel__top"><span class="panel__index">${pad(i + 1)}</span><span class="panel__counter">${p.counter || pad(N)}</span></div>
      <div class="panel__bottom"><span class="panel__title">${p.title}</span>
        <div class="panel__category">${p.categories.map((c) => `<span>${c}</span>`).join('')}</div></div>
    </div>`;
  const media = (p) => p.video
    ? `<video src="${p.video}" poster="${p.bg}" autoplay muted loop playsinline></video>`
    : `<img src="${p.bg}" alt="" draggable="false">`;

  slider.innerHTML = `

    <div class="panel fs-12" data-transition-target data-cursor-action="hold">
      <div class="panel__list" data-lenis-prevent>
        <div class="panel__list__inner">
          <div class="panel__list__top sp-60">
            <span class="fs-12 tt-u ff-bold panel__filters-toggle">Filters</span>
            <div class="panel__list__filters">
              <button class="is-active" data-filter="All">All<sup class="fs-14"> ( ${pad(N)} )</sup></button>${PV_DATA.categories.map((c) => `<button data-filter="${c}">${c}</button>`).join('')}
            </div>
            <span class="panel__list__toggle ff-bold d-f fs-35 panel__close">Close</span>
          </div>
          <div class="panel__list__items">
            ${projects.map((p, i) => `<a href="${href(p)}" data-project="${p.slug}" class="panel__list__item tt-u fs-12 ff-bold" data-cursor-action="discover" style="--order:0" data-i="${i}">
              <span>${p.title}</span><div>${p.categories.map((c) => `<span class="panel__list__category">${c}</span>`).join('')}</div></a>`).join('')}
          </div>
        </div>
      </div>
      <div class="panel__scroller tt-u ff-bold" data-transition-target-inner>
        ${projects.map((p, i) => projectBlock(p, i)).join('')}${projectBlock(projects[0], 0, true)}
      </div>
    </div>

    <div class="panel__thumbsWrap"><div class="panel__thumbs"><div class="panel__thumbs__scroller">
      ${projects.map((p) => `<div class="panel__thumb" data-project="${p.slug}"><a href="${href(p)}" data-project="${p.slug}" data-cursor-action="discover"><img src="${p.cover}" alt="" draggable="false"></a></div>`).join('')}
      <div class="panel__thumb is-clone" data-project="${projects[0].slug}"><a href="${href(projects[0])}" data-project="${projects[0].slug}"><img src="${projects[0].cover}" alt="" draggable="false"></a></div>
    </div></div></div>

    <article class="projects">
      ${projects.map((p, i) => `<div class="project" data-project="${p.slug}" data-index="${i}" data-snap><a href="${href(p)}" data-project="${p.slug}"><div class="project__media">${media(p)}</div></a></div>`).join('')}
      <div class="project clone" data-project="${projects[0].slug}" data-index="0" data-snap><a href="${href(projects[0])}" data-project="${projects[0].slug}"><div class="project__media">${media(projects[0])}</div></a></div>
    </article>`;

  const panel = $('.panel'), scroller = $('.panel__scroller'), thumbs = $('.panel__thumbs'),
    thumbsWrap = $('.panel__thumbsWrap'), thumbScroller = $('.panel__thumbs__scroller'), list = $('.panel__list');

  /* ---------- Pinceau : le curseur colorie le rectangle blanc ----------
     Partout où la souris passe sur le panneau, il se peint avec la couleur
     dominante de l'image du projet affiché. La peinture reste tant qu'on
     survole, puis s'efface doucement quand on sort.                        */
  let paintColor = projects[0].color || '#000';
  const paint = document.createElement('canvas');
  paint.className = 'panel__paint';
  panel.prepend(paint);
  const pctx = paint.getContext('2d');
  let pdpr = 1, last = null, over = false;
  const fitPaint = () => {
    pdpr = Math.min(devicePixelRatio, 2);
    const w = panel.offsetWidth * pdpr, h = panel.offsetHeight * pdpr;
    if (paint.width !== w || paint.height !== h) { paint.width = w; paint.height = h; last = null; }
  };
  // Pinceau "sumi-e" (brosse sèche) : ~44 poils répartis sur la largeur de la
  // brosse, perpendiculaires au mouvement. Cœur dense et opaque, bords effilochés,
  // et chaque poil perd son encre au fil du trait → stries et manques de brosse sèche.
  const BRUSH_W = 140;                       // largeur de la brosse (px)
  let bristles = [], normal = null;
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // ≈ -1..1, centré
  const loadBrush = () => {
    bristles = Array.from({ length: 150 }, () => {
      const o = gauss();
      return {
        off: o * 0.5,                                                   // position sur la largeur
        w: (2.2 + Math.random() * 4) * (1.3 - Math.abs(o) * 0.7),       // poils épais au centre, fins au bord
        ink: 1,
        dry: 0.00005 + Math.random() * 0.0002 + o * o * 0.0016,         // le centre garde l'encre, les bords sèchent
        seed: Math.random() * 100, freq: 0.008 + Math.random() * 0.025, dist: 0,
      };
    });
  };
  // Un pas de pinceau (≤ 4 px) : chaque poil trace un segment continu
  const step = (x0, y0, n0, x1, y1, n1, d) => {
    const W = BRUSH_W * pdpr;
    for (const b of bristles) {
      b.dist += d; b.ink = Math.max(0.1, b.ink - d * b.dry);
      // sécheresse corrélée le long du trait → longues stries et manques (brosse sèche)
      const dryness = 0.5 + 0.5 * Math.sin(b.dist * b.freq + b.seed) * Math.sin(b.dist * b.freq * 0.37 + b.seed * 2);
      if (dryness > b.ink * 1.05) continue;
      if (Math.random() < (1 - b.ink) * 0.08) continue;            // grain de brosse sèche
      pctx.globalAlpha = Math.min(1, 0.7 + b.ink * 0.35);
      pctx.lineWidth = b.w * pdpr;
      pctx.beginPath();
      pctx.moveTo(x0 + n0.x * b.off * W, y0 + n0.y * b.off * W);
      pctx.lineTo(x1 + n1.x * b.off * W, y1 + n1.y * b.off * W);
      pctx.stroke();
    }
  };
  const stroke = (x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy); if (d < 0.5) return;
    let n = { x: -dy / d, y: dx / d };
    if (normal && n.x * normal.x + n.y * normal.y < 0) n = { x: -n.x, y: -n.y }; // pas de retournement
    const nStart = normal || n;
    const nEnd = { x: nStart.x + (n.x - nStart.x) * 0.35, y: nStart.y + (n.y - nStart.y) * 0.35 };
    const L = Math.hypot(nEnd.x, nEnd.y); nEnd.x /= L; nEnd.y /= L;
    pctx.strokeStyle = paintColor; pctx.lineCap = 'round';
    const steps = Math.max(1, Math.ceil(d / (4 * pdpr)));
    let px = x0, py = y0, pn = nStart;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, cx = x0 + dx * t, cy = y0 + dy * t;
      const cn = { x: nStart.x + (nEnd.x - nStart.x) * t, y: nStart.y + (nEnd.y - nStart.y) * t };
      step(px, py, pn, cx, cy, cn, d / steps / pdpr);
      px = cx; py = cy; pn = cn;
    }
    normal = nEnd; pctx.globalAlpha = 1;
  };
  addEventListener('mousemove', (e) => {
    const r = panel.getBoundingClientRect();
    over = !holded && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!over) { last = null; normal = null; return; }
    fitPaint();
    const x = ((e.clientX - r.left) / r.width) * paint.width, y = ((e.clientY - r.top) / r.height) * paint.height;
    pctx.globalCompositeOperation = 'source-over';
    // nouveau trait (ou saut de souris) = brosse rechargée en encre
    if (!last || Math.hypot(x - last.x, y - last.y) > 160 * pdpr) { loadBrush(); normal = null; }
    else stroke(last.x, last.y, x, y);
    last = { x, y };
  });
  // La peinture reste sur le rectangle ; elle s'efface seulement quand on passe à un autre projet
  let paintedFor = null;
  const clearPaint = () => {
    gsap.to(paint, { opacity: 0, duration: 0.35, ease: 'power2.out', onComplete: () => {
      pctx.clearRect(0, 0, paint.width, paint.height); last = null; paint.style.opacity = 1;
    } });
  };

  /* ---------- Progression : panneau + vignettes suivent le scroll ---------- */
  lenis.on('scroll', () => {
    const p = lenis.progress || 0;
    scroller.style.setProperty('--progress', p);
    thumbScroller.style.setProperty('--progress', p);
  });

  on('enter', () => {
    /* Parallaxe des médias plein écran : -50% → +50% */
    $$('.project__media').forEach((m) => gsap.fromTo(m, { yPercent: -50, force3D: true }, {
      yPercent: 50, ease: 'none', scrollTrigger: { trigger: m, start: 'top 50%', end: 'bottom -50%', scrub: true },
    }));
    /* Projet actif (flou → net) quand son média passe au centre de l'écran */
    const blocks = $$('.panel__project');
    const setActive = (slug, onOff) => {
      if (onOff) {
        blocks.forEach((b) => b.classList.toggle('is-active', b.dataset.project === slug));
        if (paintedFor && paintedFor !== slug) clearPaint();   // nouveau projet = rectangle vierge
        paintedFor = slug;
        paintColor = projects.find((p) => p.slug === slug)?.color || paintColor;
        PV.cursor.setColor(paintColor);
      }
      else blocks.filter((b) => b.dataset.project === slug).forEach((b) => b.classList.remove('is-active'));
    };
    $$('.project').forEach((el) => ScrollTrigger.create({
      trigger: el, start: 'top 50%', end: 'bottom 50%',
      onEnter: () => setActive(el.dataset.project, true), onEnterBack: () => setActive(el.dataset.project, true),
      onLeave: () => setActive(el.dataset.project, false), onLeaveBack: () => setActive(el.dataset.project, false),
    }));
    setActive(projects[0].slug, true);

    /* Intro après loader / transition */
    gsap.fromTo(thumbs, { scale: 2, clipPath: 'inset(50%)' }, { scale: 1, clipPath: 'inset(10%)', ease: 'expo.out', duration: 1.75, delay: 0.65, force3D: true });
    const active = $('.panel__project.is-active');
    gsap.from($('.panel__top', active), { y: '-10rem', filter: 'blur(10px)', ease: 'power4.out', duration: 1, delay: 1, force3D: true });
    gsap.from($('.panel__bottom', active), { y: '10rem', filter: 'blur(10px)', ease: 'power4.out', duration: 1, delay: 1, force3D: true });
  });

  /* ---------- Click & Hold ---------- */
  let holding = false, holded = false, holdTimer = null, flipState = null;
  const startHold = () => {
    if (holded) return;
    holding = true; panel.classList.add('is-holding'); PV.cursor.hold(true);
    gsap.to(panel, { scale: 1.1, duration: 2, ease: 'elastic.out', force3D: true, overwrite: 'auto' });
    holdTimer = setTimeout(() => setHolded(true), 1000);
  };
  const endHold = () => {
    clearTimeout(holdTimer); holdTimer = null;
    if (!holding) return;
    holding = false; panel.classList.remove('is-holding'); PV.cursor.hold(false);
    if (!holded) gsap.to(panel, { scale: 1, duration: 2, ease: 'elastic.out', force3D: true, overwrite: 'auto' });
  };
  // Clic court sur le rectangle blanc → landing page du projet actif ; clic maintenu 1 s → liste
  let downAt = 0;
  panel.addEventListener('mousedown', () => (downAt = Date.now()));
  panel.addEventListener('click', (e) => {
    if (holded || e.target.closest('.panel__list') || Date.now() - downAt > 250) return;
    const active = $('.panel__project.is-active') || $('.panel__project');
    const p = projects.find((x) => x.slug === active.dataset.project);
    if (p) { endHold(); PV.go(href(p), { slug: p.slug }); }   // même animation que les autres liens
  });
  panel.addEventListener('mousedown', startHold);
  panel.addEventListener('touchstart', startHold, { passive: true });
  ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach((e) => panel.addEventListener(e, endHold));

  // Vignette qui suit verticalement la souris quand la liste est ouverte (±30)
  let cursorTween;
  const trackCursor = (e) => {
    const h = innerHeight / 2, y = Math.max(-30, Math.min(30, ((e.clientY - h) / h) * 30));
    cursorTween && cursorTween.kill();
    cursorTween = gsap.to(thumbsWrap, { '--cursor-y': y, duration: 0.8, ease: 'power2.out' });
  };

  function setHolded(open) {
    holded = open;
    slider.classList.toggle('is-holded', open);
    endHold();
    open ? lenis.stop() : lenis.start();
    if (mq.desktop.matches || mq.tablet.matches) {
      thumbsWrap.classList.toggle('is-expanded', open);
      if (open) addEventListener('mousemove', trackCursor);
      else { removeEventListener('mousemove', trackCursor); gsap.to(thumbsWrap, { '--cursor-y': 0, duration: 0.8, ease: 'power2.out' }); }
    }
    if (open) gsap.set(list, { scale: 0.8, filter: 'blur(1rem)' });
    pctx.clearRect(0, 0, paint.width, paint.height);
    flipState = Flip.getState(panel, { props: 'width,height' });
    panel.classList.toggle('is-expanded', open);
    gsap.to(scroller, { opacity: open ? 0 : 1, filter: open ? 'blur(5px)' : 'blur(0px)', delay: open ? 0 : 0.5, duration: 0.5 });
    gsap.to(thumbs, { scale: open ? (mq.mobile.matches ? 0 : 1.25) : 1, clipPath: open ? 'inset(0%)' : 'inset(10%)', duration: 1, force3D: true, ease: 'expo.inOut' });
    gsap.to(list, {
      scale: open ? 1 : 0.95, opacity: open ? 1 : 0, filter: open ? 'blur(0rem)' : 'blur(1rem)', duration: 1, delay: 0.25, ease: 'expo.out', force3D: true,
      onStart: () => gsap.set(list, { pointerEvents: 'none' }),
      onComplete: () => gsap.set(list, { pointerEvents: open ? 'all' : 'none' }),
    });
    Flip.from(flipState, {
      duration: 0.75, ease: 'power4.inOut', delay: open ? 0 : 0.05, force3D: true,
      onStart: () => gsap.to(panel, { scale: 1, overwrite: true, duration: 1, ease: 'elastic.out' }),
    });
    if (!open) gsap.delayedCall(1, () => filter('All'));
  }
  const close = () => holded && !holding && setHolded(false);
  $('.panel__close').addEventListener('click', (e) => { e.stopPropagation(); close(); });
  slider.addEventListener('mousedown', (e) => { if (holded && !e.target.closest('.panel')) close(); });
  addEventListener('keydown', (e) => e.key === 'Escape' && close());

  /* ---------- Liste : survol = le slider se cale sur le projet ---------- */
  let hoverT;
  $$('.panel__list__item').forEach((item) => {
    item.addEventListener('mouseenter', () => {
      clearTimeout(hoverT);
      PV.cursor.setColor(projects[item.dataset.i].color);
      hoverT = setTimeout(() => lenis.scrollTo(`.project[data-index="${item.dataset.i}"]:not(.clone)`, { force: true, duration: 0.55 }), 0);
    });
    item.addEventListener('mouseleave', () => clearTimeout(hoverT));
  });

  /* ---------- Filtres (réordonnancement animé avec Flip) ---------- */
  function filter(cat) {
    const items = $$('.panel__list__item');
    const state = Flip.getState(items);
    $$('.panel__list__filters button').forEach((b) => b.classList.toggle('is-active', b.dataset.filter === cat));
    items.forEach((it, i) => {
      const p = projects[it.dataset.i];
      const match = cat === 'All' || p.categories.includes(cat);
      it.classList.toggle('is-disabled', !match);
      it.style.setProperty('--order', match ? 0 : i + 1);
    });
    Flip.from(state, { duration: 1, ease: 'power4.out' });
  }
  $$('.panel__list__filters button').forEach((b) => b.addEventListener('click', () => filter(b.dataset.filter)));
  $('.panel__filters-toggle').addEventListener('click', (e) => {
    const f = $('.panel__list__filters'); f.classList.toggle('show-filters');
    e.currentTarget.textContent = f.classList.contains('show-filters') ? 'Hide Filters' : 'Filters';
  });
  if (mq.desktop.matches) $('.panel__filters-toggle').style.display = 'none';

  /* ---------- Sortie vers une fiche projet : la vignette s'étend plein écran ---------- */
  PV.onLeave(({ url, slug }) => {
    if (!/work\.html/.test(url)) {
      // vers About/Contact : la vignette se referme, puis transition blanche par défaut
      gsap.to(thumbs, { scale: 1.5, clipPath: 'inset(50%)', ease: 'power4.out', duration: 1, force3D: true });
      return null;
    }
    sessionStorage.setItem('pv-transition', 'work');
    return new Promise((done) => {
      const tl = gsap.timeline({ onComplete: done });
      tl.to('.projects', { filter: 'brightness(0.5)', ease: 'power4.out', duration: 1 }, 0)
        .to('.panel__project.is-active .panel__top', { y: '-20rem', ease: 'power4.out', duration: 1 }, 0)
        .to('.panel__project.is-active .panel__bottom', { y: '20rem', ease: 'power4.out', duration: 1 }, 0)
        .to(list, { filter: 'blur(1rem)', opacity: 0, duration: 1, ease: 'power4.out' }, 0)
        .to(panel, { opacity: 0, duration: 0.6, ease: 'power4.out' }, 0.2)
        .set(`.panel__thumb:not([data-project="${slug}"])`, { opacity: 0 }, 0)
        .to(thumbsWrap, { aspectRatio: 'unset', width: innerWidth, height: innerHeight, '--cursor-y': 0, ease: 'power4.inOut', duration: 1.5 }, 0)
        .to(thumbs, { aspectRatio: 'unset', width: innerWidth, height: innerHeight, scale: 1, clipPath: 'inset(0%)', ease: 'power4.inOut', duration: 1.5, force3D: true }, 0)
        .to(thumbScroller, { '--progress': projects.findIndex((p) => p.slug === slug) / N, duration: 0.6, ease: 'power4.out' }, 0)
        .to(`.panel__thumb[data-project="${slug}"] img`, { aspectRatio: 'unset', height: innerHeight, ease: 'power4.inOut', duration: 1.5 }, 0)
        .to(`.panel__thumb[data-project="${slug}"]`, { aspectRatio: 'unset', height: innerHeight, ease: 'power4.inOut', duration: 1.5 }, 0);
    });
  });

  PV.start();
})();
