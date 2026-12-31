(() => {
  const S = window.Stage; if (!S) return;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const ease = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const out = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const back = (t, k = 1.7) => { const u = clamp(t, 0, 1) - 1; return 1 + (k + 1) * u * u * u + k * u * u; };
  const bell = t => Math.sin(Math.PI * clamp(t, 0, 1));
  const seg = (s, a, b) => clamp((s - a) / (b - a || 1e-6), 0, 1);
  const hold = (s, a, b, d, e) => Math.min(seg(s, a, b), 1 - seg(s, d, e));
  const hash = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  let cache = new Map(), held = 0;
  function art(key, w, h, f, scale = 1) {
    const k = S.dpr * scale, id = key + '|' + Math.round(w * k) + 'x' + Math.round(h * k); let a = cache.get(id);
    if (a) { cache.delete(id); cache.set(id, a); return a; }
    a = document.createElement('canvas'); a.width = Math.max(1, Math.ceil(w * k)); a.height = Math.max(1, Math.ceil(h * k)); a.w = w; a.h = h;
    const g = a.getContext('2d'); g.scale(k, k); f(g); held += a.width * a.height;
    cache.set(id, a);
    while (held > Math.max(34e6, S.cv.width * S.cv.height * 4) && cache.size > 4) { const [k0, a0] = cache.entries().next().value; held -= a0.width * a0.height; a0.width = a0.height = 0; cache.delete(k0); }
    return a;
  }
  const stamp = (c, key, x, y, w, h, f) => c.drawImage(art(key, w, h, f), x, y, w, h);
  const flush = () => { cache.forEach(a => { a.width = a.height = 0; }); cache = new Map(); held = 0; };
  const sheets = {};
  function screen(id, paint) { const a = sheets[id] || (sheets[id] = document.createElement('canvas')); a.width = S.cv.width; a.height = S.cv.height; const g = a.getContext('2d'); g.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); if (paint) paint(g); return a; }
  const lay = (c, a, W, H) => c.drawImage(a, 0, 0, W, H);

  const face = (s, body) => body ? `${body === true ? 600 : body} ${s}px Sans, sans-serif` : `800 ${s}px Bricolage, sans-serif`;
  const RW = 0.6;
  function rupee(c, x, base, size, cap) {
    const top = -cap / size, t = 0.128; c.save(); c.translate(x, base); c.scale(size, size); c.strokeStyle = c.fillStyle; c.lineWidth = t; c.lineCap = 'butt'; c.lineJoin = 'miter';
    c.fillRect(0.02, top, 0.5, t); c.fillRect(0.02, top + 0.225, 0.5, t * 0.92);
    c.beginPath(); c.moveTo(0.04, top + t / 2); c.lineTo(0.17, top + t / 2); c.bezierCurveTo(0.5, top + t / 2, 0.5, top + 0.43, 0.17, top + 0.43); c.lineTo(0.02, top + 0.43); c.stroke();
    c.beginPath(); c.moveTo(0.02, top + 0.37); c.lineTo(0.21, top + 0.37); c.lineTo(0.55, 0); c.lineTo(0.35, 0); c.closePath(); c.fill(); c.restore();
  }
  const setFont = (c, size, o) => { c.font = face(size, o.body); if ('letterSpacing' in c) c.letterSpacing = (o.body ? 0 : (o.track === undefined ? -0.03 : o.track) * size) + 'px'; };
  function width(c, str, size, o = {}) { const rs = !o.body && str[0] === '₹'; setFont(c, size, o); const w = (rs ? RW * size : 0) + c.measureText(rs ? str.slice(1) : str).width; if ('letterSpacing' in c) c.letterSpacing = '0px'; return w; }
  function type(c, str, x, y, size, o = {}) {
    const w = width(c, str, size, o), rs = !o.body && str[0] === '₹'; let x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    c.fillStyle = o.col || '#15130F'; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; setFont(c, size, o);
    if (rs) { const cap = c.measureText('0').actualBoundingBoxAscent; rupee(c, x0, y, size, cap); setFont(c, size, o); x0 += RW * size; }
    c.fillText(rs ? str.slice(1) : str, x0, y); if ('letterSpacing' in c) c.letterSpacing = '0px'; return w;
  }
  function fit(c, str, w, max, o = {}) { let s = max; for (let i = 0; i < 6; i++) { const m = width(c, str, s, o); if (m <= w) break; s = Math.floor(s * w / m * 9.95) / 10; } return s; }
  let tape = null; const APPLE = /^Apple/.test(navigator.vendor), tall = {}, dot = y => { const k = window.devicePixelRatio || 1; return (Math.round(y * k) - 0.01) / k; };
  let grid = 1, gridK = 0; const unit = () => { if (APPLE) return 0; const k = window.devicePixelRatio || 1; if (k !== gridK) { gridK = k; grid = 1; const e = document.createElement('span'); e.textContent = 'x'; e.style.cssText = 'position:absolute;visibility:hidden;line-height:normal'; document.body.appendChild(e); for (let z = 9; z < 30 && grid === 1 && k !== 1; z++) { e.style.fontSize = z + 'px'; const h = e.getBoundingClientRect().height; if (Math.abs(h - Math.round(h)) > 0.01) grid = k; } e.remove(); } return grid; };
  function spots(el, how, skip) {
    const o = S.cv.getBoundingClientRect(), r = document.createRange(), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), c = tape || (tape = document.createElement('canvas').getContext('2d')), out = []; let n;
    while ((n = walk.nextNode())) {
      const e = n.parentElement, s = n.data; if (!/\S/.test(s) || (skip && e.closest(skip))) continue; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const z = parseFloat(cs.fontSize), gap = parseFloat(cs.letterSpacing) || 0, f = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const kind = cs.fontWeight + cs.fontFamily; if (!tall[kind]) { c.font = `${cs.fontWeight} 1000px ${cs.fontFamily}`; const m = c.measureText('Hx'); tall[kind] = [(m.fontBoundingBoxAscent || 950) / 1000, (m.fontBoundingBoxDescent || 250) / 1000]; } c.font = f; const m = c.measureText('Hx'), d = m.fontBoundingBoxDescent || z * 0.25, [A1, D1] = tall[kind], at = []; r.selectNodeContents(n); const lines = [...r.getClientRects()]; let row = '', x0 = 0, top = 0;
      for (let i = 0; i < s.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; if (!q || !q.width) continue; const u = unit(); if (!row || Math.abs(q.top - top) > 2) { row = ''; x0 = (lines.find(l => Math.abs(l.top - q.top) < 1 && Math.abs(l.left - q.left) < 1.5) || q).left; top = q.top; } row += s[i]; const w = c.measureText(s[i]).width; at[i] = { x: x0 - o.left + c.measureText(row).width - w + gap * (row.length - 1), w, v: (APPLE ? q.top + (q.height + (A1 - D1) * z) / 2 : Math.round(q.top * u + Math.round(A1 * z * u)) / u) - o.top, low: q.bottom - o.top }; }
      for (const p of s.matchAll(how)) { const A = at[p.index], Z = at[p.index + p[0].length - 1]; if (A && Z) out.push({ s: p[0], x: A.x, y: dot(A.v), v: A.v, low: A.low, w: Z.x + Z.w + gap - A.x, f, col: cs.color, z, d, gap, e }); }
    }
    return out;
  }
  function words(c, el, col) { if (!el) return; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (const p of Array.isArray(el) ? el : spots(el, /\S+/g)) { c.font = p.f; c.letterSpacing = p.gap + 'px'; c.fillStyle = col || p.col; c.fillText(p.s, p.x, p.y); } c.letterSpacing = '0px'; }

  function box(c, x, y, w, h, r) { r = Math.max(0, Math.min(r || 0, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function poly(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
  const inCircle = (c, x, y, r, f) => { c.save(); c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.clip(); f(c); c.restore(); };
  function bubble(c, x, y, text, o = {}) {
    const size = o.size || (S.W < 600 ? 15 : 17), bg = o.bg || '#15130F', ink = o.ink || '#F4F0E6'; c.font = face(size, true);
    const w = c.measureText(text).width + size * 1.7, h = size * 2.15, m = 8, side = o.side || 0, W = o.right || S.W; let bx, by, tail;
    if (side) { bx = clamp(side > 0 ? x + 11 : x - 11 - w, m, W - w - m); by = Math.max(m, y - h / 2); const e = side > 0 ? bx + 4 : bx + w - 4; tail = [[e, y - 6], [e, y + 6], [x, y + 3]]; }
    else { bx = clamp(x - w / 2, m, W - w - m); by = Math.max(m, y - h - 10); const e = clamp(x, bx + 18, bx + w - 18); tail = [[e - 7, by + h - 1], [e + 7, by + h - 1], [x, by + h + 9]]; }
    const k = o.pop === undefined ? 1 : Math.max(0.001, o.pop); c.save(); c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
    c.fillStyle = bg; box(c, bx, by, w, h, h / 2); c.fill(); poly(c, tail); c.fill();
    c.fillStyle = ink; c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = face(size, true); c.fillText(text, bx + size * 0.85, by + h / 2 + 1); c.textBaseline = 'alphabetic'; c.restore();
    return { x: bx, y: by, w, h };
  }

  function customer(c, x, y, h, move = 'idle', t = 0, dir = 1, pal) {
    const M = Hero.moves[move] || Hero.moves.idle, u = M.d ? clamp(t / M.d, 0, 1) : 0, q = M.d && t >= M.d ? Hero.moves.idle.f(0, t) : M.f(u, t);
    c.save(); c.translate(x, y); c.scale(h / 300 * dir, h / 300); Hero.draw(c, q, pal || S.HOTPAL); c.restore();
  }
  function me(c, x, y, h, move = 'idle', t = 0, fitName = 'tee', dir = 1, over) {
    const q = typeof move === 'string' ? Gurman.at(move, t, over) : move, k = h / 300; c.save(); c.translate(x, y); c.scale(k * dir, k); const r = Gurman.draw(c, q, fitName); c.restore();
    const at = p => p && { x: x + p.x * k * dir, y: y + (p.y - q.y) * k, a: p.a }; return { L: at(r.L), R: at(r.R), top: y + r.top * k };
  }
  const looks = () => S.sprites.length - 1, U = S.U;
  function person(c, i, x, y, h, o = {}) {
    const s = i.look ? i : S.sprites[i % looks()], K = h / 300, k = h / S.PH, tier = k > 1.25 ? 2 : k > 0.56 ? 1 : 0.5, pose = o.pose || 'stand', f = pose === 'walk' ? Math.floor((o.ph || 0) * S.FR) & 7 : 0, pic = S.im(s, o.mode || 'lit', pose, f, tier);
    if ((o.dir || 1) > 0) c.drawImage(pic, x - U.ox * K, y - U.oy * K, U.w * K, U.h * K); else { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(pic, -U.ox * K, -U.oy * K, U.w * K, U.h * K); c.restore(); }
  }
  let tones = {}; const tone = (name, pal) => { tones[name] = pal; paintTones(); };
  const paintTones = () => { for (const n in tones) S.sprites.forEach((s, i) => { if (!s.pal[n]) s.pal[n] = Object.assign({ arm2: '', sole: '' }, typeof tones[n] === 'function' ? tones[n](i) : tones[n]); }); };

  const pics = {};
  function load(name) {
    const p = pics[name] || (pics[name] = { pic: null, t: -1, asked: false, bad: 0 }); if (p.asked || p.bad && performance.now() - p.bad < 5000) return p;
    const url = 'img/' + name, here = x => { p.pic = x; p.t = S.clock; if (S.journey && S.journey.redraw) S.journey.redraw(); };
    const plain = () => { const im = new Image(); im.decoding = 'async'; im.onload = () => { if (window.createImageBitmap) createImageBitmap(im).then(here, () => here(im)); else here(im); }; im.onerror = () => { p.asked = false; p.bad = performance.now(); }; im.src = url; };
    p.asked = true; if (/^http/.test(location.protocol) && window.fetch && window.createImageBitmap) fetch(url).then(r => r.ok ? r.blob() : Promise.reject()).then(b => createImageBitmap(b)).then(here, plain); else plain();
    return p;
  }
  const has = name => !!load(name).pic;
  function photo(c, name, x, y, h, o = {}) {
    if (!has(name)) return 0; const p = pics[name], w = p.pic.width / p.pic.height * h, a = (o.alpha === undefined ? 1 : o.alpha) * (S.still ? 1 : clamp((S.clock - p.t) / 0.35, 0.02, 1)), g = c.globalAlpha;
    c.globalAlpha = g * a; c.drawImage(p.pic, x - w * (o.ax === undefined ? 0.5 : o.ax), y - h, w, h); c.globalAlpha = g; return w;
  }

  function hand(c, x, y, s, o = {}) {
    c.save(); c.translate(x, y); c.rotate(-0.42); c.scale(s, s); const f = (col, q) => { c.fillStyle = col; c.beginPath(); q(); c.fill(); }, palm = () => { c.moveTo(-13, 12); c.quadraticCurveTo(-13, -4, 0, -4); c.quadraticCurveTo(13, -4, 13, 12); c.lineTo(13, 62); c.quadraticCurveTo(36, 54, 44, 66); c.quadraticCurveTo(62, 64, 64, 82); c.lineTo(62, 120); c.quadraticCurveTo(60, 138, 46, 144); c.lineTo(0, 144); c.quadraticCurveTo(-10, 136, -18, 116); c.quadraticCurveTo(-40, 100, -44, 84); c.quadraticCurveTo(-42, 70, -28, 74); c.lineTo(-13, 86); c.closePath(); };
    const wrist = () => { if (!o.arm) return c.rect(0, 140, 46, 48); c.moveTo(0, 140); c.lineTo(46, 140); c.quadraticCurveTo(48, 300, 74, 640); c.lineTo(-20, 640); c.quadraticCurveTo(-2, 300, 0, 140); c.closePath(); };
    c.save(); c.translate(14, 12); f(o.shade || 'rgba(3,5,22,.38)', () => { palm(); wrist(); if (!o.arm) c.rect(-8, 184, 64, 30); }); c.restore(); f('#D79B6B', () => { palm(); wrist(); });
    c.strokeStyle = '#A86E42'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(13, 64); c.lineTo(13, 92); c.moveTo(30, 66); c.lineTo(31, 92); c.moveTo(47, 70); c.lineTo(47, 94); c.stroke();
    c.lineCap = 'butt'; for (const [dy, wd, col] of [[2.5, 12, '#8F98AC'], [0, 9, '#DDE1E5']]) { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.ellipse(23, 158 + dy, 26, 7, 0, 0.12, Math.PI - 0.12); c.stroke(); } if (!o.arm) f('#FBF4E4', () => c.rect(-8, 184, 64, 30)); c.restore();
  }

  function clipHalf(pts, mx, my, nx, ny) {
    const r = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], a = (p[0] - mx) * nx + (p[1] - my) * ny, b = (q[0] - mx) * nx + (q[1] - my) * ny; if (a <= 0) r.push(p); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); r.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return r;
  }
  function pageTurn(c, p, front, W, H, rear = '#E4DCCB') {
    if (p <= 0) return lay(c, front, W, H); if (p >= 1) return;
    const ang = lerp(0.62, 0.08, smooth(p)), nx = Math.cos(ang), ny = Math.sin(ang), far = W * nx + H * ny, d = far * (1 - p * 1.02), mx = nx * d, my = ny * d;
    const page = [[0, 0], [W, 0], [W, H], [0, H]], keep = clipHalf(page, mx, my, nx, ny), gone = clipHalf(page, mx, my, -nx, -ny);
    const curl = Math.min(90, (far - d) * 0.5);
    c.save(); poly(c, page); c.clip(); let g = c.createLinearGradient(mx, my, mx + nx * (30 + curl * 0.9), my + ny * (30 + curl * 0.9)); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; poly(c, gone); c.fill(); c.restore();
    if (keep.length > 2) { c.save(); poly(c, keep); c.clip(); lay(c, front, W, H); g = c.createLinearGradient(mx - nx * 60, my - ny * 60, mx, my); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.13)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
    const flap = gone.map(q => { const a = 2 * ((q[0] - mx) * nx + (q[1] - my) * ny); return [q[0] - a * nx, q[1] - a * ny]; }); if (flap.length < 3) return;
    c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 26 * S.dpr; c.shadowOffsetX = -8 * S.dpr * nx; poly(c, flap); c.fillStyle = rear; c.fill(); c.restore();
    c.save(); poly(c, flap); c.clip(); g = c.createLinearGradient(mx, my, mx - nx * Math.max(60, curl * 2.4), my - ny * Math.max(60, curl * 2.4)); g.addColorStop(0, 'rgba(60,40,20,.30)'); g.addColorStop(0.16, 'rgba(255,255,255,.35)'); g.addColorStop(0.5, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  }

  window.Kit = { TAU, clamp, lerp, smooth, ease, out, back, bell, seg, hold, hash, art, stamp, flush, screen, lay, face, width, type, fit, words, spots, dot, unit, box, poly, inCircle, bubble, hand, customer, me, person, looks, tone, paintTones, load, has, photo, pics, pageTurn, HOT: S.HOT, INK: S.INK, PAPER: S.PAPER };
  window.Worlds = { list: [], add(w) { this.list.push(w); } };
})();
