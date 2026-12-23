/* =========================================================
   EXPLORE — vue plein écran « mur d'images » infini, bombé (fisheye),
   qu'on fait glisser dans toutes les directions (souris, trackpad, tactile).
   PVExplore.open({ atlas, w, h, from })
     atlas : image contenant la grille de vignettes (se répète à l'infini)
     w, h  : taille logique de la grille dans l'image (pour garder les proportions)
     from  : élément cliqué (pour l'animation d'ouverture)
   ========================================================= */
window.PVExplore = (() => {
  let ui = null;
  const cache = {};
  const preload = (url) => { if (!cache[url]) { const i = new Image(); i.decoding = 'async'; i.src = url; cache[url] = i; } return cache[url]; };

  const VS = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform sampler2D uTex; uniform vec2 uRes, uOff, uAtlas; uniform float uZoom, uK, uFade;
  out vec4 o;
  void main(){
    vec2 s = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);      // pixels écran, y vers le bas
    vec2 p = (s - .5 * uRes) / uRes.y;                            // centré, hauteur = 1
    float r2 = dot(p, p);
    vec2 q = p * (1. + uK * r2);                                  // bombé : le centre grossit, les bords se resserrent
    vec2 w = q * uRes.y / uZoom + uOff;                           // position dans la grille (px de l'atlas)
    vec3 c = texture(uTex, w / uAtlas).rgb;
    float v = smoothstep(1.25, .45, length(p * vec2(.78, 1.)));  // vignette sombre sur les bords
    o = vec4(mix(vec3(.07), c, v) * uFade, 1.);
  }`;

  const build = () => {
    const el = document.createElement('div');
    el.className = 'pv-explore';
    el.innerHTML = `<canvas></canvas>
      <button type="button" class="pv-explore__close" aria-label="Fermer">✕</button>
      <div class="pv-explore__zoom"><button type="button" data-z="in" aria-label="Zoom avant">+</button><span class="pv-explore__level">100%</span><button type="button" data-z="out" aria-label="Zoom arrière">−</button></div>
      <p class="pv-explore__hint">Faites glisser pour explorer</p>`;
    document.body.appendChild(el);
    const canvas = el.querySelector('canvas');
    const gl = canvas.getContext('webgl2', { antialias: true });
    if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uTex', 'uRes', 'uOff', 'uAtlas', 'uZoom', 'uK', 'uFade'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    const tex = gl.createTexture();
    return { el, canvas, gl, U, tex };
  };

  const open = ({ atlas, w, h, cols: nCols = 8, from }) => {
    ui = ui || build();
    if (!ui) return;
    const { el, canvas, gl, U, tex } = ui;
    const img = preload(atlas);
    const upload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      el.classList.remove('is-loading');
      start();
    };
    const hint = el.querySelector('.pv-explore__hint');
    if (img.complete && img.naturalWidth) Promise.resolve().then(upload);   // après la fin de open() (variables prêtes)
    else {
      // l'image n'est pas encore là : on ouvre tout de suite avec un message de chargement
      el.classList.add('is-open', 'is-loading'); document.documentElement.classList.add('explore-open');
      hint.textContent = 'Chargement…';
      img.addEventListener('load', () => { hint.textContent = 'Faites glisser pour explorer'; if (alive) upload(); }, { once: true });
    }

    const tileW = w / nCols;
    let userZ = 1, dragV = { x: 0, y: 0 }, speed = 0, dpr, W, H, base, zoom, zoomT, fade = 0, off = { x: w / 2, y: h / 2 }, vel = { x: 0, y: 0 }, down = null, raf = 0, alive = true;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      base = (Math.min(W, 1600) * 0.24) / tileW;            // une vignette ≈ 24 % de la largeur de l'écran
    };
    resize();
    zoom = base * 2.6; zoomT = base;                         // ouverture : on part zoomé puis on recule

    const onDown = (e) => { down = { x: e.clientX, y: e.clientY }; vel = { x: 0, y: 0 }; el.classList.add('is-drag'); };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down = { x: e.clientX, y: e.clientY };
      off.x -= dx / zoom; off.y -= dy / zoom; vel = { x: -dx / zoom, y: -dy / zoom };
    };
    const onUp = () => { if (!down) return; down = null; el.classList.remove('is-drag'); };
    // zoom choisi par l'utilisateur : boutons + / −, pincement du trackpad (ctrl + molette), touches + / −
    const level = el.querySelector('.pv-explore__level');
    const setZoom = (z) => { userZ = Math.min(3, Math.max(0.4, z)); level.textContent = Math.round(userZ * 100) + '%'; };
    setZoom(1);
    const onWheel = (e) => {
      e.preventDefault();
      if (e.ctrlKey) { setZoom(userZ * Math.exp(-e.deltaY * 0.01)); return; }
      vel.x += e.deltaX / zoom * 0.25; vel.y += e.deltaY / zoom * 0.25;
    };
    let gz = 1;
    const onGStart = (e) => { e.preventDefault(); gz = userZ; };
    const onGChange = (e) => { e.preventDefault(); setZoom(gz * e.scale); };   // Safari (pincement)
    const onKey = (e) => { if (e.key === 'Escape') close(); else if (e.key === '+' || e.key === '=') setZoom(userZ * 1.25); else if (e.key === '-' || e.key === '_') setZoom(userZ / 1.25); };
    const close = () => {
      alive = false; el.classList.remove('is-open'); document.documentElement.classList.remove('explore-open');
      window.PV?.lenis?.start?.();
      canvas.removeEventListener('pointerdown', onDown); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp);
      canvas.removeEventListener('wheel', onWheel); removeEventListener('keydown', onKey); removeEventListener('resize', resize);
      el.querySelector('.pv-explore__close').onclick = null;
      el.removeEventListener('gesturestart', onGStart); el.removeEventListener('gesturechange', onGChange);
    };
    canvas.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false }); addEventListener('keydown', onKey); addEventListener('resize', resize);
    el.querySelector('.pv-explore__close').onclick = close;
    el.querySelector('[data-z="in"]').onclick = () => setZoom(userZ * 1.25);
    el.querySelector('[data-z="out"]').onclick = () => setZoom(userZ / 1.25);
    el.addEventListener('gesturestart', onGStart); el.addEventListener('gesturechange', onGChange);

    const start = () => {
      el.classList.add('is-open'); document.documentElement.classList.add('explore-open');
      window.PV?.lenis?.stop?.();
      const frame = () => {
        if (!alive) { fade = 0; return; }
        if (!down) { off.x += vel.x; off.y += vel.y; vel.x *= 0.94; vel.y *= 0.94; }  // inertie
        else { dragV.x = vel.x; dragV.y = vel.y; vel.x *= 0.8; vel.y *= 0.8; }
        // zoom lié à la vitesse : on recule quand ça bouge, on revient quand ça s'arrête
        const sp = Math.hypot(vel.x, vel.y) * zoom;                // vitesse en px écran / image
        speed += (sp - speed) * 0.12;
        zoomT = base * userZ * Math.max(0.5, 1 - Math.min(speed / 40, 1) * 0.5);
        zoom += (zoomT - zoom) * 0.07; fade += (1 - fade) * 0.1;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1i(U.uTex, 0); gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform2f(U.uOff, off.x, off.y);
        gl.uniform2f(U.uAtlas, w, h); gl.uniform1f(U.uZoom, zoom * dpr); gl.uniform1f(U.uK, 0.22); gl.uniform1f(U.uFade, fade);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        raf = requestAnimationFrame(frame);
      };
      cancelAnimationFrame(raf); frame();
    };
  };

  return { open, preload };
})();
