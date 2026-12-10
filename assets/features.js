// One hands-on feature per service page.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const say = (box, t) => { const p = $('[data-say]', box); if (p.textContent !== t) p.textContent = t; };

// A glossy painted panel under booth lights. Dents bend the reflections; scratches come from a drawn texture.
function panel(cv, rgb, scratches) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 R,M;uniform vec3 C,D[6];uniform float A[6];uniform sampler2D S;uniform float K;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float H(vec2 p){float w=R.x/R.y,h=-.16*(p.y-.5)*(p.y-.5)-.02*(p.x-w*.5)*(p.x-w*.5);float l=p.y-(.36+.05*p.x/w);h+=.016*smoothstep(-.012,.012,l)*exp(-max(l,0.)*5.);
    for(int i=0;i<6;i++){vec2 d=p-vec2(D[i].x*w,D[i].y);float r=D[i].z,q=dot(d,d)/(r*r);h+=A[i]*r*(-.20*exp(-q*2.3)+.03*exp(-(sqrt(q)-1.05)*(sqrt(q)-1.05)*9.));}return h;}
  float band(float x,float c,float w){return smoothstep(w,w*.72,abs(x-c));}
  vec3 room(vec2 r){float v=r.y,u=r.x;vec3 c=mix(vec3(.10,.11,.13),vec3(.50,.53,.57),smoothstep(-.35,.75,v));float tube=band(v,.30,.045)+band(v,.50,.03)+band(v,.66,.022);float gap=smoothstep(.03,.05,abs(fract(u*.9+.12)-.5));return c+vec3(1.5,1.52,1.55)*tube*gap;}
  void main(){vec2 p=gl_FragCoord.xy/R.y,uv=gl_FragCoord.xy/R;float w=R.x/R.y,e=.0016;float h=H(p);vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e;
    vec4 s=texture2D(S,vec2(uv.x,1.-uv.y));float sc=s.a*K;g+=(s.rg-.5)*sc*.5;vec3 n=normalize(vec3(-g,1.));
    vec2 look=vec2((p.x-w*.5)*.55,(p.y-.5)*.62+.14)+(M-.5)*vec2(.10,.05);vec2 r=look+n.xy*1.35;
    float f=.10+.5*pow(1.-n.z,1.2)+.10*smoothstep(.2,1.,uv.y);float lit=.42+.72*clamp(dot(n,normalize(vec3(-.25,.62,.72))),0.,1.);
    float fl=hash(floor(gl_FragCoord.xy*.7));vec3 c=C*lit*(.93+.10*fl)+C*.35*pow(clamp(dot(n,normalize(vec3(-.1,.35,.94))),0.,1.),30.);
    c=c*.86+room(r)*(f+.10);c=mix(c,vec3(.80,.81,.80)*(.75+.4*s.r),sc*.72);
    float gx=abs(p.x-w*.925+.02*(p.y-.5));c*=mix(.08,1.,smoothstep(.0035,.0065,gx));c+=.16*smoothstep(.010,.0065,gx)*smoothstep(.0055,.0070,gx);
    c*=1.-.28*pow(length((uv-.5)*vec2(1.,.9)),2.2);gl_FragColor=vec4(pow(c,vec3(.94)),1.);}`));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), u = { R: U('R'), M: U('M'), C: U('C'), D: U('D'), A: U('A'), K: U('K') };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const o = { dents: new Float32Array(18), amp: new Float32Array(6), m: [.5, .5], dirty: !!scratches, raf: 0 };
  const draw = () => { o.raf = 0; if (o.dirty) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scratches); o.dirty = false; } gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.M, ...o.m); gl.uniform3f(u.C, ...rgb); gl.uniform3fv(u.D, o.dents); gl.uniform1fv(u.A, o.amp); gl.uniform1f(u.K, scratches ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  o.paint = () => { o.raf ||= requestAnimationFrame(draw); };
  new ResizeObserver(() => { const d = Math.min(devicePixelRatio, 1.75); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; cancelAnimationFrame(o.raf); draw(); }).observe(cv);
  if (!still) cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); o.m = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; o.paint(); });
  return o;
}

// Dents: press one and the metal springs back.
$$('[data-dents]').forEach(box => {
  const p = panel($('canvas', box), [.07, .20, .62]), holes = $$('[data-dent]', box), again = $('[data-again]', box); if (!p) { box.remove(); return; }
  const phone = matchMedia('(max-width: 719px)').matches; let left, hit; const set = () => { left = holes.length; hit = holes.map(() => 0); holes.forEach((b, i) => { b.disabled = false; let [x, y, r] = b.dataset.dent.split(',').map(Number); if (phone) r *= .72; b.style.cssText = `left:${x * 100}%;top:${y * 100}%;--r:${Math.max(r * 1.3, .13)}`; p.dents.set([x, 1 - y, r], i * 3); p.amp[i] = 1; }); again.hidden = true; say(box, 'Press a dent.'); p.paint(); };
  const tick = now => { let on = false; hit.forEach((t, i) => { if (!t) return; const s = (now - t) / 1000; if (s > 1.1) { p.amp[i] = 0; return; } on = true; p.amp[i] = Math.exp(-5.5 * s) * Math.cos(17 * s); }); p.paint(); if (on) requestAnimationFrame(tick); };
  holes.forEach((b, i) => b.addEventListener('click', () => { hit[i] = performance.now() - (still ? 2000 : 0); b.disabled = true; left--; say(box, left ? `${left} to go.` : 'All out. Same paint.'); again.hidden = !!left; requestAnimationFrame(tick); if (!left) again.focus({ preventScroll: true }); }));
  again.addEventListener('click', () => { set(); holes[0].focus({ preventScroll: true }); }); set();
});

// Scratches: rub them out.
$$('[data-scratches]').forEach(box => {
  const t = document.createElement('canvas'), g = t.getContext('2d', { willReadFrequently: true }); t.width = 1400; t.height = 700;
  const p = panel($('canvas', box), [.01, .33, .22], t), cv = $('canvas', box), again = $('[data-again]', box), auto = $('[data-auto]', box); if (!p) { box.remove(); return; }
  let total, done, last, n = 0; const area = () => { const d = g.getImageData(0, 0, 1400, 700).data; let s = 0; for (let i = 3; i < d.length; i += 28) s += d[i]; return s; };
  const set = () => { g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1400, 700); g.lineCap = 'round'; let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const [x, y, a, l, c] of [[250, 250, .22, 620, 9], [620, 470, -.12, 520, 7], [820, 190, .5, 300, 6], [180, 520, -.5, 230, 5]]) for (let i = 0; i < c; i++) { const ox = R() * 60 - 30, oy = (R() - .5) * 46, L = l * (.45 + R() * .55), b = a + (R() - .5) * .05; g.strokeStyle = `rgba(${90 + R() * 150 | 0},${70 + R() * 170 | 0},0,${.45 + R() * .55})`; g.lineWidth = .8 + R() * R() * 5; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + L * .5, y + oy + Math.tan(b) * L * .5 + (R() - .5) * 16, x + ox + L, y + oy + Math.tan(b) * L); g.stroke(); }
    total = area(); done = false; again.hidden = true; auto.hidden = false; say(box, 'Rub the scratches.'); p.dirty = true; p.paint(); };
  const win = () => { if (done) return; done = true; g.clearRect(0, 0, 1400, 700); p.dirty = true; p.paint(); say(box, 'Gone. And we never touched the rest.'); again.hidden = false; auto.hidden = true; };
  const rub = (a, b) => { if (done) return; g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; const r = cv.getBoundingClientRect(), w = Math.max(80, 62 * 1400 / r.width); for (const [k, o] of [[1.2, .12], [.8, .22], [.45, .4]]) { g.strokeStyle = `rgba(0,0,0,${o})`; g.lineWidth = w * k; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } p.dirty = true; p.paint(); if (++n % 10 === 0 && area() < total * .12) win(); };
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1400, (e.clientY - r.top) / r.height * 700]; };
  cv.addEventListener('pointerdown', e => { last = pos(e); rub(last, [last[0] + .1, last[1]]); }); cv.addEventListener('pointermove', e => { const q = pos(e); if (last) rub(last, q); last = q; }); for (const v of ['pointerleave', 'pointercancel']) cv.addEventListener(v, () => { last = null; });
  auto.addEventListener('click', () => { if (still) return win(); let i = 0; const at = k => [120 + k * 1160, 350 + Math.sin(k * 44) * 250]; const go = () => { if (done) return; for (let j = 0; j < 4; j++, i++) rub(at(i / 220), at((i + 1) / 220)); i < 220 ? requestAnimationFrame(go) : win(); }; go(); again.hidden = true; });
  again.addEventListener('click', set); set();
});

// Paint: match the door by eye, or let the computer do it.
$$('[data-match]').forEach(box => {
  const door = $('[data-door]', box), hue = $('[name=hue]', box), lum = $('[name=shade]', box), btn = $('[data-auto]', box); let raf = 0;
  const show = () => { const h = +hue.value, l = +lum.value, off = Math.round(Math.hypot(h / 1.1, (l - 100) / 1.0)); door.style.filter = `hue-rotate(${h}deg) brightness(${l}%)`; say(box, off < 2 ? 'Perfect match.' : off < 9 ? `So close. Still ${off}% off.` : `${off}% off. Keep going.`); return off; };
  for (const i of [hue, lum]) i.addEventListener('input', () => { cancelAnimationFrame(raf); show(); });
  btn.addEventListener('click', () => { cancelAnimationFrame(raf); const a = +hue.value, b = +lum.value, t0 = performance.now(); const go = now => { const t = still ? 1 : Math.min(1, (now - t0) / 1100), e = 1 - (1 - t) ** 3; hue.value = a * (1 - e); lum.value = b + (100 - b) * e; show(); if (t < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); });
  show(); say(box, 'Match the door to the car.');
});

// Bumpers: drag it home, then it takes the car's color.
$$('[data-bumper]').forEach(box => {
  const b = $('.bumper', box), stage = $('.stage', box), btn = $('[data-auto]', box); let x, y, from = null, on;
  const place = () => { const f = Math.min(1, Math.hypot(x, y) / 13); b.style.transform = `translate(${x}%,${y}%) rotate(${f * 7}deg)`; };
  const off = () => { on = false; x = 1.5; y = 13; b.classList.remove('is-on'); place(); btn.textContent = 'Do it for me'; say(box, 'Drag the bumper back on.'); };
  const home = () => { on = true; x = y = 0; place(); b.classList.add('is-on'); btn.textContent = 'Knock it off again'; say(box, 'On, straight and painted to match.'); };
  b.addEventListener('pointerdown', e => { if (on || e.button) return; from = [e.clientX, e.clientY, x, y]; b.setPointerCapture(e.pointerId); b.classList.add('is-held'); });
  b.addEventListener('pointermove', e => { if (!from) return; const r = stage.getBoundingClientRect(); x = Math.max(-22, Math.min(8, from[2] + (e.clientX - from[0]) / r.width * 100)); y = Math.max(-14, Math.min(18, from[3] + (e.clientY - from[1]) / r.height * 100)); place(); });
  const drop = () => { if (!from) return; from = null; b.classList.remove('is-held'); Math.hypot(x, y) < 5 ? home() : say(box, 'Almost. Bring it up to the car.'); }; for (const v of ['pointerup', 'pointercancel']) b.addEventListener(v, drop);
  btn.addEventListener('click', () => on ? off() : home()); off();
});

// Collision: slide through a repair.
$$('[data-stages]').forEach(box => {
  const r = $('input', box), shots = $$('[data-shot]', box), tabs = $$('[data-go]', box);
  const show = () => { const v = +r.value, k = Math.round(v); shots.forEach((s, i) => { s.style.clipPath = i ? `inset(0 ${100 - Math.max(0, Math.min(1, v - i + 1)) * 100}% 0 0)` : ''; }); tabs.forEach((t, i) => t.toggleAttribute('data-on', i === k)); r.setAttribute('aria-valuetext', tabs[k].textContent); box.style.setProperty('--at', v / (shots.length - 1)); say(box, tabs[k].dataset.go); };
  let raf; const glide = to => { cancelAnimationFrame(raf); const a = +r.value, t0 = performance.now(); const go = now => { const t = still ? 1 : Math.min(1, (now - t0) / 650); r.value = a + (to - a) * (1 - (1 - t) ** 3); show(); if (t < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); };
  r.addEventListener('input', () => { cancelAnimationFrame(raf); show(); }); r.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); glide(Math.max(0, Math.min(shots.length - 1, Math.round(+r.value) + d))); } }); tabs.forEach((t, i) => t.addEventListener('click', () => glide(i))); show();
});

// Insurance: hand the paperwork over.
$$('[data-papers]').forEach(box => {
  const you = $('[data-you]', box), us = $('[data-us]', box), btn = $('[data-auto]', box), all = $$('[data-paper]', box);
  const move = (p, to) => { const a = p.getBoundingClientRect(); to.append(p); const b = p.getBoundingClientRect(); if (!still) p.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) rotate(var(--t))` }, { transform: `translate(${(a.left - b.left) * .4}px,${(a.top - b.top) * .4 - 46}px) rotate(-5deg)`, offset: .55 }, { transform: 'rotate(var(--t))' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)' }); };
  const sync = () => { const n = $$('[data-paper]', you).length; btn.textContent = n ? 'Hand it all over' : 'Start again'; say(box, n === all.length ? 'That’s a lot of paperwork.' : n ? `${n} left.` : 'All you do is drop off the car.'); };
  all.forEach(p => p.addEventListener('click', () => { move(p, p.parentElement === you ? us : you); sync(); p.focus({ preventScroll: true }); }));
  btn.addEventListener('click', () => { const list = $$('[data-paper]', you); if (!list.length) all.forEach(p => move(p, you)); else list.forEach((p, i) => setTimeout(() => { if (p.parentElement === you) move(p, us); sync(); }, still ? 0 : i * 130)); sync(); }); sync();
});

