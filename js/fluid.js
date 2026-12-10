/* =========================================================
   CURSEUR LIQUIDE — inspiré de segerman.dev
   1) Couche "fluide" (home) : simulation de Navier-Stokes en WebGL2
      (splat → curl/vorticité → divergence → pression → advection)
      dont la vitesse déforme les images de fond au passage de la souris.
      Réglages repris du site : velocity .98, pressure .8, force ×5.
   2) Couche "metaballs" (toutes les pages) : 10 gouttes enchaînées qui
      suivent la souris avec retard et fusionnent → traînée liquide
      organique, teintée de la couleur du projet actif.
   API : PVFluid.init({ page }) → { setColor(hex), hold(bool), hover(bool) }
   ========================================================= */
window.PVFluid = (() => {
  const VERT = `#version 300 es
  in vec2 aPos; out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB; uniform vec2 texelSize;
  void main(){ vUv = aPos*.5+.5; vL=vUv-vec2(texelSize.x,0.); vR=vUv+vec2(texelSize.x,0.); vT=vUv+vec2(0.,texelSize.y); vB=vUv-vec2(0.,texelSize.y); gl_Position=vec4(aPos,0.,1.); }`;
  const H = `#version 300 es
  precision highp float; precision highp sampler2D; in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB; out vec4 o;`;
  const FS = {
    splat: H + `uniform sampler2D uTarget; uniform float uAspect; uniform vec3 color; uniform vec2 point; uniform float radius;
      void main(){ vec2 p=vUv-point; p.x*=uAspect; o=vec4(texture(uTarget,vUv).xyz+exp(-dot(p,p)/radius)*color,1.); }`,
    advect: H + `uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 simTexel; uniform float dt; uniform float dissipation;
      void main(){ vec2 c=vUv-dt*texture(uVelocity,vUv).xy*simTexel; o=dissipation*texture(uSource,c); o.a=1.; }`,
    divergence: H + `uniform sampler2D uVelocity;
      void main(){ float L=texture(uVelocity,vL).x,R=texture(uVelocity,vR).x,T=texture(uVelocity,vT).y,B=texture(uVelocity,vB).y; vec2 C=texture(uVelocity,vUv).xy;
      if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y; o=vec4(.5*(R-L+T-B),0.,0.,1.); }`,
    curl: H + `uniform sampler2D uVelocity;
      void main(){ o=vec4(.5*(texture(uVelocity,vR).y-texture(uVelocity,vL).y-texture(uVelocity,vT).x+texture(uVelocity,vB).x),0.,0.,1.); }`,
    vorticity: H + `uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
      void main(){ float L=texture(uCurl,vL).x,R=texture(uCurl,vR).x,T=texture(uCurl,vT).x,B=texture(uCurl,vB).x,C=texture(uCurl,vUv).x;
      vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+.0001; f*=curl*C; f.y*=-1.; o=vec4(texture(uVelocity,vUv).xy+f*dt,0.,1.); }`,
    clear: H + `uniform sampler2D uTexture; uniform float value; void main(){ o=value*texture(uTexture,vUv); }`,
    pressure: H + `uniform sampler2D uPressure; uniform sampler2D uDivergence;
      void main(){ o=vec4((texture(uPressure,vL).x+texture(uPressure,vR).x+texture(uPressure,vB).x+texture(uPressure,vT).x-texture(uDivergence,vUv).x)*.25,0.,0.,1.); }`,
    gradient: H + `uniform sampler2D uPressure; uniform sampler2D uVelocity;
      void main(){ vec2 v=texture(uVelocity,vUv).xy; v-=vec2(texture(uPressure,vR).x-texture(uPressure,vL).x,texture(uPressure,vT).x-texture(uPressure,vB).x); o=vec4(v,0.,1.); }`,
    // Images de fond déformées par la vitesse du fluide (+ léger décalage RVB)
    scene: H + `uniform sampler2D uVel; uniform sampler2D uDye; uniform sampler2D uTexA; uniform sampler2D uTexB;
      uniform vec4 uImgA; uniform vec4 uImgB; uniform vec2 uClipA; uniform vec2 uClipB; uniform vec2 uSizeA; uniform vec2 uSizeB;
      uniform float uHasA; uniform float uHasB; uniform vec2 uRes; uniform float uDpr; uniform float uStrength;
      vec2 cover(vec2 p, vec4 r, vec2 s){ vec2 l=(p-r.xy)/r.zw; float ia=s.x/s.y, ba=r.z/r.w; if(ia>ba) l.x=(l.x-.5)*ba/ia+.5; else l.y=(l.y-.5)*ia/ba+.5; return l; }
      vec3 scene(vec2 p){
        if(uHasA>.5 && p.y>=uClipA.x && p.y<uClipA.y) return texture(uTexA,cover(p,uImgA,uSizeA)).rgb;
        if(uHasB>.5 && p.y>=uClipB.x && p.y<uClipB.y) return texture(uTexB,cover(p,uImgB,uSizeB)).rgb;
        return vec3(0.); }
      void main(){
        vec2 fuv=gl_FragCoord.xy/(uRes*uDpr);
        vec2 p=vec2(gl_FragCoord.x, uRes.y*uDpr-gl_FragCoord.y)/uDpr;
        vec2 vel=texture(uVel,fuv).xy; float dye=texture(uDye,fuv).r;
        vec2 q=p-vec2(vel.x,-vel.y)*uStrength;
        float ab=min(length(vel)*.04,6.)*smoothstep(0.,.4,dye);
        vec2 dir=length(vel)>.001?normalize(vec2(vel.x,-vel.y)):vec2(1.,0.);
        o=vec4(scene(q+dir*ab).r, scene(q).g, scene(q-dir*ab).b, 1.);
      }`,
    // Gouttes qui fusionnent (metaballs) = tête du curseur + traînée
    blobs: H + `uniform vec3 uPts[10]; uniform vec2 uRes; uniform float uDpr; uniform vec3 uColor; uniform float uTime;
      void main(){
        vec2 p=vec2(gl_FragCoord.x, uRes.y*uDpr-gl_FragCoord.y)/uDpr;
        float f=0.; vec2 g=vec2(0.);
        for(int i=0;i<10;i++){ vec2 d=p-uPts[i].xy; float r=uPts[i].z; float dd=dot(d,d)+1.; f+=r*r/dd; g+=-2.*r*r*d/(dd*dd); }
        float a=smoothstep(.72,.86,f);
        if(a<.001){ o=vec4(0.); return; }
        vec2 n=normalize(g+.0001);
        float rim=smoothstep(1.3,.8,f);                       // bord plus clair
        float spec=pow(max(dot(n,normalize(vec2(-.6,-.8))),0.),6.)*rim; // reflet
        vec3 c=uColor*(.82+.18*sin(uTime*1.5+p.x*.02)) + rim*.18 + spec*.55;
        o=vec4(c*a, a*.95);
      }`,
  };

  const hexToRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  function makeGL(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const vs = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vs, VERT); gl.compileShader(vs);
    const prog = (src) => {
      const fs = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fs, src); gl.compileShader(fs);
      if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(fs));
      const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    const draw = (target, w, h) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null); gl.viewport(0, 0, w, h);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    return { gl, prog, draw };
  }

  /* ---------- Couche 2 : gouttes (toutes les pages) ---------- */
  function initBlobs(state) {
    const canvas = document.createElement('canvas'); canvas.className = 'fluid-blobs';
    document.body.appendChild(canvas);
    const ctx = makeGL(canvas); if (!ctx) return null;
    const { gl, prog, draw } = ctx; const P = prog(FS.blobs);
    const pts = Array.from({ length: 10 }, () => ({ x: -200, y: -200 }));
    let dpr = 1;
    const resize = () => { dpr = Math.min(devicePixelRatio, 1.5); canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; };
    resize(); addEventListener('resize', resize);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const data = new Float32Array(30);
    return (t) => {
      // Chaîne : la tête suit la souris, chaque goutte suit la précédente
      pts.forEach((p, i) => { const tgt = i ? pts[i - 1] : state.mouse; const k = i ? 0.5 : 0.35; p.x += (tgt.x - p.x) * k; p.y += (tgt.y - p.y) * k; });
      const base = state.radius;
      pts.forEach((p, i) => { data[i * 3] = p.x; data[i * 3 + 1] = p.y; data[i * 3 + 2] = state.visible ? base * Math.pow(0.9, i) : 0; });
      gl.useProgram(P.p);
      gl.uniform3fv(P.u.uPts, data); gl.uniform2f(P.u.uRes, innerWidth, innerHeight); gl.uniform1f(P.u.uDpr, dpr);
      gl.uniform3fv(P.u.uColor, state.color); gl.uniform1f(P.u.uTime, t);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      draw(null, canvas.width, canvas.height);
    };
  }

  /* ---------- Couche 1 : fluide qui déforme les images (home) ---------- */
  function initFluid(state) {
    const canvas = document.createElement('canvas'); canvas.className = 'fluid-scene';
    const host = document.querySelector('#slider'); if (!host) return null;
    host.prepend(canvas);
    const ctx = makeGL(canvas); if (!ctx) return null;
    const { gl, prog, draw } = ctx;
    if (!gl.getExtension('EXT_color_buffer_float')) return null;
    gl.getExtension('OES_texture_float_linear');
    const P = Object.fromEntries(Object.entries(FS).filter(([k]) => k !== 'blobs').map(([k, s]) => [k, prog(s)]));
    const SIM = 128, DYE = 512;
    const target = (w, h, fmt, ifmt) => {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, gl.HALF_FLOAT, null);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w, h };
    };
    const dbl = (w, h, f, i) => { const o = { read: target(w, h, f, i), write: target(w, h, f, i), swap() { [o.read, o.write] = [o.write, o.read]; } }; return o; };
    const vel = dbl(SIM, SIM, gl.RG, gl.RG16F), dye = dbl(DYE, DYE, gl.RGBA, gl.RGBA16F), pres = dbl(SIM, SIM, gl.RED, gl.R16F);
    const div = target(SIM, SIM, gl.RED, gl.R16F), curlT = target(SIM, SIM, gl.RED, gl.R16F);
    const bind = (u, tex, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u, unit); };
    const ts = 1 / SIM;

    // Textures des images de fond (une par projet)
    const textures = {};
    (window.PV_DATA?.projects || []).forEach((p) => {
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          // mipmaps : image nette (sans grain) quand elle est réduite à l'écran
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          textures[p.slug] = { tex, w: img.naturalWidth, h: img.naturalHeight };
          document.documentElement.classList.add('has-fluid');
        } catch (e) { /* image d'un autre domaine sans CORS : on garde les images DOM */ }
      };
      img.src = p.bg;
    });

    let dpr = 1;
    const resize = () => { dpr = Math.min(devicePixelRatio, 2); canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; };
    resize(); addEventListener('resize', resize);

    const splats = [];
    addEventListener('mousemove', (e) => {
      const dx = e.movementX, dy = e.movementY;
      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) splats.push({ x: e.clientX / innerWidth, y: 1 - e.clientY / innerHeight, dx: dx * 5, dy: -dy * 5, s: Math.abs(dx) + Math.abs(dy) });
    });

    const step = (dt) => {
      gl.disable(gl.BLEND);
      for (const s of splats.splice(0)) {
        gl.useProgram(P.splat.p); gl.uniform1f(P.splat.u.uAspect, innerWidth / innerHeight); gl.uniform2f(P.splat.u.point, s.x, s.y);
        gl.uniform1f(P.splat.u.radius, Math.min(0.0006 + s.s * 0.00004, 0.003));
        bind(P.splat.u.uTarget, vel.read.tex, 0); gl.uniform3f(P.splat.u.color, s.dx, s.dy, 0); draw(vel.write, SIM, SIM); vel.swap();
        bind(P.splat.u.uTarget, dye.read.tex, 0); gl.uniform3f(P.splat.u.color, Math.min(0.4 + s.s * 0.02, 1.2), 0, 0); draw(dye.write, DYE, DYE); dye.swap();
      }
      gl.useProgram(P.curl.p); gl.uniform2f(P.curl.u.texelSize, ts, ts); bind(P.curl.u.uVelocity, vel.read.tex, 0); draw(curlT, SIM, SIM);
      gl.useProgram(P.vorticity.p); gl.uniform2f(P.vorticity.u.texelSize, ts, ts); bind(P.vorticity.u.uVelocity, vel.read.tex, 0); bind(P.vorticity.u.uCurl, curlT.tex, 1);
      gl.uniform1f(P.vorticity.u.curl, 12); gl.uniform1f(P.vorticity.u.dt, dt); draw(vel.write, SIM, SIM); vel.swap();
      gl.useProgram(P.divergence.p); gl.uniform2f(P.divergence.u.texelSize, ts, ts); bind(P.divergence.u.uVelocity, vel.read.tex, 0); draw(div, SIM, SIM);
      gl.useProgram(P.clear.p); bind(P.clear.u.uTexture, pres.read.tex, 0); gl.uniform1f(P.clear.u.value, 0.8); draw(pres.write, SIM, SIM); pres.swap();
      gl.useProgram(P.pressure.p); gl.uniform2f(P.pressure.u.texelSize, ts, ts); bind(P.pressure.u.uDivergence, div.tex, 1);
      for (let i = 0; i < 3; i++) { bind(P.pressure.u.uPressure, pres.read.tex, 0); draw(pres.write, SIM, SIM); pres.swap(); }
      gl.useProgram(P.gradient.p); gl.uniform2f(P.gradient.u.texelSize, ts, ts); bind(P.gradient.u.uPressure, pres.read.tex, 0); bind(P.gradient.u.uVelocity, vel.read.tex, 1); draw(vel.write, SIM, SIM); vel.swap();
      gl.useProgram(P.advect.p); gl.uniform2f(P.advect.u.simTexel, ts, ts); gl.uniform1f(P.advect.u.dt, dt);
      bind(P.advect.u.uVelocity, vel.read.tex, 0); bind(P.advect.u.uSource, vel.read.tex, 1); gl.uniform1f(P.advect.u.dissipation, 0.98); draw(vel.write, SIM, SIM); vel.swap();
      bind(P.advect.u.uVelocity, vel.read.tex, 0); bind(P.advect.u.uSource, dye.read.tex, 1); gl.uniform1f(P.advect.u.dissipation, 0.94); draw(dye.write, DYE, DYE); dye.swap();
    };

    // Projets visibles à l'écran (2 au plus) : zone de découpe + rectangle de l'image
    const visible = () => {
      const out = [];
      for (const el of document.querySelectorAll('.project')) {
        el.classList.toggle('has-tex', !!textures[el.dataset.project]); // l'<img> n'est masquée que si le canvas la dessine
        const r = el.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue;
        const media = el.querySelector('img, video'); const t = textures[el.dataset.project]; if (!media || !t) continue;
        const m = media.getBoundingClientRect();
        out.push({ clip: [r.top, r.bottom], img: [m.left, m.top, m.width, m.height], t });
        if (out.length === 2) break;
      }
      return out;
    };

    return () => {
      if (!canvas.isConnected) { const h = document.querySelector('#slider'); if (!h) return; h.prepend(canvas); } // le slider a pu être reconstruit
      step(1 / 60);
      const S = P.scene; gl.useProgram(S.p);
      const v = visible();
      ['A', 'B'].forEach((k, i) => {
        const e = v[i]; gl.uniform1f(S.u['uHas' + k], e ? 1 : 0);
        if (!e) return;
        gl.uniform2f(S.u['uClip' + k], e.clip[0], e.clip[1]); gl.uniform4f(S.u['uImg' + k], ...e.img); gl.uniform2f(S.u['uSize' + k], e.t.w, e.t.h);
        bind(S.u['uTex' + k], e.t.tex, 2 + i);
      });
      bind(S.u.uVel, vel.read.tex, 0); bind(S.u.uDye, dye.read.tex, 1);
      gl.uniform2f(S.u.uRes, innerWidth, innerHeight); gl.uniform1f(S.u.uDpr, dpr); gl.uniform1f(S.u.uStrength, 0.12);
      draw(null, canvas.width, canvas.height);
    };
  }

  return {
    init({ page }) {
      const state = { mouse: { x: -200, y: -200 }, visible: false, radius: 14, base: 14, color: [0, 0, 1], color0: [0, 0, 1] };
      const radius = { v: 14, holdT: 0, hold: false, hover: false };
      addEventListener('mousemove', (e) => { state.mouse.x = e.clientX; state.mouse.y = e.clientY; state.visible = true; });
      document.addEventListener('mouseleave', () => (state.visible = false));
      if (matchMedia('(hover: none)').matches) return { setColor() {}, hold() {}, hover() {} };
      let renderFluid = null, renderBlobs = null;
      try { if (page === 'home') renderFluid = initFluid(state); } catch (e) { console.warn('Fluid off:', e); }
      // Gouttes de couleur désactivées : on garde seulement la déformation des images
      const t0 = performance.now();
      const loop = () => {
        const t = (performance.now() - t0) / 1000;
        // taille : +40 % sur un élément cliquable, ×2.2 pendant le clic maintenu (1 s)
        radius.holdT += ((radius.hold ? 1 : 0) - radius.holdT) * (radius.hold ? 0.035 : 0.15);
        const target = state.base * (radius.hover ? 1.4 : 1) * (1 + radius.holdT * 1.2);
        state.radius += (target - state.radius) * 0.15;
        // couleur : fondu vers la couleur du projet
        state.color = state.color.map((c, i) => c + (state.color0[i] - c) * 0.08);
        if (renderFluid) renderFluid();
        if (renderBlobs) renderBlobs(t);
        requestAnimationFrame(loop);
      };
      loop();
      return {
        setColor(hex) { if (hex) state.color0 = hexToRgb(hex); },
        hold(on) { radius.hold = on; },
        hover(on) { radius.hover = on; },
      };
    },
  };
})();
