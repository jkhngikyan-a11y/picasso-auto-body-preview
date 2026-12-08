// The paint booth: the pointer sprays whichever color is picked, and only the car's painted panels take it.
(() => {
  const box = document.querySelector('[data-booth]'); if (!box) return;
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), pots = [...document.querySelectorAll('[data-pot]')], W = cv.width = innerWidth < 720 ? 1100 : 1800, H = cv.height = Math.round(W * 1201 / 1800), R = W * .062;
  const dab = document.createElement('canvas'), d = dab.getContext('2d'); dab.width = dab.height = Math.ceil(R * 2);
  const coats = {}; let color = 'red', last = null, run = 0, taken = false;
  const coat = n => coats[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(i, 0, 0, W, H); ok(coats[n].c = c); }; i.onerror = no; i.src = `assets/img/paint-${n}.webp?v=2`; });
  // one puff: a soft dot of mist with speckle, filled with the matching piece of the painted car
  const puff = (x, y, n) => {
    const c = coats[n]?.c; if (!c) return; const s = dab.width; d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, s, s);
    const m = d.createRadialGradient(R, R, 0, R, R, R); m.addColorStop(0, 'rgba(0,0,0,.5)'); m.addColorStop(.5, 'rgba(0,0,0,.28)'); m.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = m; d.fillRect(0, 0, s, s);
    d.fillStyle = 'rgba(0,0,0,.55)'; for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, r = R * Math.sqrt(Math.random()) * .98; d.fillRect(R + Math.cos(a) * r, R + Math.sin(a) * r, W / 900, W / 900); }
    d.globalCompositeOperation = 'source-in'; x = Math.round(x - R); y = Math.round(y - R); d.drawImage(c, -x, -y); g.drawImage(dab, x, y);
  };
  const line = (a, b, n) => { const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (R * .2))); for (let i = 1; i <= k; i++) puff(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k, n); };
  // a full coat, sprayed in passes from the tail to the hood; `until` stops it part way
  const spray = (n, until, ms) => { cancelAnimationFrame(run); const id = ++spray.id, at = t => { const x = .99 - t * .92, p = t * 17 % 1, u = Math.abs(p * 2 - 1); return [x * W, (.08 + u * .68) * H]; }; let t0 = 0, p = null; const step = now => { if (id !== spray.id) return; t0 ||= now; const t = Math.min(until, (now - t0) / ms), from = p ? p.t : 0; for (let s = from; s < t; s += .004) { const q = at(s); line(p ? p.q : q, q, n); p = { q, t: s + .004 }; } if (t < until) run = requestAnimationFrame(step); }; run = requestAnimationFrame(step); }; spray.id = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const full = n => coat(n).then(c => { if (n === color) { spray.id++; g.drawImage(c, 0, 0); } });
  coat('red').then(() => { if (still) full('red'); else if (!taken) spray('red', mouse ? .58 : 1, 3600); });
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointermove', e => { const p = pos(e); if (!taken) { taken = true; } if (last) line(last, p, color); last = p; }); cv.addEventListener('pointerdown', e => { last = pos(e); for (let i = 0; i < 4; i++) puff(...last, color); }); for (const n of ['pointerleave', 'pointercancel']) cv.addEventListener(n, () => { last = null; });
  pots.forEach(b => b.addEventListener('click', () => { color = b.dataset.pot; taken = true; pots.forEach(x => x.setAttribute('aria-pressed', x === b)); coat(color).then(() => { if (b.dataset.pot !== color) return; still ? full(color) : spray(color, 1, 2200); }); }));
})();
// Reviews: the buttons move one slide and wrap round; swiping works too.
document.querySelectorAll('[data-slides]').forEach(box => {
  const track = box.querySelector('.track'), slides = [...track.children], count = box.querySelector('.steps span'); let at = 0;
  const sync = () => { slides.forEach((s, k) => { s.inert = k !== at; }); count.textContent = `${at + 1} of ${slides.length}`; };
  box.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => track.scrollTo({ left: (at + +b.dataset.step + slides.length) % slides.length * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
  track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== at) { at = i; sync(); } }, { passive: true }); addEventListener('resize', () => track.scrollTo({ left: at * track.clientWidth, behavior: 'instant' })); sync();
});
document.querySelectorAll('.top details a').forEach(a => a.addEventListener('click', () => { a.closest('details').open = false; }));
// Estimate form: photos are shrunk in the browser, then everything goes to the address in data-estimate. With no address set, nothing is sent and the form says so.
document.querySelectorAll('[data-estimate]').forEach(f => {
  const pick = f.querySelector('[type=file]'), list = f.querySelector('.photos ul'), say = f.querySelector('.form__say'), btn = f.querySelector('.btn'); let shots = [];
  const tell = (t, bad) => { say.textContent = t; say.classList.toggle('is-bad', !!bad); };
  const small = async file => { try { const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const o = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); return new File([o], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }); } catch { return file; } };
  const draw = () => { list.replaceChildren(...shots.map((s, i) => { const li = document.createElement('li'), im = new Image(), x = document.createElement('button'); im.src = s.url; im.alt = `Photo ${i + 1}`; x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', `Remove photo ${i + 1}`); x.onclick = () => { URL.revokeObjectURL(s.url); shots = shots.filter(q => q !== s); draw(); pick.focus(); }; li.append(im, x); return li; })); };
  const add = async files => { const all = [...files].filter(q => q.type.startsWith('image/') || /\.hei[cf]$/i.test(q.name)), room = 6 - shots.length; tell(all.length < files.length ? 'Only photos can be added.' : all.length > room ? 'Six photos is the most you can add.' : '', true); const ready = await Promise.all(all.slice(0, room).map(small)); shots = [...shots, ...ready.map(file => ({ file, url: URL.createObjectURL(file) }))].slice(0, 6); draw(); };
  pick.addEventListener('change', () => { const q = [...pick.files]; pick.value = ''; add(q); });
  const zone = f.querySelector('.photos'); for (const v of ['dragover', 'dragleave', 'drop']) zone.addEventListener(v, e => { e.preventDefault(); zone.classList.toggle('is-over', v === 'dragover'); if (v === 'drop') add(e.dataTransfer.files); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); const miss = [...f.querySelectorAll('[required]')].filter(i => { const bad = !i.value.trim(); i.setAttribute('aria-invalid', bad); return bad; }); if (miss.length) { tell('Please fill in the marked boxes.', true); miss[0].focus(); return; }
    if (!f.dataset.estimate) { tell('This is a design preview, so nothing was sent. To reach the shop, call 818-994-4900.'); return; }
    const d = new FormData(f); d.append('_subject', 'New estimate request'); shots.forEach((s, i) => d.append(`photo${i + 1}`, s.file)); btn.disabled = true; tell('Sending…');
    try { const r = await fetch(f.dataset.estimate, { method: 'POST', body: d, headers: { Accept: 'application/json' } }); const j = await r.json(); if (!r.ok || String(j.success) !== 'true') throw 0; f.reset(); shots = []; draw(); tell('Got it. We’ll call you with your estimate.'); } catch { tell('That didn’t send. Please try again, or call 818-994-4900.', true); } btn.disabled = false;
  });
});
