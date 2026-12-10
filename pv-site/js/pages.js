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

  /* ================= WORK = LANDING PROJET ================= */
  if (page === 'work') {
    const slug = new URLSearchParams(location.search).get('p') || D.projects[0].slug;
    const p = D.projects.find((x) => x.slug === slug) || D.projects[0];
    const L = D.landings[p.slug.replace(/-\d+$/, '')] || Object.values(D.landings)[0];   // nu3-2 → nu3
    const IMG = (f) => f.startsWith('@') ? f.slice(1) : 'https://www.paolovendramini.com/cms/uploads/' + f + '?format=webp'; // '@chemin' = image locale
    const g = L.gallery.map(IMG); const at = (i) => g[i % g.length];
    const idx = D.projects.indexOf(p), next = D.projects[(idx + 1) % D.projects.length];
    const [name, tagline] = p.title.split(' — ');
    const words = name.split(' ');
    const arrow = '<svg viewBox="0 0 11 12"><path d="m5.644 11.7-1-1 3.86-3.66h-8.42v-1.44h8.42l-3.86-3.68 1-1 5.4 5.4z" fill="currentColor"/></svg>';
    const star = '<svg class="lp-star" viewBox="0 0 40 40"><g stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M20 3v34"/><path d="M5 11l30 18"/><path d="M5 29l30-18"/></g></svg>';
    const svcText = { Strategy: 'Positioning, story and tone of voice.', Branding: 'Identity systems built to last.', 'Brand Identity': 'Identity systems built to last.',
      Packaging: 'Objects people want to keep.', Photography: 'Art-directed images with a point of view.', Illustration: 'Drawn worlds that carry the brand.',
      Animation: 'Motion that gives the brand a pulse.', 'Art Direction': 'Setting the tone, mood and message.', Print: 'Materials, finishes and touch.' };
    document.title = `${p.title} — Paolo Vendramini`;
    document.body.style.setProperty('--accent', p.color);

    $('.page.work').innerHTML = `<div class="lp">
      <section class="lp-hero" data-cursor-action="scroll">
        <div class="lp-hero__media" data-hero-parallax><img src="${p.cover}" alt=""></div>
        <div class="lp-top"><nav>${D.menu.map((m) => `<a href="${m.href}" data-roll>${m.label === 'Works' ? 'Home' : m.label}</a>`).join('')}</nav><div class="icons"><span></span><span></span></div></div>
        <div class="lp-hero__kicker" data-up><h2>${L.kicker.replace(' / ', '<br>')}/</h2><p>${p.categories.join(', ')} — ${L.field}.</p></div>
        <h1 class="lp-hero__title" data-split>${(tagline ? [name, tagline] : words.length > 1 ? [words.slice(0, -1).join(' '), words.at(-1)] : [name]).join('<br>')}</h1>
        <div class="lp-hero__side" data-up><p>${L.intro}</p><a class="lp-round" href="#lp-s1" data-scroll>${arrow}</a></div>
        <div class="lp-hero__cards" data-up>
          <div class="lp-card-stat"><div class="row"><i></i><span>${name}<br>${L.field}</span></div><div><b>${pad(L.outputs.length)}</b><br><small>Disciplines in one system</small></div></div>
          <div class="lp-card-glass"><span>${L.year}<br>${p.categories[0]}</span><span>✳</span></div>
        </div>
        <div class="lp-hero__pills" data-up><div><span class="lp-pill">✕</span><span class="lp-pill">${L.field}</span></div><div>${p.categories.map((c) => `<span class="lp-pill">${c}</span>`).join('')}</div></div>
      </section>

      <section class="lp-s1" id="lp-s1">
        ${star}
        <div class="side">Shape<br>the future</div>
        <h2 class="lp-h" data-split data-stagger=".08"><span class="r1">${name} designs a</span><span class="r1">brand system <span class="pill"><img src="${at(0)}" alt=""></span> that</span><span class="indent m">redefines modern</span><span class="indent">${L.field}${/culture/i.test(L.field) ? '' : ' culture'}</span></h2>
        <p class="lp-small" data-up>${L.about}</p>
        <div class="lp-s1__grid">${[1, 2, 3].map((i) => `<figure data-up><div class="pr-t"><div class="pr-el" data-speed=".6"><img src="${at(i)}" alt=""></div></div></figure>`).join('')}</div>
        <a class="lp-s1__link" href="index.html">Our<br>latest<br>projects</a>
      </section>

      <section class="lp-s2">
        <h2 class="lp-h" data-split data-stagger=".08">Everything <span class="m">${name}</span><br><span class="m">brand</span> needs to grow</h2>
        <p class="lp-small" data-up>${L.intro}</p>
        <div class="lp-s2__row" data-lenis-prevent>
          ${L.outputs.map((o, i) => `<article class="lp-svc${i === 1 ? ' is-up' : ''}" data-up><img src="${at(4 + i)}" alt=""><span class="lp-pill tag">${p.categories[i % p.categories.length]}</span><h3>${o.replace(' ', '<br>')}</h3><p>${svcText[o] || 'Crafted for the brand.'}</p></article>`).join('')}
        </div>
      </section>

      <section class="lp-s3">
        <h2 class="lp-h" data-split data-stagger=".08"><span class="a">We turn ideas</span><span>into visual <span class="pill"><img src="${at(8)}" alt=""></span> statements</span><span class="m">from vision to delivery —</span><span class="c">impact that lasts</span></h2>
        <div class="lp-s3__grid">
          <div class="lp-s3__col"><figure data-up><img src="${at(9)}" alt=""></figure><div class="lp-s3__note">${star}<p class="lp-small">${L.about.split('. ')[0]}.</p></div></div>
          <a class="lp-next" href="work.html?p=${next.slug}" data-project="${next.slug}" data-cursor-action="discover" data-up>
            <div class="bg"><img src="${next.cover}" alt=""></div><div class="logo-chip"></div>
            <span>Explore the next <i></i> project: ${next.title.split(' — ')[0]} <i></i></span><b class="lp-round">${arrow}</b></a>
          <div class="lp-s3__col"><figure data-up><img src="${at(10)}" alt=""></figure><a class="lp-btn" href="index.html" data-up>Explore all ${arrow}</a></div>
        </div>
      </section>

      <footer class="lp-foot"><span>Paolo Vendramini — ${name}</span><span>${D.footer.map((f) => `<a href="${f.href}" target="_blank">${f.label}</a>`).join(' · ')}</span></footer>
    </div>`;
    $$('.lp [data-roll]').forEach((el) => (el.innerHTML = PV.roll(el.textContent.trim())));

    // Apparitions + entrée du hero
    on('enter', () => {
      $$('.lp [data-up]').forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
      gsap.fromTo('.lp-hero__media img', { scale: 1.12 }, { scale: 1, duration: 2, ease: 'expo.out' });
    });
    $('[data-scroll]').addEventListener('click', (e) => { e.preventDefault(); PV.lenis.scrollTo('#lp-s1', { duration: 1.4 }); });
    // vers une autre landing : transition blanche
    PV.onLeave(({ url }) => { if (/work\.html/.test(url)) sessionStorage.setItem('pv-transition', 'white'); return null; });
  }

  PV.start();
})();