// Wrap & PPF: pick a color and the film rolls across the car; then add clear film and watch it catch the light.
$$('[data-wrap]').forEach(box => {
  const st = $('.stage', box), ppf = $('[data-ppf]', box), sheen = $('.ppf', st); let busy = false, cur = '';
  say(box, 'Pick a wrap color.');
  $$('[data-film]', box).forEach(b => b.addEventListener('click', () => {
    if (busy || b.dataset.film === cur) return; busy = true; cur = b.dataset.film;
    $$('[data-film]', box).forEach(x => x.setAttribute('aria-pressed', x === b));
    const im = new Image(); im.className = 'film'; im.alt = ''; im.src = `assets/img/paint-${cur}.webp?v=2`; st.insertBefore(im, sheen); st.classList.remove('is-ppf');
    const roll = () => requestAnimationFrame(() => requestAnimationFrame(() => im.classList.add('is-on')));
    im.decode ? im.decode().then(roll, roll) : roll();
    setTimeout(() => { $$('img.film', st).filter(x => x !== im).forEach(x => x.remove()); busy = false; say(box, 'Wrapped. Your paint is still under there.'); ppf.hidden = false; }, still ? 50 : 1350);
  }));
  ppf.addEventListener('click', () => { st.classList.remove('is-ppf'); void st.offsetWidth; st.classList.add('is-ppf'); say(box, 'Clear film on. Chips hit the film, not your paint.'); });
});
