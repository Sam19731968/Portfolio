/* =========================================================
   CORE — reprise du comportement du site (Nuxt + GSAP 3.13 + Lenis 1.3)
   Shell commun · Lenis · curseur · logo · loader · transitions de page
   · révélations SplitText · parallaxes
   ========================================================= */
(() => {
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText);
  gsap.config({ nullTargetWarn: false });

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const D = window.PV_DATA;
  const page = document.body.dataset.page;
  const app = $('#app');
  const mq = {
    mobile: matchMedia('(max-width: 959px)'),
    tablet: matchMedia('(min-width: 960px) and (max-width: 1279px)'),
    desktop: matchMedia('(min-width: 1280px)'),
  };

  /* ---------- Petit bus d'événements ---------- */
  const bus = {};
  const on = (e, f) => (bus[e] = bus[e] || []).push(f);
  const emit = (e, d) => (bus[e] || []).forEach((f) => f(d));

  /* ---------- Helpers de markup ---------- */
  const roll = (label) => `<span class="link"><span class="line" data-label="${label}">${label}</span></span>`;
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- Shell : header, nav, menu mobile, curseur, loader, transition ---------- */
  const firstLoad = false; // animation d'intro (loader) désactivée
  const arrival = sessionStorage.getItem('pv-transition'); // 'white' | 'work' | null
  sessionStorage.removeItem('pv-transition');

  const logoMarkup = () => {
    // logo : trois barres ; au survol elles s'effacent et SOHAN RADJA se déplie
    const name = [...'Sohan Radja'].map((c, i) => `<span class="logo__char__el" style="--index:${i}" data-index="${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    return `<div class="logo fs-logo tt-u" aria-label="Sohan Radja"><svg class="logo__mark" viewBox="0 -1 216 494" aria-hidden="true"><path fill="currentColor" d="M0 0A20.5 14 0 0 0 41 0V493H0ZM94 0A20.5 14 0 0 0 135 0V493H94ZM175 0A20.5 14 0 0 0 216 0V493H175Z"/></svg><div class="logo__char"><div class="logo__char__mask">${name}</div></div></div>`;
  };
  const activeHref = { home: 'index.html', about: 'about.html', contact: 'contact.html', work: 'index.html' }[page];

  document.body.insertAdjacentHTML('afterbegin', `
    <header class="header">
      <a href="index.html" class="header-link ff-bold logo-link">${logoMarkup()}</a>
      <div class="header-link header-menu fs-logo ff-bold" role="button" aria-expanded="false">
        <div class="header-toggle-wrap"><div class="header-toggle tt-u"><span>Menu</span><span>Close</span></div></div>
      </div>
    </header>
    <nav class="nav ff-bold tt-u fs-14" aria-label="menu"><ul>
      ${D.menu.filter((m) => m.label === 'Contact').map((m, i) => `<li class="nav__link" style="--index:${i}"><a class="nav__link__item ${m.href === activeHref ? 'is-active' : ''}" href="${m.href}">${roll(m.label)}</a></li>`).join('')}
    </ul></nav>
    <aside class="mobile-menu"><div class="mobile-menu__inner">
      <ul class="mobile-menu__links fs-menu tt-u ff-n">
        ${D.menu.map((m, i) => `<li class="nav__link" style="--index:${i}"><a class="nav__link__item" href="${m.href}">${m.label}</a></li>`).join('')}
      </ul>
      <div class="mobile-menu__footer ff-bold">${D.footer.map((f, i) => `<a class="fs-16" href="${f.href}" target="_blank"><span class="mobile-menu__footer__item" style="--index:${i}">${f.label}</span></a>`).join('')}</div>
    </div></aside>
    <div id="transition"></div>
    ${firstLoad ? `
    <div id="app-loader"><div class="app-loader__inner">
      <div class="text-mask app-loader__letter ff-bold fs-160"><span class="text">P</span></div>
      <div class="app-loader___middle">
        <div class="app-loader__middle__top fs-12 tt-u ff-bold">
          <div class="text-mask"><span class="text">Brand</span></div><div class="text-mask"><span class="text">Designer</span></div>
        </div>
        <div class="app-loader__progressWrap"><div class="app-loader__progress"></div></div>
        <div class="text-mask fs-12 tt-u ff-bold"><span class="text">Art Director</span></div>
      </div>
      <div class="text-mask app-loader__letter ff-bold fs-160"><span class="text">V</span></div>
    </div></div>` : ''}
  `);

  /* ---------- Variables d'échelle (--vh, --window-ratio) ---------- */
  const setVars = () => {
    const vh = window.innerWidth >= 768 ? window.innerHeight / 1000 : 0.8;
    document.body.style.setProperty('--vh', Math.min(Math.max(vh, -100), 1));
    document.body.style.setProperty('--window-ratio', window.innerWidth / window.innerHeight);
  };
  setVars();
  addEventListener('resize', () => { clearTimeout(setVars.t); setVars.t = setTimeout(setVars, 50); });
  if (history.scrollRestoration) history.scrollRestoration = 'manual';

  /* ---------- Lenis (scroll inertiel ; infini sur la home) ---------- */
  const infinite = page === 'home';
  const lenis = new Lenis({ infinite, syncTouch: infinite, overscroll: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.scrollTo(0, { immediate: true, force: true });

  // Aimantation sur les sections [data-snap] quand le scroll ralentit
  const setupSnap = () => {
    const snaps = $$('[data-snap]');
    if (snaps.length < 2) return;
    let last = lenis.scroll, raf = null;
    const check = () => {
      const s = lenis.scroll;
      document.body.classList.add('snap');
      if (Math.abs(s - last) < 10) {
        const target = snaps.reduce((a, b) => (Math.abs(b.offsetTop - s) < Math.abs(a.offsetTop - s) ? b : a));
        return lenis.scrollTo(target, { offset: 0, duration: 1, onComplete: () => document.body.classList.remove('snap') });
      }
      last = s;
      raf = requestAnimationFrame(check);
    };
    lenis.on('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(check); });
  };

  /* ---------- Curseur liquide (style segerman.dev) — voir js/fluid.js ----------
     Gouttes qui fusionnent + (sur la home) fluide qui déforme les images.
     Grossit sur les éléments cliquables, gonfle pendant le clic maintenu,
     prend la couleur du projet actif (PV.cursor.setColor).                     */
  const cursor = (() => {
    const api = window.PVFluid ? PVFluid.init({ page }) : { setColor() {}, hold() {}, hover() {} };
    let hovering = false;
    addEventListener('mousemove', (e) => {
      const h = !!e.target.closest?.('a, button, [data-cursor-action]');
      if (h !== hovering) { hovering = h; api.hover(h); }
    });
    api.setColor('#0000ff'); // bleu du site par défaut
    return api;
  })();

  /* ---------- Logo : les barres laissent place à SOHAN RADJA ---------- */
  (() => {
    const logo = $('.header .logo');
    const masks = $$('.logo__char__mask', logo);
    const measure = (m) => [...m.children].reduce((w, c) => w + c.getBoundingClientRect().width, 0);
    logo.addEventListener('mouseenter', () => { logo.classList.add('is-hover'); masks.forEach((m) => (m.style.width = measure(m) + 'px')); });
    logo.addEventListener('mouseleave', () => { logo.classList.remove('is-hover'); masks.forEach((m) => (m.style.width = '0px')); });
  })();

  /* ---------- Menu mobile ---------- */
  (() => {
    const btn = $('.header-menu'), menu = $('.mobile-menu'), header = $('.header');
    btn.addEventListener('click', () => {
      const open = !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', open); header.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open); open ? lenis.stop() : lenis.start();
    });
  })();

  /* ---------- Lettres qui roulent (.text-hover[data-text]) ---------- */
  $$('.text-hover[data-text]').forEach((el) => {
    const stagger = parseFloat(el.dataset.stagger || 0.03);
    el.innerHTML = `<span aria-label="${el.dataset.text}">${[...el.dataset.text].map((c, i) =>
      `<span class="char" aria-hidden="true" data-char="${c.toLowerCase()}" style="--stagger:${(stagger * i).toFixed(2)}s">${c}</span>`).join('')}</span>`;
  });
  // Liens .link écrits en texte brut → structure roll
  $$('[data-roll]').forEach((el) => (el.innerHTML = roll(el.textContent.trim())));

  /* ---------- Révélations ligne par ligne (SplitText, expo 1.3s, stagger .15) ---------- */
  const initReveals = () => {
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'words,lines', mask: 'lines', linesClass: 'line', wordsClass: 'word', autoSplit: true,
        onSplit(self) {
          gsap.set(el, { visibility: 'visible' });
          return gsap.fromTo(self.lines, { yPercent: 105 }, {
            yPercent: 0, duration: 1.3, ease: 'expo', stagger: parseFloat(el.dataset.stagger || 0.15), force3D: true,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          });
        },
      });
    });
    // Filets des tableaux qui se tracent
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('is-inview'), io.unobserve(e.target))), { threshold: 0.2 });
    $$('.list__row').forEach((r) => io.observe(r));
  };

  /* ---------- Parallaxes ---------- */
  const initParallax = () => {
    $$('.pr-el').forEach((el) => {
      const speed = parseFloat(el.dataset.speed || 1);
      gsap.fromTo(el, { yPercent: -10 * speed, scale: 1.1, force3D: true }, {
        yPercent: 10 * speed, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    // Hero : descend de 30% et s'assombrit
    $$('[data-hero-parallax]').forEach((el) => {
      gsap.fromTo(el, { filter: 'brightness(1)' }, {
        yPercent: 30, filter: 'brightness(0.3)', ease: 'none', force3D: true,
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
    });
    // La nav fixe remonte hors écran quand le contenu arrive
    if (page !== 'home' && page !== 'contact') {
      const isProject = page === 'work';
      gsap.to('.nav', {
        y: '-75vh', ease: 'power1.out',
        scrollTrigger: {
          trigger: '.page__content',
          start: isProject ? `-${innerHeight} top` : 'top top',
          end: isProject ? `${innerHeight / 2}px top` : `${innerHeight * 2}px top`,
          scrub: true,
        },
      });
    }
  };

  /* ---------- Entrée dans la page ---------- */
  const reveal = () => {
    app.classList.remove('is-firstload', 'is-transitioning');
    $('.header').classList.add('is-visible');
    $('.nav').classList.add('nav--visible');
    sessionStorage.setItem('pv-loaded', '1');
    initReveals();
    initParallax();
    setupSnap();
    ScrollTrigger.refresh();
    emit('enter');
  };

  // Le calque blanc se "range" dans la cible [data-transition-target] (Flip.fit)
  const fitWhiteInto = (target, inner) => {
    const tr = $('#transition');
    gsap.set(tr, { visibility: 'visible', opacity: 1, clipPath: 'inset(0%)' });
    if (inner) gsap.set(inner, { opacity: 0 });
    if (!target) return gsap.to(tr, { opacity: 0, duration: 0.6, ease: 'power4.out', onComplete: reveal });
    gsap.set(target, { opacity: 0 });
    Flip.fit(tr, target, {
      props: 'width,height', duration: 1.25, ease: 'expo.inOut', delay: 0.1,
      onComplete: () => {
        gsap.set(target, { opacity: 1 });
        if (inner) gsap.to(inner, { opacity: 1, duration: 1, ease: 'expo.out' });
        gsap.set(tr, { opacity: 0, visibility: 'hidden', clearProps: 'all' });
        reveal();
      },
    });
  };

  /* ---------- Loader (premier chargement uniquement) ---------- */
  const runLoader = () => {
    const loader = $('#app-loader');
    const bar = $('.app-loader__progress', loader);
    const texts = $$('.text', loader);
    const target = $('[data-transition-target]');
    const inner = $('[data-transition-target-inner]');
    const tl = gsap.timeline();
    if (target) gsap.set(target, { opacity: 0 });
    if (inner) gsap.set(inner, { opacity: 0 });
    if (page === 'home') gsap.set('.panel__thumbs', { opacity: 0, scale: 0 });

    tl.set(bar, { scaleX: 0, opacity: 1 })
      .to(bar, { scaleX: 0.3, duration: 1, ease: 'expo.inOut', delay: 0.5, force3D: true });

    // Progression réelle : images + vidéos chargées
    const media = [...document.images, ...$$('video')];
    let done = 0;
    const loaded = new Promise((res) => {
      if (!media.length) return res();
      const tick = () => { done++; if (done >= media.length) res(); };
      media.forEach((m) => {
        if (m.tagName === 'IMG') { m.loading = 'eager'; m.complete ? tick() : (m.addEventListener('load', tick, { once: true }), m.addEventListener('error', tick, { once: true })); }
        else m.readyState >= 2 ? tick() : (m.addEventListener('loadeddata', tick, { once: true }), m.addEventListener('error', tick, { once: true }));
      });
      setTimeout(res, 8000); // garde-fou
    });

    loaded.then(() => {
      const after = gsap.timeline();
      after.to(bar, { scaleX: 1, duration: 1, ease: 'expo.inOut', delay: 0.5, force3D: true }, 'p')
        .to(texts, { y: 0, duration: 1, stagger: 0.1, ease: 'expo.out' })
        .to(loader, { background: 'rgba(0,0,0,0.8)', duration: 2, ease: 'expo.out' }, 'p+=1')
        .to(texts, { y: '110%', duration: 0.75, stagger: 0.05, ease: 'expo.out', force3D: true })
        .addLabel('flip')
        .set('.panel__thumbs', { opacity: 1 }, 'flip')
        .to(loader, { background: 'rgba(0,0,0,0)', backdropFilter: 'blur(0rem)', duration: 1.75, ease: 'expo.out' }, 'flip')
        .add(() => {
          emit('entering');
          if (target) {
            Flip.fit(bar, target, {
              props: 'width,height', duration: 1.25, ease: 'expo.inOut',
              onComplete: () => {
                gsap.set(target, { opacity: 1 });
                if (inner) gsap.to(inner, { opacity: 1, duration: 1, ease: 'expo.out' });
                loader.remove(); reveal();
              },
            });
          } else {
            gsap.to(bar, { scaleX: 0, transformOrigin: 'right', duration: 1, ease: 'expo.inOut', onComplete: () => { loader.remove(); reveal(); } });
          }
        }, 'flip');
      tl.add(after);
    });
  };

  /* ---------- Sortie de page (clic sur un lien interne) ---------- */
  const leaveHooks = [];
  const go = (url, opts = {}) => {
    if (app.classList.contains('is-transitioning')) return;
    app.classList.add('is-transitioning');
    lenis.stop();
    emit('leave', { url, ...opts });
    const custom = leaveHooks.map((h) => h({ url, ...opts })).find(Boolean);
    if (custom) return custom.then(() => (location.href = url));
    // Sortie par défaut : la page s'assombrit, un calque blanc s'ouvre depuis le centre
    sessionStorage.setItem('pv-transition', 'white');
    const tr = $('#transition');
    const tl = gsap.timeline({ onComplete: () => (location.href = url) });
    tl.set(tr, { visibility: 'visible', opacity: 1, clipPath: 'inset(50%)' })
      .to('.page', { filter: 'brightness(0.5)', duration: 1, ease: 'power4.out' }, 0)
      .to(tr, { clipPath: 'inset(0%)', duration: 1, ease: 'power4.out' }, 0);
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    const samePage = url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
    if (samePage && !url.search) {                 // logo / Works depuis la home : retour au 1er projet
      e.preventDefault();
      if (page === 'home') lenis.scrollTo(0, { duration: 1.2 });
      return;
    }
    e.preventDefault();
    go(url.href, { slug: a.dataset.project });
  });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  /* ---------- Démarrage ---------- */
  const start = () => {
    if (firstLoad) return runLoader();
    if (!arrival) { reveal(); return; } // arrivée directe sur le site : affichage immédiat
    if (arrival === 'work') { reveal(); return; } // arrivée depuis la home : l'image plein écran fait le raccord
    fitWhiteInto($('[data-transition-target]'), $('[data-transition-target-inner]'));
  };

  window.PV = { $, $$, gsap, lenis, mq, on, emit, go, page, pad, roll, cursor, onLeave: (h) => leaveHooks.push(h), start };
  // Les scripts de page appellent PV.start() une fois leur DOM construit.
})();
