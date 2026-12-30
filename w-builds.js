(() => {
  const S = window.Stage, K = window.Kit; if (!S || !K || !window.Worlds || !window.Gurman) return;
  const { seg, ease, out, back, bell, lerp, clamp, hash, smooth, TAU } = K, { sin, cos, PI, floor, max, min, abs, hypot } = Math;
  const I = '#15130F', Y = '#F7C531', P = '#FFFBEF', C = '#35B6E6', M = '#F0568C', R = '#E5432F', WH = '#FFFFFF', NAVY = '#2C2F55';
  const now = () => S.still ? 3 : S.clock, wait = () => performance.now() / 1000;
  let v = null, G = null, Z = 1, busy = false, snap = null, snapHad = false, focus = null;
  const told = [0, 0, 0, 0], tale = i => S.still ? 3 : told[i]; let led = false, toldAt = 0, waitAt = 0, stood = 0;
  function clocks(s, t) {
    const d = clamp(t - toldAt, 0, 0.1), r = wait() - waitAt, off = focus === null ? 9 : s - HOLD[focus], runs = led ? off < 9 && (stood > 8 || abs(off) < 0.05) : off > (told[focus] ? -0.1 : -0.015) && off < (focus === 3 ? 0.05 : 0.1); toldAt = t; waitAt += r;
    if (!S.still && (focus !== 1 || r > 1)) mg.t0 += r; 
    if (!runs) return; told[focus] += d; const half = led && arrived(focus, s) < 1;
    if (focus === 1 && half) { mg.idle += d; if (mg.auto !== null) mg.auto += d; }
    if (focus === 2) { if (ph.t0 === null) { if (!half) ph.t0 = told[2]; } else if (half) ph.t0 += d; }
  }

  const path = f => { const p = new Path2D(); f(p); return p; };
  const poly = pts => path(p => { pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); });
  const round = (x, y, w, h, r) => path(p => { p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); });
  const disc = (x, y, r) => path(p => { p.arc(x, y, r, 0, TAU); p.closePath(); });
  function ink(c, p, fill, lw = 3, heavy = 1) {
    c.lineJoin = c.lineCap = 'round'; c.fillStyle = c.strokeStyle = I; c.lineWidth = lw;
    if (heavy) { c.save(); c.translate(lw * 0.45 * heavy, lw * 0.62 * heavy); c.fill(p, 'evenodd'); c.stroke(p); c.restore(); }
    if (fill) { c.fillStyle = fill; c.fill(p, 'evenodd'); } c.stroke(p);
  }
  const line = (c, p, w, col = I) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
  const tube = (c, p, w, col, lw = 3) => { line(c, p, w + lw * 2, I); line(c, p, w, col); };
  function dash(c, x0, y0, x1, y1, w, col = I) { const dx = x1 - x0, dy = y1 - y0, d = hypot(dx, dy) || 1, nx = -dy / d * w / 2, ny = dx / d * w / 2, mx = lerp(x0, x1, 0.62), my = lerp(y0, y1, 0.62); c.fillStyle = col; c.beginPath(); c.moveTo(x0, y0); c.lineTo(mx + nx, my + ny); c.lineTo(x1, y1); c.lineTo(mx - nx, my - ny); c.closePath(); c.fill(); }
  function tone(c, x, y, w, h, cell, col, size) {
    c.fillStyle = col; c.beginPath(); let j = 0;
    for (let yy = y - cell; yy < y + h + cell; yy += cell * 0.5, j++) for (let xx = x - cell + (j & 1 ? cell * 0.5 : 0); xx < x + w + cell; xx += cell) { const r = clamp(size((xx - x) / w, (yy - y) / h), 0, 1) * cell * 0.52; if (r > 0.35) { c.moveTo(xx + r, yy); c.arc(xx, yy, r, 0, TAU); } }
    c.fill();
  }
  function rays(c, x, y, len, n, col, turn = 0, share = 0.5) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const a = turn + i / n * TAU, b = a + TAU / n * share; c.moveTo(x, y); c.lineTo(x + cos(a) * len, y + sin(a) * len); c.lineTo(x + cos(b) * len, y + sin(b) * len); c.closePath(); } c.fill(); }
  const burst = (x, y, rx, ry, n, seed = 1, deep = 0.72) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU - 0.2, k = i & 1 ? deep * (0.94 + 0.1 * hash(seed + i)) : 0.92 + 0.22 * hash(seed + i * 3); return [x + cos(a) * rx * k, y + sin(a) * ry * k]; }));
  function dots(c, x, y, w, h, p, cell, dx = 1, dy = -1, sharp) {
    const band = 0.34, L = abs(dx) + abs(dy), far = (xx, yy) => { const u = (xx - x) / w, q = (yy - y) / h; return ((dx > 0 ? u : 1 - u) * abs(dx) + (dy > 0 ? q : 1 - q) * abs(dy)) / L; }, s = hypot(dx / w, dy / h) / L, [sx, sy, rx, ry, edge] = sharp || [], mid = sharp ? far(sx, sy) : 0; c.beginPath(); let j = 0;
    for (let yy = y; yy < y + h + cell; yy += cell * 0.5, j++) for (let xx = x + (j & 1 ? cell * 0.5 : 0); xx < x + w + cell; xx += cell) {
      let d = far(xx, yy), k = 1; if (sharp) { const z = ((xx - sx) / rx) ** 2 + ((yy - sy) / ry) ** 2; if (z < 2) { const a = seg(z, 1, 2); d = lerp(mid + ((xx - sx) * 0.86 * dx + (yy - sy) * 0.5 * dy) * s, d, a); k = lerp(max(1, band / (edge * s)), 1, a); } }
      const r = clamp(((p * (1 + band) - d) / band - 0.5) * k + 0.5, 0, 1) * cell * 0.56; if (r > 0.3) { c.moveTo(xx + r, yy); c.arc(xx, yy, r, 0, TAU); }
    }
    c.clip();
  }

  const ABC = {
    R: [100, [[0, 4], [70, -2], [98, 22], [94, 62], [72, 82], [104, 142], [62, 146], [42, 94], [38, 94], [40, 144], [0, 140]], [[36, 32], [62, 30], [60, 58], [37, 60]]],
    I: [44, [[2, 0], [44, 4], [40, 144], [-2, 138]]],
    N: [104, [[0, 6], [40, -2], [70, 74], [66, 2], [106, 0], [100, 144], [64, 140], [34, 68], [38, 146], [0, 140]]],
    G: [100, [[100, 32], [66, 52], [60, 36], [43, 38], [39, 104], [62, 106], [63, 94], [50, 92], [52, 62], [104, 58], [98, 128], [70, 146], [24, 142], [0, 112], [4, 30], [30, 2], [76, -4]]],
    T: [98, [[0, 2], [100, -6], [98, 34], [68, 37], [64, 144], [27, 140], [31, 39], [2, 42]]],
    H: [100, [[0, 0], [38, 4], [36, 52], [62, 50], [60, 0], [100, 4], [96, 144], [60, 140], [62, 88], [36, 90], [38, 144], [2, 138]]],
    U: [100, [[0, 2], [38, -2], [40, 98], [60, 100], [62, 2], [102, -2], [98, 112], [76, 144], [24, 144], [2, 114]]],
    M: [124, [[-2, 142], [6, 0], [42, 0], [62, 54], [84, -2], [122, 4], [126, 144], [90, 140], [88, 68], [68, 112], [54, 112], [38, 66], [36, 144]]],
    P: [96, [[0, 2], [70, -2], [98, 24], [94, 74], [66, 94], [38, 94], [40, 144], [0, 140]], [[36, 32], [62, 30], [60, 60], [37, 62]]],
    W: [128, [[0, 0], [36, -2], [44, 78], [58, 30], [74, 30], [86, 78], [92, 0], [130, 2], [110, 144], [76, 142], [65, 88], [54, 142], [20, 144]]],
    E: [86, [[0, 0], [86, -4], [84, 32], [38, 34], [38, 54], [74, 52], [72, 86], [38, 86], [38, 108], [88, 106], [86, 144], [0, 140]]],
    '!': [44, [[2, -8], [48, -4], [36, 92], [14, 94]], null, [[8, 108], [42, 104], [44, 142], [10, 146]]],
    C: [94, [[96, 40], [62, 52], [57, 37], [42, 39], [38, 72], [43, 105], [58, 105], [64, 91], [98, 100], [82, 136], [50, 147], [16, 134], [0, 100], [-2, 44], [18, 10], [52, -4], [84, 8]]],
    A: [108, [[-2, 144], [32, 0], [76, -4], [111, 140], [72, 146], [67, 118], [41, 120], [36, 146]], [[46, 88], [62, 86], [54, 44]]],
    K: [102, [[0, 2], [38, -2], [38, 46], [66, -4], [106, 6], [70, 66], [106, 142], [62, 146], [40, 94], [39, 144], [-2, 140]]],
    L: [80, [[0, 0], [38, -4], [38, 107], [82, 103], [80, 144], [1, 147]]],
  };
  const LET = {}; for (const k in ABC) { const [w, a, b, d] = ABC[k]; LET[k] = { w, p: path(p => { for (const s of [a, b, d]) if (s) { s.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); } }) }; }
  const wordW = (str, gap = 9) => [...str].reduce((a, k) => a + LET[k].w + gap, -gap);
  function word(c, str, cx, cy, size, o = {}) {
    const k = size / 142, gap = o.gap === undefined ? 9 : o.gap, W = wordW(str, gap); let x = -W / 2; const n = str.length, D = o.deep === undefined ? 13 : o.deep; const all = [...str].map((ch, i) => { const L = LET[ch], mid = x + L.w / 2; x += L.w + gap; return { L, mid, i }; });
    c.save(); c.translate(cx, cy); c.rotate(o.rot || 0); c.scale(k, k); c.lineJoin = 'round';
    for (const pass of [0, 1]) for (const { L, mid, i } of all) {
      const e = o.each ? o.each(i) : [0, 0, 0, 1], u = n > 1 ? i / (n - 1) * 2 - 1 : 0, s = (e[3] === undefined ? 1 : e[3]) * (1 + (hash(i + 5) - 0.5) * 0.14); if (s < 0.02) continue;
      c.save(); c.translate(mid + e[0], (o.arc || 0) * (u * u - 0.5) + e[1]); c.rotate(u * (o.arc || 0) * 0.0042 + (hash(i * 7 + 2) - 0.5) * 0.12 + e[2]); c.scale(s, s); c.translate(-L.w / 2, -71);
      if (!pass) { c.fillStyle = c.strokeStyle = I; c.lineWidth = 13; for (let q = D; q >= 0; q -= 4) { c.save(); c.translate(q * 0.7, q); c.stroke(L.p); c.fill(L.p); c.restore(); } }
      else { c.fillStyle = o.col || Y; c.fill(L.p, 'evenodd'); if (o.dot) { c.save(); c.clip(L.p, 'evenodd'); tone(c, 0, 60, L.w, 90, 15, o.dot, (a, b) => b * 0.95); c.restore(); } }
      c.restore();
    }
    c.restore();
  }
  function numeral(c, str, x, y, size, col, o = {}) {
    c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.k || 1, o.k || 1); c.font = K.face(size); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; const w = o.lw || size * 0.16, d = o.deep === undefined ? size * 0.07 : o.deep;
    c.strokeStyle = c.fillStyle = I; c.lineWidth = w; for (let i = 3; i >= 0; i--) c.strokeText(str, d * i / 3 * 0.7, size * 0.36 + d * i / 3); c.fillStyle = col; c.fillText(str, 0, size * 0.36); c.restore();
  }

  const SKIN = Gurman.SKIN, SKIN2 = Gurman.SKIN2, HAIR = Gurman.HAIR, SHADE = '#C88B5B', WHITE = '#F3E7D8', LIP = '#B9604E', NOSTRIL = '#A0653F', IRIS = '#2A1710', NONE = 'rgba(0,0,0,0)', FC = Gurman.face;
  const ROLES = [SKIN, SHADE, SKIN2, NOSTRIL, HAIR, '#2C241E', LIP, '#5A1F1C', IRIS, WHITE, '#D3D8DC', '#878E95'], HAIR2 = ROLES[5], LIPIN = ROLES[7], rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), RGB = ROLES.map(rgbOf), known = {};
  const role = q => { if (known[q] !== undefined) return known[q]; let r = q; if (/^#[0-9a-f]{6}$/i.test(q)) { const a = rgbOf(q); let m = 46; RGB.forEach((b, i) => { const d = abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]); if (d < m) { m = d; r = ROLES[i]; } }); } return known[q] = r; };
  const canvas = (w, h) => { const a = document.createElement('canvas'); a.width = max(1, Math.ceil(w)); a.height = max(1, Math.ceil(h)); return a; };
  function tile(col, bg, cell, r, kind) {
    const s = 6, a = canvas(cell * s, cell * s), g = a.getContext('2d'); g.scale(s, s); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cell, cell); } g.fillStyle = g.strokeStyle = col;
    if (kind === 'line') { g.lineWidth = r; g.lineCap = 'square'; g.beginPath(); for (const d of [-cell, 0, cell]) { g.moveTo(d - 1, cell + 1); g.lineTo(d + cell + 1, -1); } g.stroke(); }
    else { g.beginPath(); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) { g.moveTo(x * cell + r, y * cell); g.arc(x * cell, y * cell, r, 0, TAU); } g.fill(); }
    const p = g.createPattern(a, 'repeat'); return { p, s, bg: bg || col, line: col };
  }
  function dye(g, map = {}, o = {}) {
    let soft = null, X0 = 0, Y0 = 0, X1 = 0, Y1 = 0; const own = o.fit ? JSON.stringify(o.fit) : '', base = g.getTransform ? g.getTransform() : null, fn = {}, unit = base ? hypot(base.a, base.b) : 1; let line = null;
    const ink2 = (q, thin) => { if (map[q] === undefined && !own.includes(q)) q = role(q); let m = o.only && !o.only.includes(q) ? NONE : map[q] === undefined ? q : map[q]; if (o.wire) { line = o.wire(q); } if (!thin) soft = null; if (m && m.p) { if (thin) return m.line || m.bg; soft = m.line; if (!base || !m.p.setTransform) return m.bg; m.p.setTransform(g.getTransform().invertSelf().multiplySelf(base).scaleSelf(1 / m.s, 1 / m.s)); return m.p; } return m; };
    const grow = (x, y) => { if (x < X0) X0 = x; if (x > X1) X1 = x; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y; };
    if (!o.wire) { fn.beginPath = () => { X0 = Y0 = 1e9; X1 = Y1 = -1e9; g.beginPath(); }; fn.moveTo = (x, y) => { grow(x, y); g.moveTo(x, y); }; fn.bezierCurveTo = (a, b, d, e, x, y) => { grow(x, y); g.bezierCurveTo(a, b, d, e, x, y); }; fn.fill = (...z) => { if (soft && X1 - X0 < 9 && Y1 - Y0 < 10) g.fillStyle = soft; g.fill(...z); }; }
    if (o.head) fn.scale = (x, y) => { if (x === y && abs(x - FC.r / 61.4) < 0.03) { g.translate(o.head.x || 0, o.head.y || 0); x = y = x * o.head.k; } g.scale(x, y); };
    if (o.wire) fn.fill = () => { g.fill(); if (line) { const m = g.getTransform(); g.lineWidth = line[1] * unit / (hypot(m.a, m.b) || 1); const f = g.fillStyle; g.strokeStyle = line[0]; g.stroke(); g.fillStyle = f; } };
    return new Proxy(g, { get(_, k) { if (fn[k]) return fn[k]; const q = g[k]; return typeof q === 'function' ? fn[k] = q.bind(g) : q; }, set(_, k, q) { g[k] = k === 'fillStyle' ? ink2(q) : k === 'strokeStyle' ? ink2(q, 1) : q; return true; } });
  }
  const HERO = { turban: { t: '#30335C', m: '#262849', d: '#12132A', l: '#454A80', p: '#0E0C10' }, kind: 'vest', top: '#FAB9CB', top2: '#EE8AAA', vest: '#30335C', vestd: '#1B1D3A', vest2: '#4A4F88', leg: '#3A3742', leg2: '#26242B', shoe: I, sole: I };
  const PRINT = { [SKIN]: '#E2A574', [SHADE]: tile('#B9743F', '#D8975F', 3.6, 1.12), [SKIN2]: '#A9663A' };
  const button = (g, col, line2, dot) => { K.poly(g, [[-7, -230.5], [0, -223], [7, -230.5], [5.6, -212], [0, -203], [-5.6, -212]]); g.fillStyle = col; g.fill(); g.strokeStyle = line2; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(1.6, -222.5); g.lineTo(1.4, -205); g.stroke(); g.fillStyle = dot; g.beginPath(); g.arc(-1.5, -215, 1.05, 0, TAU); g.arc(-1.5, -207.4, 1.05, 0, TAU); g.fill(); };
  function me(g, x, y, k, q, o = {}) {
    const d = dye(g, o.map || PRINT, o.fit ? o : Object.assign({ fit: HERO }, o)); g.save(); g.translate(x, y); g.scale(k, k); const F = o.fit || HERO; if (F.kind === 'vest') q = Object.assign({}, q, { prop: e => button(e, F.top, F.top2, WH) }); const r = Gurman.draw(d, q, F); g.restore();
    const at = p => ({ x: x + p.x * k, y: y + (p.y - q.y) * k, a: p.a, k }); return { L: at(r.L), R: at(r.R), top: y + r.top * k, k };
  }
  const nopen = new Proxy({}, { get: () => () => {}, set: () => true });
  function reach(q, side, x, y) {
    const a = 'a' + side, e = 'e' + side, at = p => Gurman.draw(nopen, p, HERO)[side]; q = Object.assign({}, q);
    for (let i = 0; i < 14; i++) {
      const o = at(q), dx = x - o.x, dy = y - o.y; if (hypot(dx, dy) < 0.05) break; const h = 0.01, p = at(Object.assign({}, q, { [a]: q[a] + h })), r = at(Object.assign({}, q, { [e]: q[e] + h }));
      const ax = (p.x - o.x) / h, ay = (p.y - o.y) / h, ex = (r.x - o.x) / h, ey = (r.y - o.y) / h, D = ax * ey - ay * ex; if (abs(D) < 1) { q[e] += 0.05; continue; }
      q[a] += clamp((dx * ey - dy * ex) / D, -0.35, 0.35); q[e] += clamp((ax * dy - ay * dx) / D, -0.35, 0.35);
    }
    return q;
  }
  function outline(f, W, H, r, paint, lw, col = I) {
    const w = Math.ceil(W * r), h = Math.ceil(H * r); for (const k of ['a', 'b']) { if (!f[k]) f[k] = canvas(w, h); else if (f[k].width !== w || f[k].height !== h) { f[k].width = w; f[k].height = h; } }
    const g = f.a.getContext('2d'), b = f.b.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(r, 0, 0, r, 0, 0); g.save(); paint(g); g.restore();
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, w, h); const q = lw * r;
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.drawImage(f.a, (cos(a) + 0.26) * q, (sin(a) + 0.38) * q); }
    b.globalCompositeOperation = 'source-in'; b.fillStyle = col; b.fillRect(0, 0, w, h); b.globalCompositeOperation = 'source-over'; b.drawImage(f.a, 0, 0); return f.b;
  }
  const figs = {};
  const OWN = { tell: 1, watch: 1 };
  function figure(c, id, x, y, w, h, t, paint, lw = 2.6, mark = '') {
    const f = figs[id] || (figs[id] = {}); if (OWN[id] && !S.still && !nobody) { if (busy && f.q !== undefined) f.lag = t - (f.q + 0.5) / 12; t -= f.lag || 0; }
    const q = S.still ? 0 : floor(t * 12), r = S.dpr * clamp(Math.ceil(Z * 2) / 2, 0.5, 1.5), key = [x | 0, y | 0, w | 0, h | 0, mark].join();
    if (f.key !== key || f.r < r || f.q !== q && !busy) { f.r = r; outline(f, w, h, r, g => { g.translate(-x, -y); f.out = paint(g, S.still ? t : q / 12); }, lw); f.key = key; f.q = q; f.box = [x, y, w, h]; f.fresh = solo; }
    c.drawImage(f.b, x, y, w, h); return f.out;
  }
  const FIST = [SKIN, SHADE, SKIN2];
  function hold(g, id, at, paint, lw) {
    const r = 17 * at.k, m = g.getTransform(), z = hypot(m.a, m.b), f = figs[id] || (figs[id] = {}), x = at.x - r - 4, y = at.y - r - 4, w = r * 2 + 8;
    g.drawImage(outline(f, w, w, z, q => { q.translate(-x, -y); q.beginPath(); q.arc(at.x, at.y, r, 0, TAU); q.clip(); paint(q); }, lw), x, y, w, w);
  }

  const PW0 = 440, PH0 = 500, STY = 5, cards = []; let cardAt = 1;
  const KC = 3.42, EX = 212, EY = 222;
  const SAME = () => Gurman.at('idle', 1, { bust: true, hip: 0.2, turn: 0.035, look: 0.3, ex: 0.22, ey: 0, smile: 0.85, brow: 0.3, blink: 0, talk: 0, sx: 1, sy: 1, aL: 0.17, aR: 0.17 });
  const print = (g, o) => me(g, EX, EY - FC.y * KC, KC, SAME(), o), tb = (t, m, d, p = I) => ({ t, m, d, l: t, p });
  const inked = (g, o, lw = 5, col = I, after) => { const f = {}, m = g.getTransform(), r = hypot(m.a, m.b); g.drawImage(outline(f, PW0, PH0, r, q => { print(q, o); if (after) after(q); }, lw, col), 0, 0, PW0, PH0); f.a.width = f.b.width = 1; };
  const shadeOver = (g, col, cell, f) => { g.save(); g.globalCompositeOperation = 'source-atop'; tone(g, 0, 0, PW0, PH0, cell, col, f); g.restore(); };
  function flower(g, x, y, r, col, mid2, leaf = '#1F8A5B') {
    for (const a of [-0.5, 1.1, 2.6, 3.9]) { g.save(); g.translate(x, y); g.rotate(a); const p = path(q => { q.moveTo(r * 0.5, 0); q.quadraticCurveTo(r * 1.1, -r * 0.55, r * 1.72, 0); q.quadraticCurveTo(r * 1.1, r * 0.55, r * 0.5, 0); }); ink(g, p, leaf, 3, 0); dash(g, r * 0.7, 0, r * 1.5, 0, 3.4, '#8FD9A8'); g.restore(); }
    for (const [n, R0, w, c2] of [[7, 0.78, 0.44, col], [6, 0.5, 0.36, mid2], [4, 0.24, 0.26, WH]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + n; ink(g, disc(x + cos(a) * r * R0, y + sin(a) * r * R0, r * w), c2, 2.6, 0); } ink(g, disc(x, y, r * 0.2), Y, 2.6, 0);
  }
  const DRAW = [
    g => {
      g.fillStyle = C; g.fillRect(0, 0, PW0, PH0); rays(g, -30, PH0 + 30, 900, 34, '#6FD0F2', 0.05); tone(g, 0, 0, PW0, PH0, 20, WH, (u, q) => 0.86 - hypot(1 - u, q) * 1.05);
      const cape = path(p => { p.moveTo(96, 408); p.bezierCurveTo(120, 380, 150, 372, 168, 366); p.lineTo(262, 366); p.bezierCurveTo(330, 384, 352, 340, 460, 300); p.lineTo(460, 520); p.lineTo(70, 520); p.closePath(); }); ink(g, cape, M, 6, 0); g.save(); g.clip(cape); tone(g, 300, 330, 160, 190, 13, '#B82A66', (u, q) => 0.15 + q * 0.85); g.restore(); line(g, path(p => { p.moveTo(322, 392); p.quadraticCurveTo(380, 384, 446, 350); p.moveTo(336, 440); p.quadraticCurveTo(392, 436, 446, 414); }), 4.5);
      inked(g, { map: { [SKIN]: '#EBB183', [SHADE]: tile('#C2703C', '#E39A63', 9, 2.9), [SKIN2]: '#B26536' }, fit: { turban: tb('#2E3F9E', '#24317E', I), kind: 'tee', top: Y, top2: '#E99A1C' } }, 5.5, I, q => { shadeOver(q, '#D9801A', 13, (u, z) => z > 0.76 ? (u - 0.62) * 2.4 : 0); shadeOver(q, '#7F9BFF', 13, (u, z) => z < 0.4 ? 0.62 - hypot(u - 0.36, z - 0.2) * 4 : 0); });
      ink(g, path(p => { p.moveTo(170, 424); p.lineTo(258, 424); p.lineTo(251, 484); p.quadraticCurveTo(214, 498, 177, 484); p.closePath(); }), WH, 4.5, 0.6); g.save(); g.translate(214, 456); g.scale(0.36, 0.36); g.translate(-50, -71); g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = I; g.stroke(LET.G.p); g.fillStyle = M; g.fill(LET.G.p, 'evenodd'); g.restore();
    },
    g => {
      g.fillStyle = I; g.fillRect(0, 0, PW0, PH0); g.save(); g.transform(1, -0.16, 0, 1, 0, 40); g.fillStyle = P; for (let i = -1; i < 9; i++) g.fillRect(0, i * 66, PW0, 30); g.restore(); g.fillStyle = I; K.poly(g, [[300, 0], [440, 0], [440, 500], [250, 500]]); g.fill();
      const hat = tile(I, P, 7.5, 2.7, 'line'), dk = tile(I, P, 6.4, 4.1, 'line'), map = { [SKIN]: P, [SHADE]: hat, [SKIN2]: I, [NOSTRIL]: I, [LIP]: '#5C574D',  [WHITE]: WH, [IRIS]: I, '#aaaaa1': P, '#aaaaa2': dk, '#aaaaa3': hat };
      const o = { map, fit: { turban: tb('#aaaaa1', '#aaaaa2', I), kind: 'suit', top: '#aaaaa1', top2: '#aaaaa2', shirt: WH, shirt2: '#aaaaa3', tie: I, tie2: I, satin: undefined } }; inked(g, o, 9, P); inked(g, o, 4.5);
    },
    g => {
      const B = '#1D57A0', L = '#DDEBFA', faint = '#3F78BE'; g.fillStyle = B; g.fillRect(0, 0, PW0, PH0); g.strokeStyle = faint; g.lineWidth = 1.2; g.beginPath(); for (let i = 20; i < 500; i += 22) { if (i < PW0) { g.moveTo(i, 0); g.lineTo(i, PH0); } g.moveTo(0, i); g.lineTo(PW0, i); } g.stroke();
      const thin = [SKIN, SHADE, SKIN2, NOSTRIL, IRIS, LIP, '#0000d1', '#0000d2'], hair = tile('#A9C9EE', '#17467F', 6, 1.7, 'line'), map = { [SKIN]: B, [SHADE]: tile('#5B93D6', B, 7, 1.5, 'line'), [SKIN2]: '#A9C9EE', [NOSTRIL]: L, [LIP]: '#7FAEE4', [WHITE]: '#17467F', [IRIS]: '#A9C9EE', [HAIR]: hair, [HAIR2]: NONE, '#0000d1': '#A9C9EE', '#0000d2': L, '#0000d3': B };
      print(g, { map, wire: q => thin.includes(q) || q === HAIR2 ? null : [L, 2.6], fit: { turban: { t: '#0000d3', m: '#0000d3', d: '#0000d1', l: L, p: HAIR }, kind: 'jacket', top: '#0000d3', top2: '#0000d3', tee: HAIR } });
      g.strokeStyle = L; g.lineWidth = 2; g.setLineDash([13, 8]); g.beginPath(); g.moveTo(EX + 4, 14); g.lineTo(EX + 4, 78); g.moveTo(8, EY); g.lineTo(92, EY); g.moveTo(336, EY); g.lineTo(432, EY); g.stroke(); g.setLineDash([]);
      const arrow = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); K.poly(g, [[0, 0], [15, -5], [15, 5]]); g.fillStyle = L; g.fill(); g.restore(); }; g.beginPath(); g.moveTo(396, 92); g.lineTo(396, 350); g.moveTo(330, 92); g.lineTo(412, 92); g.moveTo(290, 350); g.lineTo(412, 350); g.moveTo(108, 40); g.lineTo(322, 40); g.moveTo(108, 26); g.lineTo(108, 130); g.moveTo(322, 26); g.lineTo(322, 130); g.stroke(); arrow(396, 92, PI / 2); arrow(396, 350, -PI / 2); arrow(108, 40, 0); arrow(322, 40, PI);
      g.beginPath(); g.arc(46, 62, 26, 0, TAU); g.moveTo(58, 62); g.arc(46, 62, 12, 0, TAU); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.moveTo(46 + cos(a) * 26, 62 + sin(a) * 26); g.lineTo(46 + cos(a) * 35, 62 + sin(a) * 35); } g.lineWidth = 3; g.stroke();
    },
    null,
    g => {
      g.fillStyle = '#F29A2E'; g.fillRect(0, 0, PW0, PH0); g.fillStyle = Y; g.beginPath(); g.arc(352, 172, 60, 0, TAU); g.fill(); g.lineWidth = 4; g.strokeStyle = I; g.stroke(); g.fillStyle = '#FFE9A8'; g.beginPath(); g.arc(352, 172, 40, 0, TAU); g.fill();
      for (const [x, y, w2, h2, col] of [[60, 330, 150, 190, '#7A5BD0'], [380, 340, 150, 150, '#3F86D8'], [250, 350, 170, 120, '#5B49B8']]) { ink(g, poly([[x - w2, y + 40], [x, y - h2], [x + w2, y + 40]]), col, 4, 0); ink(g, poly([[x - w2 * 0.24, y - h2 * 0.71], [x, y - h2], [x + w2 * 0.24, y - h2 * 0.71], [x + w2 * 0.1, y - h2 * 0.62], [x, y - h2 * 0.74], [x - w2 * 0.1, y - h2 * 0.6]]), WH, 3, 0); }
      g.fillStyle = '#2FAE7A'; g.fillRect(0, 340, PW0, 170); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 340); g.lineTo(PW0, 340); g.stroke();
      const spots = tile(WH, '#E0327A', 23, 3.2), o = { map: { [SKIN]: '#E0A06E', [SHADE]: '#C47C48', [SKIN2]: '#A45D31', '#aaaab1': spots }, fit: { turban: tb('#aaaab1', '#C42568', '#7E1243'), kind: 'kurta', top: '#0F7C68', top2: '#0A5A4B', edge: '#0A5A4B', scarf: [Y, '#E0327A', '#2B3AA0'] } }; inked(g, o, 10.5, WH); inked(g, o, 5);
      flower(g, 62, 438, 44, '#E0327A', '#F7A6C4'); flower(g, 384, 442, 44, '#E5432F', '#FFB59E'); flower(g, 24, 372, 22, Y, '#FFE9A8'); flower(g, 420, 374, 22, Y, '#FFE9A8');
      const edge = (d, r, cols) => { const nx = 13, ny = 15, dot2 = (x, y, i) => { ink(g, disc(x, y, r), cols[i % cols.length], 2.6, 0); }; for (let i = 0; i <= nx; i++) { dot2(i / nx * PW0, d, i); dot2(i / nx * PW0, PH0 - d, i); } for (let i = 1; i < ny; i++) { dot2(d, i / ny * PH0, i); dot2(PW0 - d, i / ny * PH0, i); } }; edge(2, 20, ['#E5432F', Y]); edge(1, 9, [WH]);
    },
  ];
  let model = null;
  function sitter() { if (model) return model; const a = canvas(PW0, PH0), d2 = a.getContext('2d', { willReadFrequently: true }), pal = ['#EFB285', '#CE8551', I, WH, '#1F9ED6', '#146C97', '#0D3E57', M, '#A92A62', '#C75B4C'];
    print(d2, { map: { [SKIN]: pal[0], [SHADE]: pal[1], [SKIN2]: pal[1], [NOSTRIL]: pal[1], [LIP]: pal[9], [HAIR]: I, [WHITE]: WH, [IRIS]: I }, fit: { turban: tb(pal[4], pal[5], pal[6]), kind: 'jacket', top: M, top2: pal[8], tee: I } }); return model = { d2, pal }; }
  function pixels(g) {
    const q = 11, N = PW0 / q, L = Math.ceil(PH0 / q), { d2, pal } = sitter(); model = null;
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * q, y * q, w * q, h * q); }; ['#2B2A6B', '#4B3A9A', '#8E4CB4', '#D65BA0', '#FF8E7A', '#FFC76B'].forEach((k, i) => px(0, i * 5, N, 6, k)); px(5, 21, 7, 9, '#FFF1B0'); px(4, 22, 9, 7, '#FFF1B0'); px(3, 6, 6, 2, WH); px(4, 5, 3, 1, WH); px(30, 11, 8, 2, WH); px(33, 10, 3, 1, WH);
    for (let x = 0; x < N; x++) { const h2 = Math.round(4 + 3.2 * sin(x * 0.34 + 1) + 1.6 * sin(x * 0.9)); px(x, 32 - h2, 1, L, '#1F6E8C'); const h3 = Math.round(3 + 2 * sin(x * 0.24 + 4)); px(x, 39 - h3, 1, L, '#3FB56B'); px(x, 39 - h3, 1, 1, '#9BE37A'); }
    const D = d2.getImageData(0, 0, PW0, PH0).data, rgb = pal.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
    for (let y = 0; y < L; y++) for (let x = 0; x < N; x++) { const cnt = {}; let best = -1, bn = 0, no = 0; for (let i = 1; i < q; i += 2) for (let j = 1; j < q; j += 2) { const yy = y * q + j, xx = x * q + i; if (yy >= PH0) continue; const o = (yy * PW0 + xx) * 4; if (D[o + 3] < 128) { no++; continue; } let m = 1e9, k = 0; for (let n = 0; n < pal.length; n++) { const e = rgb[n], s = abs(D[o] - e[0]) + abs(D[o + 1] - e[1]) + abs(D[o + 2] - e[2]); if (s < m) { m = s; k = n; } } cnt[k] = (cnt[k] || 0) + (k === 3 ? 1.6 : 1); if (cnt[k] > bn) { bn = cnt[k]; best = k; } } if (best >= 0 && no < 13) px(x, y, 1, 1, pal[best]); }
    px(16, 16, 5, 4, pal[0]); px(22, 16, 3, 4, pal[0]); px(25, 16, 1, 4, pal[1]); for (const x of [17, 23]) { px(x, 18, 3, 1, I); px(x, 19, 1, 1, WH); px(x + 1, 19, 1, 1, I); px(x + 2, 19, 1, 1, WH); }
    g.fillStyle = 'rgba(21,19,15,.12)'; for (let x = 1; x <= N; x++) g.fillRect(x * q - 1.3, 0, 1.3, PH0); for (let y = 1; y <= L; y++) g.fillRect(0, y * q - 1.3, PW0, 1.3);
  }
  function card(n) { if (cards[n]) return cards[n]; const a = canvas(PW0 * cardAt, PH0 * cardAt), g = a.getContext('2d'); g.scale(cardAt, cardAt); (DRAW[n] || pixels)(g); return cards[n] = a; }

  const PH = { w: 624, h: 920, ex: 321, ey: 140, head: 204, body: 5.35, sx: 312, sy: 362 }; let winPose = null, winHalf = null;
  const AWARD = [[178, 612], [182, 600], [196, 592], [236, 584], [300, 584], [398, 579], [410, 573, 1], [428, 573], [437, 584], [434, 600], [422, 610], [380, 626], [371, 632, 1], [371, 641, 1], [436, 640], [447, 650], [444, 672], [441, 691, 1], [188, 689, 1], [184, 650]];
  function award(c, q, lw) {
    const k = q.k, at = pts => path(p => { pts.forEach((a, i) => { const [x, y] = q(a[0], a[1]); i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath(); });
    ink(c, at([[188, 688], [443, 690], [441, 733], [184, 732]]), Y, lw, 0.8); ink(c, at(AWARD.map(a => [a[0], a[1]])), WH, lw, 0);
    c.save(); c.clip(at(AWARD.map(a => [a[0], a[1]]))); const [gx, gy] = q(176, 574); tone(c, gx, gy, 274 * k, 118 * k, max(3, 11 * k), '#BFE4F5', (u, z) => z * 0.62 + u * 0.24 - 0.2); c.restore();
    const [tx, ty] = q(201, 625), [ux, uy] = q(201, 675), [bx, by] = q(314, 709); K.type(c, 'MASTERS\u2019', tx, ty, 37 * k, { track: 0.02 }); K.type(c, 'UNION', ux, uy, 46 * k, { track: 0.04 }); K.type(c, 'ONE DAY CHALLENGE', bx, by, 17.4 * k, { align: 'center', track: 0.02 }); K.type(c, 'WINNER', bx, by + 17 * k, 17 * k, { align: 'center', track: 0.12 });
  }
  const winArms = () => { if (winPose) return winPose; const u = px => (px - PH.sx) / PH.body, w2 = py => (py - PH.sy) / PH.body - 230; if (!winHalf) return winHalf = reach(Gurman.at('idle', 1, { hip: 0, turn: 0, look: 0.1, ex: 0.05, smile: 1, brow: 0.35, blink: 0, sx: 1, sy: 1, aL: 0.44, eL: -1.75, fL: 0.62, hL: 'fist', aR: 0.44, eR: -1.75, fR: 0.62, hR: 'fist', wL: 0, wR: 0 }), 'L', u(176), w2(742)); return winPose = reach(winHalf, 'R', u(452), w2(742)); };
  function winner(c, x, y, h, dpr2, part) {
    const k = h / PH.h, x0 = x - PH.w / 2 * k, y0 = y - h, kb = PH.body * k, q = (u, w2) => [x0 + u * k, y0 + w2 * k]; q.k = k;
    const [fx, fy] = q(PH.sx, PH.sy + 230 * PH.body), hk = PH.head / (2 * FC.r) / PH.body;
    while (!winPose) winArms();
    const dy = (PH.ey - PH.sy) / PH.body + 230 - 280.2 + 0, o = { head: { k: hk, x: (PH.ex - PH.sx) / PH.body, y: (PH.ey - PH.sy) / PH.body + 50.2 } }, lw = max(2.2, h * 0.0072), f = {}, W = v ? v.W : S.W, H = v ? v.H : S.H, draw2 = (g, more) => me(g, fx, fy, kb, winPose, Object.assign({}, o, more));
    if (part === 0) { c.drawImage(outline(f, W, H, dpr2, g => { draw2(g); }, lw), 0, 0, W, H); return; } if (part === 1) return award(c, q, max(2, h * 0.006)); const at = draw2(c, { only: [] });
    for (const z of [at.L, at.R]) { const r = 15 * kb, g2 = {}; c.drawImage(outline(g2, r * 2 + 8, r * 2 + 8, dpr2, g => { g.translate(-(z.x - r - 4), -(z.y - r - 4)); g.beginPath(); g.arc(z.x, z.y, r, 0, TAU); g.clip(); draw2(g, { only: FIST }); }, max(1.6, h * 0.0052)), z.x - r - 4, z.y - r - 4, r * 2 + 8, r * 2 + 8); }
  }

  const st = { n: 0, was: 4, at: -9, last: 0 };
  const nextStyle = () => { st.was = st.n; st.n = (st.n + 1) % STY; st.at = st.last = tale(0); };
  function sheet(c, n, x, y, w, rot, tip, lw = 3.4) {
    const h = w * PH0 / PW0, m = w * 0.033, X = w / 2 + m, Y1 = h / 2 + m; c.save(); c.translate(x, y); c.rotate(rot); ink(c, path(p => { p.moveTo(-X, -Y1); p.lineTo(X, -Y1); p.lineTo(X, Y1); if (tip) { const dx = tip[0] - x, dy = tip[1] - y, a = dx * cos(rot) + dy * sin(rot), b = max(Y1 + 2, dy * cos(rot) - dx * sin(rot)), e = tip[2] || 0, r0 = lerp(-0.02, 0.06, e) * w, l0 = lerp(-0.25, -0.12, e) * w; p.lineTo(r0, Y1); p.quadraticCurveTo(lerp((r0 + a) / 2, r0 - w * 0.04, e), lerp((Y1 + b) / 2, b + w * 0.03, e), a, b); p.quadraticCurveTo(lerp((l0 + a) / 2, l0 - w * 0.02, e), lerp((Y1 + b) / 2, lerp(Y1, b, 0.9), e), l0, Y1); } p.lineTo(-X, Y1); p.closePath(); }), WH, lw, 1.3); if (typeof n === 'number') c.drawImage(card(n), -w / 2, -h / 2, w, h); else n(c, w, h); c.restore(); }
  let tellPose = null, tellHalf = null; const tellArms = () => tellPose || (tellHalf ? tellPose = reach(tellHalf, 'R', 90, -198) : tellHalf = reach(Gurman.at('idle', 0, { bust: true, hip: 0, hL: 'fist', hR: 'open', aL: 0.5, eL: -2.2, aR: 0.7, eR: 1.2 }), 'L', 15, -190));
  function telling(t, pop) {
    while (!tellPose) tellArms();
    return Gurman.at('idle', t, { bust: true, look: 0.36, ex: 0.42, ey: -0.32 - 0.2 * pop, brow: 0.2 + 0.5 * pop, smile: 0.85, hip: 0, bend: 0, sx: 1, sy: 1 + 0.0025 * sin(t * 2.1), talk: 0.5 * max(0, sin(t * 11) * (0.55 + 0.45 * sin(t * 2.3))), turn: 0.03 + 0.022 * sin(t * 1.7), hL: 'fist', hR: 'open', aL: tellPose.aL, eL: tellPose.eL + 0.02 * sin(t * 2.1), aR: tellPose.aR + 0.05 * sin(t * 2.1) + 0.13 * pop, eR: tellPose.eR + 0.1 * sin(t * 2.7) + 0.14 * pop });
  }
  function mic(g, x, y, k, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); const q = k; ink(g, path(p => { p.moveTo(-4.2 * q, 18 * q); p.lineTo(-5.4 * q, -20 * q); p.lineTo(5.4 * q, -20 * q); p.lineTo(4.2 * q, 18 * q); p.quadraticCurveTo(0, 20.5 * q, -4.2 * q, 18 * q); p.closePath(); }), '#2B2930', 1.5 * q, 0.5); line(g, path(p => { p.moveTo(-2.2 * q, -16 * q); p.lineTo(-1.6 * q, 12 * q); }), 1.2 * q, '#6B6672');
    const ball = round(-9.6 * q, -43 * q, 19.2 * q, 21 * q, 9 * q); ink(g, ball, '#C9CDD2', 1.7 * q, 0.6); g.save(); g.clip(ball); g.lineWidth = 0.95 * q; g.strokeStyle = I; g.beginPath(); for (let i = -60; i < 60; i += 4.6) { g.moveTo((i - 24) * q, -56 * q); g.lineTo((i + 24) * q, -8 * q); g.moveTo((i + 24) * q, -56 * q); g.lineTo((i - 24) * q, -8 * q); } g.stroke(); g.strokeStyle = WH; g.lineWidth = 2.6 * q; g.lineCap = 'round'; g.beginPath(); g.arc(0, -32.5 * q, 6.4 * q, PI * 1.02, PI * 1.42); g.stroke(); g.restore();
    ink(g, round(-7.4 * q, -25 * q, 14.8 * q, 5 * q, 1.6 * q), Y, 1.4 * q, 0.3); g.restore();
  }
  function p1(c, w, h, a, t, on, u) {
    const { k, hx, hy, hk, cw, cx, cy } = a, ch = cw * PH0 / PW0;
    K.stamp(c, 'bd-p1', 0, 0, w, h, g => { g.fillStyle = Y; g.fillRect(0, 0, w, h); rays(g, hx + 32 * hk, hy + 50 * hk, w + h, 26, '#FBD55C', 0.06); tone(g, 0, h * 0.36, w, h * 0.64, 15, '#EE9F1E', (q, r) => r * 0.86 - 0.16 - q * 0.1); });
    if (on && !S.still && t - st.last > 2.6) nextStyle();
    const el = S.still ? 9 : t - st.at, kick = el < 0.5 ? sin(el * 22) * 0.045 * (1 - el / 0.5) : 0, rot = 0.05 + kick + 0.007 * sin(t * 1.7), n = st.n, fan = back(seg(u, 0.18, 0.92), 1.5), quit = nobody ? 0 : leave, z = lerp(0.8, 1, back(seg(u, 0, 0.84), 2)) * (1 - ease(seg(quit, 0, 0.52))), print2 = seg(u, 0.3, 0.97), pop = S.still ? 0.4 : el < 0.7 ? bell(el / 0.7) : 0;
    const bend = smooth(clamp((hy + 17.5 * hk - cy - ch / 2 - 6 * k) / (18 * k), 0, 1)), tx = hx + lerp(45, 30.5, bend) * hk, ty = hy + lerp(45, 17.5, bend) * hk;
    const x0 = hx - 108 * hk, y0 = hy - 52 * hk, f1q = seg(quit, 0.14, 1), low = lerp(f1q, ease(f1q), 0.6) * (h - y0 + 8); c.save(); c.translate(0, low);
    if (z > 0.02) { c.save(); c.translate(tx, ty); c.scale(z, z); c.translate(-tx, -ty);
    sheet(c, (n + 2) % STY, cx + 13 * k * fan, cy + 5 * k, cw, rot + 0.115 * fan); sheet(c, (n + 1) % STY, cx - 6 * k * fan, cy - 1 * k * fan, cw, rot - 0.115 * fan - kick * 2);
    sheet(c, (g, pw, ph2) => { const his = [-0.01 * pw, -0.045 * ph2, 0.215 * pw, 0.31 * ph2, 0.1 * pw];  g.fillStyle = P; g.fillRect(-pw / 2, -ph2 / 2, pw, ph2); const p = clamp(el / 0.55, 0, 1); if (print2 <= 0) return; g.save(); if (print2 < 1) dots(g, -pw / 2, -ph2 / 2, pw, ph2, print2, 17 * k, 1, -1, his); if (p < 1) g.drawImage(card(st.was), -pw / 2, -ph2 / 2, pw, ph2); g.save(); if (p < 1) dots(g, -pw / 2, -ph2 / 2, pw, ph2, p, 17 * k, 1, -1, his); g.drawImage(card(n), -pw / 2, -ph2 / 2, pw, ph2); g.restore(); g.restore(); }, cx, cy, cw, rot, [tx, ty, bend]);
    c.restore(); }
    if (quit < 1) figure(c, 'tell', x0, y0, min(w - x0 + 4, 232 * hk), h - y0 + 6, t, (g, tq) => {
      const q = telling(tq, pop), fy = hy - FC.y * hk, o = me(g, hx, fy, hk, q), m2 = 0.3; mic(g, o.L.x + 1.5 * hk, o.L.y, hk, m2);
      hold(g, 'tell-fist', o.L, e => me(e, hx, fy, hk, q, { only: FIST }), 1.4 * hk);
    }, max(2.6, 1.35 * hk), S.still ? '' : pop > 0 ? 'p' : ''); c.restore();
  }

  const mg = { order: [5, 2, 8, 1, 9, 4, 7, 3, 6], next: 1, hit: {}, bad: {}, auto: null, idle: 1e9, patience: 2.5, t0: 0, end: null, time: 0, look: [0, 0] }, STEP = 0.44; let pad = null, again = null;
  function deal() { let o; do { o = [1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 8; i > 0; i--) { const j = floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } } while (o[0] === 1 || o[4] === 5); Object.assign(mg, { order: o, next: 1, hit: {}, bad: {}, auto: null, idle: tale(1), end: null, time: 0 }); label(); }
  function label() { if (!pad) return; pad.forEach((b, i) => { const n = mg.order[i]; b.textContent = n; b.setAttribute('aria-label', n + (mg.hit[n] !== undefined ? ', done' : '')); }); again.hidden = mg.end === null; }
  const speak = words => { const e = document.getElementById('bd-say'); if (e) e.textContent = words; };
  function press(n, hand2) {
    if (mg.end !== null) { if (hand2 || !S.still && tale(1) - mg.end < 0.9) return true; deal(); mg.patience = 9; speak('New numbers. Find 1.'); if (S.still && S.journey) S.journey.redraw(); return true; }
    if (!hand2 && mg.auto !== null) { mg.auto = null; mg.hit = {}; mg.next = 1; }
    const t = tale(1), i = mg.order.indexOf(n); mg.idle = hand2 ? mg.idle : t; if (!hand2) mg.patience = 9; mg.look = [(i % 3) - 1, floor(i / 3)];
    if (mg.hit[n] !== undefined) return false; const good = n === mg.next;
    if (good) { if (n === 1) mg.t0 = wait(); mg.hit[n] = t; mg.next++; if (n === 9) { mg.end = t; mg.time = hand2 ? 8 * STEP : wait() - mg.t0; if (!hand2) speak(`All nine, in ${mg.time.toFixed(1)} seconds.`); } label(); } else { mg.bad[n] = t; if (!hand2) speak(`Not yet. Find ${mg.next}.`); }
    if (S.still && S.journey) S.journey.redraw(); return good;
  }
  let dud = -1, dudT = -9; function press2(i, e) { const was = dud, wasT = dudT, t = performance.now(), shown = mg.auto !== null; if (press(mg.order[i]) || shown) { dud = -1; return; } dud = i; dudT = t; if (was === i && t - wasT > 350 && t - wasT < 8000 && (e.detail || e.pointerType) && e.clientX > S.W * 2 / 3) { dud = -1; S.journey.onward(); } }
  function hand(c, x, y, k, down) {
    c.save(); c.translate(x, y); c.scale(k * (1 - 0.05 * down), k * (1 - 0.05 * down)); c.rotate(-0.42);
    K.stamp(c, 'bd-hand', -60, -20, 160, 420, g => {
      g.translate(60, 20); const skin = PRINT[SKIN];
      const palm = path(p => { p.moveTo(-9.5, 10); p.bezierCurveTo(-9.5, -4, 9.5, -4, 9.5, 10); p.lineTo(10, 50); p.bezierCurveTo(14, 41, 27, 42, 28, 53); p.bezierCurveTo(33, 45, 45, 48, 45, 59); p.bezierCurveTo(51, 53, 60, 58, 59, 68); p.lineTo(57, 104); p.bezierCurveTo(54, 122, 46, 130, 45, 144); p.lineTo(48, 390); p.lineTo(-2, 390); p.lineTo(2, 146); p.bezierCurveTo(0, 130, -12, 122, -22, 106); p.lineTo(-40, 76); p.bezierCurveTo(-45, 64, -31, 57, -24, 66); p.lineTo(-10, 82); p.closePath(); });
      ink(g, palm, skin, 4, 1.2); g.save(); g.clip(palm); tone(g, 22, 40, 40, 360, 7.4, '#B06A3B', q => q * 1.05); g.restore();
      line(g, path(p => { p.moveTo(11, 52); p.lineTo(11, 72); p.moveTo(28.5, 55); p.lineTo(28, 74); p.moveTo(45, 61); p.lineTo(44, 78); p.moveTo(-10, 82); p.quadraticCurveTo(-4, 90, 2, 92); }), 3.2); line(g, path(p => { p.moveTo(-4, 11); p.quadraticCurveTo(0, 7, 4, 11); }), 2);
      const kada = path(p => { p.ellipse(23, 158, 27, 8, 0.02, 0, PI); }); line(g, kada, 13); line(g, kada, 7, '#DDE1E5');
    }); c.restore();
  }
  function stopwatch(c, x, y, r, turn, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot); ink(c, round(-r * 0.17, -r * 1.36, r * 0.34, r * 0.3, 3), Y, 3); ink(c, round(-r * 0.1, -r * 1.14, r * 0.2, r * 0.2, 1), '#C9CDD2', 2.6, 0); c.save(); c.rotate(0.7); ink(c, round(-r * 0.09, -r * 1.2, r * 0.18, r * 0.22, 2), Y, 2.6, 0); c.restore();
    ink(c, disc(0, 0, r), Y, 3.4, 1.4); ink(c, disc(0, 0, r * 0.8), WH, 2.6, 0); if (turn > 0) { c.fillStyle = C; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.76, -PI / 2, -PI / 2 + min(turn, 0.9999) * TAU); c.closePath(); c.fill(); }
    c.strokeStyle = I; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = i % 3 ? 0.68 : 0.58; c.moveTo(sin(a) * r * 0.74, -cos(a) * r * 0.74); c.lineTo(sin(a) * r * q, -cos(a) * r * q); } c.stroke();
    c.save(); c.rotate(turn * TAU); K.poly(c, [[-3.6, r * 0.14], [0, -r * 0.7], [3.6, r * 0.14]]); c.fillStyle = I; c.fill(); c.restore(); c.fillStyle = I; c.beginPath(); c.arc(0, 0, r * 0.1, 0, TAU); c.fill(); c.fillStyle = Y; c.beginPath(); c.arc(0, 0, r * 0.045, 0, TAU); c.fill(); c.restore();
  }
  const cellAt = (a, i) => ({ x: a.X0 + (i % 3) * a.pitch, y: a.Y0 + floor(i / 3) * a.pitch, s: a.cell });
  const DEALT = [2, 5, 0, 7, 3, 8, 1, 6, 4]; let watchPose = null, away = false; const watchArm = (w, a) => { const { hx, hy, hk, wx, wy, wr } = a, fy = hy - FC.y * hk; if (!watchPose || watchPose.w !== w) { watchPose = reach(Gurman.at('idle', 0, { bust: true, aR: 0.9, eR: 1.6, hR: 'fist' }), 'R', (wx - 2 * hk - hx) / hk, (wy + wr + 1.5 * hk - fy) / hk); watchPose.w = w; } };
  const pink = (c, w, h, a) => K.stamp(c, 'bd-p2', 0, 0, w, h, g => { g.fillStyle = M; g.fillRect(0, 0, w, h); rays(g, a.hx, a.hy + 40 * a.hk, w + h, 22, '#F77BA6', 0.05); tone(g, 0, h * 0.35, w, h * 0.65, 14, '#C93A70', (q, z) => z * 0.8); });
  let solo = false;
  function p2(c, w, h, a, t, on, u) {
    const w0 = G.N.p2;
    const { k, hx, hy, hk, wx, wy, wr } = a;
    if (S.still && mg.end === null && mg.idle === 1e9) { for (let i = 1; i < 10; i++) mg.hit[i] = 0; mg.next = 10; mg.end = 0; mg.time = 8 * STEP; label(); }
    if (on && !S.still && mg.end === null) { if (mg.auto === null && t - mg.idle > mg.patience) { mg.auto = t; mg.hit = {}; mg.next = 1; } while (mg.auto !== null && mg.end === null && t >= mg.auto + 0.75 + (mg.next - 1) * STEP) press(mg.next, true); }
    const run = mg.end !== null ? mg.time : mg.auto !== null ? max(0, (mg.next > 1 ? t - mg.auto - 0.75 : 0)) : mg.next > 1 ? wait() - mg.t0 : 0, done = mg.end !== null, de = done ? (S.still ? 9 : t - mg.end) : 0;
    if (!solo) pink(c, w, h, a);
    const live = mg.next > 1 || mg.auto !== null, ex = done ? 0.1 : live ? mg.look[0] * 0.8 : 0.35 * sin(t * 0.8), ey = done ? 0 : live ? 0.5 + mg.look[1] * 0.2 : 0.55, up = max((1 - back(seg(u, 0.42, 0.98), 1.2)) * 152 * hk, under(w0, hx, hy - 47 * hk));
    if (up < 150 * hk && !away) { c.save(); c.translate(0, up); const x0 = hx - 58 * hk, y0 = min(hy - 51 * hk, wy - wr * 1.6);
    figure(c, 'watch', x0, y0, min(w - x0 + 4, wx + wr * 1.5 - x0), h - y0 - 20 * k, t, (g, tq) => {
      const fy = hy - FC.y * hk, b = tq % 4.6; watchArm(w, a);
      const q = Gurman.at('idle', tq, { bust: true, look: done ? 0.14 : 0.1 + ex * 0.22, ex, ey, brow: done ? 0.8 : 0.25, smile: done ? 1 : 0.6, hip: 0, turn: done ? 0.035 * sin(tq * 5) : 0.02 * sin(tq * 1.2), aR: watchPose.aR, eR: watchPose.eR + (done && !S.still ? 0.05 * sin(tq * 9) : 0), hR: 'fist', aL: 0, eL: 0, sx: 1, sy: 1 });
      const o = me(g, hx, fy, hk, q), rx = o.R.x - (wx - 2 * hk), ry = o.R.y - (wy + wr + 1.5 * hk); stopwatch(g, wx + rx, wy + ry, wr, run / 12, 0.1);
      hold(g, 'watch-fist', o.R, e => me(e, hx, fy, hk, q, { only: FIST }), 1.4 * hk);
    }, max(2.4, 1.35 * hk), [mg.next, done].join()); c.restore(); } if (solo) return;
    const bs = a.pitch * 3 - a.gap, m = a.m, bx = a.X0, by = a.Y0; ink(c, round(bx - m, by - m, bs + m * 2, bs + m * 2 + 4 * k, 7 * k), I, 3, 1.2);
    for (let i = 0; i < 9; i++) {
      const q = cellAt(a, i), s = q.s, d = u >= 1 ? 1 : seg(u, 0.1 + DEALT[i] * 0.062, 0.42 + DEALT[i] * 0.062); if (d < 1) { c.fillStyle = '#2E2B27'; K.box(c, q.x, q.y, s, s, 5 * k); c.fill(); }
    }
    for (let j = 0; j < 9; j++) {
      const i = u < 1 ? DEALT.indexOf(j) : j, n = mg.order[i], q = cellAt(a, i), hit = mg.hit[n] !== undefined, he = hit ? (S.still ? 9 : t - mg.hit[n]) : 0, be = mg.bad[n] !== undefined && !S.still ? t - mg.bad[n] : 9, sx = be < 0.4 ? sin(be * 60) * 6 * (1 - be / 0.4) : 0, dn = hit ? 1 : 0, s = q.s, lift = 7 * k * (1 - dn), col = hit ? [Y, C, WH][(n + (n > 4 ? 1 : 0)) % 3] : be < 0.4 ? R : P;
      const d = u >= 1 ? 1 : seg(u, 0.1 + j * 0.062, 0.42 + j * 0.062); if (d <= 0) continue; const e = 1 - out(d);
      c.save(); c.translate(q.x + s / 2 + sx + e * (w * 0.5 + s - i % 3 * s * 0.4), q.y + s / 2 + e * (h - q.y + s)); if (d < 1) { c.rotate(e * (1.1 + hash(i) * 0.9)); const z = 1 + 0.16 * bell(d); c.scale(z, z); } if (!hit) { c.fillStyle = '#B9B09A'; K.box(c, -s / 2, -s / 2 + 2 * k, s, s, 5 * k); c.fill(); }
      c.translate(0, -lift * 0.55); if (hit && he < 0.3) { const z = 0.8 + 0.2 * back(he / 0.3, 3); c.scale(z, z); } c.fillStyle = col; K.box(c, -s / 2, -s / 2, s, s - lift * 0.4, 5 * k); c.fill();
      if (hit) { c.save(); c.clip(); c.drawImage(K.art('bd-tile' + (col === WH ? 'w' : col === Y ? 'y' : 'c'), s, s, g => { if (col === WH) tone(g, 0, 0, s, s, 11, '#F9A8C5', (z, r) => z * 0.4 + r * 0.45); else tone(g, 0, 0, s, s, 11, col === Y ? '#FFE48A' : '#8FDBF6', (z, r) => 1 - (z + r) * 0.62); }), -s / 2, -s / 2, s, s); c.restore(); }
      if (hit) numeral(c, String(n), 0, 0, s * 0.68, col === WH ? M : WH, { rot: (hash(n) - 0.5) * 0.24, lw: s * 0.13 }); else K.type(c, String(n), 0, s * 0.68 * 0.355, s * 0.68, { align: 'center', col: be < 0.4 ? WH : I }); c.restore();
    }
    if (!S.still) for (let i = 0; i < 9; i++) {
      const n = mg.order[i], q = cellAt(a, i), s = q.s, he = mg.hit[n] === undefined ? 9 : t - mg.hit[n];
      if (he < 0.2) { const z = he / 0.2; for (let j = 0; j < 10; j++) { const an = j / 10 * TAU + n, r0 = s * (0.58 + 0.12 * out(z)), r1 = s * (0.8 + 0.2 * out(z)), y1 = q.y + s / 2 + sin(an) * r1; if (y1 < by - m) continue; dash(c, q.x + s / 2 + cos(an) * r1, y1, q.x + s / 2 + cos(an) * r0, q.y + s / 2 + sin(an) * r0, 11 * k * (1 - 0.55 * z)); } }
    }
    if (done) {
      const e = S.still ? 1 : back(clamp((de - 0.2) / 0.4, 0, 1), 2.4), cx = bx + bs / 2, cy = by + bs * 0.45; if (de > 0.2) { c.save(); c.translate(cx, cy); c.scale(e, e); c.rotate(-0.07 + 0.012 * sin(t * 2)); ink(c, burst(0, 0, bs * 0.58, bs * 0.35, 15, 4), Y, 4.5 * k, 1.8); ink(c, burst(0, 0, bs * 0.49, bs * 0.275, 15, 9), WH, 0.01, 0); numeral(c, mg.time.toFixed(1) + 's', 0, 0, bs * 0.31, M, { lw: bs * 0.044, deep: bs * 0.027 }); c.restore(); }
    }
    if (mg.auto !== null && !S.still) {
      const z = (t - mg.auto - 0.75) / STEP, home = { x: w + 60 * k, y: h + 90 * k }, mid = i => { const q = cellAt(a, mg.order.indexOf(clamp(i, 1, 9))); return { x: q.x + q.s * 0.56, y: q.y + q.s * 0.62 }; };
      let from, to, f; if (z < 0) { from = home; to = mid(1); f = out(clamp((t - mg.auto) / 0.65, 0, 1)); } else if (z >= 8) { from = mid(9); to = home; f = smooth((z - 8.4) / 1.6); } else { const i = floor(z); from = mid(i + 1); to = mid(i + 2); f = ease((z - i - 0.14) / 0.72); }
      if (z < 11) { const near = abs(z - Math.round(z)), down = z > -0.3 && z < 8.4 ? clamp(1 - near / 0.2, 0, 1) : 0; hand(c, lerp(from.x, to.x, f), lerp(from.y, to.y, f) - (1 - down) * 9 * k - bell(f) * 12 * k, k * 1.02, down); }
    }
  }

  const ph = { t0: null, down: 0, off: -9 }, RINGS = 3.4, HANG = 8.4, ROUND = 10; let callKey = null;
  const phase = t => S.still ? 5.4 : nobody || ph.t0 === null ? 1.2 : (t - ph.t0) % ROUND;
  function handset(c, k) { const p = path(q => { q.moveTo(-62, 16); q.bezierCurveTo(-70, -12, -56, -30, -34, -32); q.lineTo(34, -32); q.bezierCurveTo(56, -30, 70, -12, 62, 16); q.bezierCurveTo(56, 24, 34, 24, 29, 15); q.bezierCurveTo(26, 2, 22, -6, 12, -7); q.lineTo(-12, -7); q.bezierCurveTo(-22, -6, -26, 2, -29, 15); q.bezierCurveTo(-34, 24, -56, 24, -62, 16); q.closePath(); }); c.save(); c.scale(k, k); line(c, p, 5.4, WH); ink(c, p, '#2B2930', 2.4, 1); line(c, path(q => { q.moveTo(-52, -12); q.quadraticCurveTo(-46, -24, -32, -25); q.lineTo(10, -25); }), 3, WH); line(c, path(q => { q.moveTo(20, -25); q.lineTo(27, -25); }), 3, WH); c.restore(); }
  function telephone(c, k, press2, glow = 0) {
    const body = path(q => { q.moveTo(-38, -98); q.lineTo(38, -98); q.bezierCurveTo(52, -95, 60, -66, 79, -20); q.quadraticCurveTo(85, 0, 68, 2); q.lineTo(-68, 2); q.quadraticCurveTo(-85, 0, -79, -20); q.bezierCurveTo(-60, -66, -52, -95, -38, -98); q.closePath(); });
    c.save(); c.scale(k, k); for (const s of [-1, 1]) { ink(c, round(s * 56 - 11, -2, 22, 8, 3), '#57525E', 2, 0.4); ink(c, round(s * 31 - 9, -114, 18, 26, 4), '#2B2930', 2.2, 0.5); } line(c, body, 5.6, WH); ink(c, body, '#2B2930', 2.4, 1.2);
    c.save(); c.clip(body); c.drawImage(K.art('bd-phone', 170, 104, g => tone(g, 0, 0, 170, 104, 5.4, '#57525E', (u, r) => u * 1.0 - 0.42 + r * 0.12), 2), -85, -100, 170, 104); c.restore();
    line(c, path(q => { q.moveTo(-68, -20); q.bezierCurveTo(-55, -52, -48, -80, -37, -89); }), 3.4, WH); line(c, path(q => { q.moveTo(-70, -10); q.lineTo(-70.4, -9); }), 3.4, WH);
    const w2 = 104, h2 = 54, x = -w2 / 2, y = -76, D = 9, d = D * (1 - 0.8 * press2), foot = round(x - 5, y - 1, w2 + 10, h2 + D + 6, 12); c.fillStyle = '#0B0A09'; c.fill(foot); line(c, foot, 1.6, '#57525E');
    ink(c, round(x, y + D, w2, h2, 9), '#D8930F', 2.4, 0); ink(c, round(x, y + D - d, w2, h2, 9), glow > 0.5 ? '#FFE680' : Y, 2.4, 0); c.translate(0, y + D - d); line(c, path(q => { q.moveTo(x + 6, h2 * 0.42); q.lineTo(x + 6, 13); q.quadraticCurveTo(x + 6, 6, x + 13, 6); q.lineTo(x + w2 * 0.56, 6); }), 2.8, WH);
    word(c, 'CALL', 0.5, h2 * 0.53, 34, { col: WH, dot: '#F9A8C5', deep: 11 }); c.restore();
  }
  const drop = z => { z = clamp(z, 0, 1); if (z < 0.62) { const q = z / 0.62; return 1 - q * q; } const q = (z - 0.62) / 0.38; return 0.16 * 4 * q * (1 - q); };
  function p3(c, w, h, a, t, on, u) {
    const { k, px, py, q: pk, cx: cxh, cy: cyh, H0, rx, ry, rs } = a, p = phase(t), n1 = p - RINGS, n2 = p - HANG, talking = n1 > 0.24 && n2 < 0.3, rt = p % 1.5, ringing = n1 < 0.1 && rt < 1.0 && !S.still, rb = ringing ? 1 : 0, lift = smooth((n1 - 0.24) / 0.3) * (1 - smooth(n2 / 0.3));
    K.stamp(c, 'bd-p3', 0, 0, w, h, g => {
      g.fillStyle = C; g.fillRect(0, 0, w, h); rays(g, px, py - 60 * pk, w + h, 26, '#6FD0F2', 0.1); tone(g, 0, 0, w, h * 0.66, 15, '#1E93C2', (q, r) => 0.74 - r * 1.05 + q * 0.1);
    });
    const fall = drop(seg(u, 0.04, 0.8)), sq = u < 1 ? bell(seg(u, 0.52, 0.66)) * 0.09 : 0, hop = u < 1 ? bell(seg(u, 0.54, 0.96)) * 46 * k : 0, x = px + rb * sin(t * 71) * 2.6 * k, y = py - rb * abs(sin(t * 34)) * 4 * k - fall * (py + 40 * k), q0 = H0 / 300;
    const bye = smooth(seg(go, 0.01, DROP)), off = max(bye, 1 - smooth(seg(n1, 0.24, 0.5)), smooth(seg(n2, 0, 0.28))) , top3 = max(0, cyh - 1.2 * H0), duck = seg(go, DROP * 0.7, FALL[0]), rise = (1 - back(seg(u, 0.5, 1), 1.4)) * 190 * k + duck * duck * (a.table - top3 + 16 * k), idle = Hero.pose({ hip: 2 + 1.5 * sin(t * 2.4), lean: 0.1, head: 0.12, aN: 0.5, eN: 0.5, aF: 0.2, eF: 0.4, eye: t * 0.37 % 1 < 0.05 ? 0 : 1, smile: 0.35 }), jump = Hero.pose({ hip: -3, lean: 0.0, head: -0.06, aN: 1.1, eN: 1.0, aF: 0.9, eF: 1.0, smile: 0.95 }), grab = Hero.pose({ hip: 14, lean: 0.34, head: 0.05, aN: 1.05, eN: 0.12, aF: -0.4, smile: 0.6 }), held = Hero.pose({ hip: 2 + 1.5 * sin(t * 2.4), lean: 0.02, head: 0.03 * sin(t * 3), aN: 1.0, eN: 2.83, aF: -0.1 - 0.06 * sin(t * 2.2), eF: 0.4, smile: n1 > 1.0 && n1 < 2.6 ? 0.35 + 0.3 * abs(sin(t * 5)) : 0.95 });
    let pose = ringing ? Hero.mix(idle, jump, clamp(rt * 8, 0, 1) * clamp((1 - rt) * 5, 0, 1)) : idle; if (n1 >= 0) pose = n1 < 0.24 ? Hero.mix(idle, grab, smooth(n1 / 0.22)) : n2 < 0 ? Hero.mix(grab, held, back(clamp((n1 - 0.24) / 0.36, 0, 1), 1.2)) : n2 < 0.3 ? Hero.mix(held, grab, smooth(n2 / 0.28)) : Hero.mix(grab, idle, smooth((n2 - 0.3) / 0.3)); if (bye > 0) pose = Hero.mix(pose, idle, bye);
    c.save(); c.translate(0, rise); const x0 = cxh - 0.62 * H0, y0 = top3;
    const hs = u > 0.5 && duck < 1 && figure(c, 'pick', x0, y0, w - x0 + 6, py - 20 * k - y0, t, g => {
      g.save(); g.translate(cxh, cyh); g.scale(-q0, q0); Hero.draw(g, pose, S.HOTPAL);
      g.translate(0, pose.y + pose.hip - 118); g.rotate(pose.lean); g.translate(0, 118);
      const sx = 49 * sin(pose.aN), sy = -204 + 49 * cos(pose.aN), hx = sx + 49 * sin(pose.aN + pose.eN), hy = sy + 49 * cos(pose.aN + pose.eN);
      if (talking && !off) { g.save(); g.translate(hx - 5, hy - 19); g.rotate(1.2); g.scale(1, -1); handset(g, a.hs / q0); g.restore(); g.fillStyle = S.HOTPAL.skin2; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(hx - 3 + i * 3, hy - 16 + i * 7, 8, 4.3, 0.35, 0, TAU); g.fill(); } }
      g.restore(); const m = [cos(pose.lean) * hx - sin(pose.lean) * (hy + 118), sin(pose.lean) * hx + cos(pose.lean) * (hy + 118) - 118 + pose.hip + pose.y]; return [cxh - m[0] * q0, cyh + m[1] * q0];
    }, 3 * k, [talking, n1 > 0 && n1 < 0.7 || n2 > 0 ? floor(p * 30) : '', bye > 0 ? Math.ceil(bye * 9) : '', !off].join());
    c.restore(); const at3 = hs ? [hs[0], hs[1] + rise] : null, fly3 = talking && at3 && off > 0 && off < 1 ? { x: lerp(at3[0] + 5 * q0, x, off), y: lerp(at3[1] - 19 * q0, y - 114 * pk, off) - bell(off) * 30 * k, r: lerp(PI - 1.22, 0, off), s: lerp(a.hs, pk * 1.12, off) } : null;
    K.stamp(c, 'bd-p3b', 0, a.table - 12, w, h - a.table + 12, g => { g.translate(0, 12 - a.table);
      const ty = a.table; g.save(); K.poly(g, [[-20, ty], [w + 20, ty - 5 * k], [w + 20, h + 20], [-20, h + 20]]); g.clip(); g.fillStyle = M; g.fillRect(-20, ty - 10, w + 60, h); for (let i = -9; i < 10; i += 2) { g.fillStyle = P; K.poly(g, [[px + i * 21 * k, ty - 8], [px + (i + 1) * 21 * k, ty - 8], [px + (i + 1) * 46 * k, h + 9], [px + i * 46 * k, h + 9]]); g.fill(); } g.restore(); line(g, path(q => { q.moveTo(-20, ty); q.lineTo(w + 20, ty - 5 * k); }), 4.5);
    });
    if (talking && hs && off < 1) { const x0 = px + 74 * pk, y0 = py - 20 * pk, x1 = fly3 ? fly3.x + 52 * fly3.s * cos(fly3.r) : hs[0] - 8 * q0, y1 = fly3 ? fly3.y + 52 * fly3.s * sin(fly3.r) : hs[1] + 34 * q0, thin = 1 - seg(off, 0.55, 1), cord = path(z => { const N = 90; for (let i = 0; i <= N; i++) { const f = i / N, an = f * TAU * 11, sag = bell(f) * 26 * k, xx = lerp(x0, x1, f) + bell(f) * 26 * k + cos(an) * 6 * k, yy = lerp(y0, y1, f) + sag + sin(an) * 7 * k; i ? z.lineTo(xx, yy) : z.moveTo(xx, yy); } }); if (thin > 0) { line(c, cord, 7 * k * thin, WH); line(c, cord, 3.4 * k * thin); } }
    const down = S.still ? 0 : max(ph.down ? 1 : 0, 1 - smooth((t - ph.off) / 0.25)); c.save(); c.translate(x, y); c.scale(1 + sq, 1 - sq); c.rotate(rb * sin(t * 63) * 0.02 + fall * 0.18); telephone(c, pk, down, ringing && u >= 1 && floor(rt * 6) % 2 === 0 ? 1 : 0);
    if (!talking || off === 1) { c.translate(0, -114 * pk - rb * abs(sin(t * 30)) * 13 * k - hop); c.rotate(rb * sin(t * 47) * 0.11 + hop * 0.004); handset(c, pk * 1.12); } c.restore(); if (fly3) { c.save(); c.translate(fly3.x, fly3.y); c.rotate(fly3.r); handset(c, fly3.s); c.restore(); }
    const hush = n1 < 0.24 || n2 > 0.6 || u < 1, ring3 = hush ? 1 : back(seg(bye, 0.55, 1), 1.4); if (ring3 > 0) {
      const e = ringing ? back(clamp(rt / 0.16, 0, 1), 2.6) : 0.94, each = i => { const d = seg(u, 0.36 + i * 0.13, 0.56 + i * 0.13); return [ringing && u >= 1 ? sin(t * 50 + i * 2) * 4 : 0, ringing && u >= 1 ? cos(t * 57 + i) * 5 : 0, ringing && u >= 1 ? sin(t * 44 + i * 3) * 0.05 : (1 - d) * 0.7, d <= 0 ? 0 : lerp(2.6, 1, back(d, 1.2))]; }; word(c, 'RING', rx, ry, rs * ring3 * (u < 1 ? 1 : 0.9 + 0.1 * e), { rot: -0.1, arc: 22, col: Y, dot: WH, each, gap: 20 });
    }
    if (!hush && n1 > 0.6 && n2 < 0.1 && bye < 0.6) {
      const e = back(clamp((n1 - 0.6) / 0.35, 0, 1), 2) * (1 - smooth(n2 / 0.1 + 1)) * (1 - seg(bye, 0, 0.6)), ex = (hs ? hs[0] : cxh) - 34 * q0, ey = (hs ? hs[1] : cyh - 200 * q0) + 30 * q0, bw = rs * 1.02, bh = rs * 0.5, bx = rx - 6 * k, by = ry; c.save(); c.translate(ex, ey); c.scale(e, e); c.translate(-ex, -ey);
      const N = 17, zig = poly(Array.from({ length: N * 2 }, (_, i) => { const an = i / (N * 2) * TAU, r = i & 1 ? 0.84 : 1.02 + 0.08 * hash(i); return [bx + cos(an) * bw * r, by + sin(an) * bh * r]; })), sx = bx + bw * 0.56, sy = by + bh * 0.42, dx = ex - sx, dy = ey - sy, dl = hypot(dx, dy) || 1, bw2 = 19 * k, bolt = poly([[0, -0.75], [0.56, -0.66], [0.47, -0.04], [1, 0], [0.34, 1.02], [0.45, 0.3], [0, 0.62]].map(([m, n]) => [sx + dx * m - dy / dl * n * bw2, sy + dy * m + dx / dl * n * bw2])); ink(c, bolt, WH, 3.4 * k, 1.2); ink(c, zig, WH, 3.6 * k, 1.4); c.fillStyle = WH; K.poly(c, [[-0.2, -0.65], [0.13, -0.63], [0.17, 0], [0.13, 0.48], [-0.2, 0.52]].map(([m, n]) => [sx + dx * m - dy / dl * n * bw2, sy + dy * m + dx / dl * n * bw2])); c.fill();
      const say = 0.35 + 0.65 * max(0, sin(t * 1.3) * 0.6 + sin(t * 3.7) * 0.5); c.lineCap = 'round'; c.lineWidth = bw * 0.066; for (let i = 0; i < 13; i++) { const f = i - 6, hh = bh * (0.08 + 0.5 * (1 - abs(f) / 7.6) * say * (0.45 + 0.55 * abs(sin(t * 8.3 + i * 1.7)))); c.strokeStyle = i % 2 ? M : I; c.beginPath(); c.moveTo(bx + f * bw * 0.114, by - hh); c.lineTo(bx + f * bw * 0.114, by + hh); c.stroke(); } c.restore();
    }
  }

  let go = 0, nobody = false, back1 = false; const DROP = 0.09, FALL = [0.25, 0.35], DOOR = 0.57, THERE = 0.92;
  function grab(q, x, y) { const L = q.lean, dx = x - 86 * sin(L), dy = y - (q.hip - 118 - 86 * cos(L)), h = Math.acos(min(97.5, hypot(dx, dy)) / 98); q.aN = Math.atan2(dx, dy) + L - h; q.eN = 2 * h; return q; }
  const handOf = q => { const x = 49 * (sin(q.aN) + sin(q.aN + q.eN)), y = 49 * (cos(q.aN) + cos(q.aN + q.eN)) - 86, a = cos(q.lean), b = sin(q.lean); return [x * a - y * b, x * b + y * a + q.hip - 118]; };
  const running = n => grab(Hero.pose({ lean: 0.22, aF: 1.1 * sin(n), eF: 1.3, nx: 4 + 48 * sin(n), ny: -34 * max(0, cos(n)), fx: 4 - 48 * sin(n), fy: -34 * max(0, -cos(n)), smile: 0.9 }), 60, -168);
  const form = (yes, z) => K.art('bd-form' + yes, 100, 70, g => {
    g.translate(49, 34); ink(g, round(-44, -29, 88, 58, 5), WH, 3, 1.3); g.save(); g.clip(round(-42, -27, 84, 54, 4)); tone(g, -44, -29, 88, 58, 5.4, yes ? '#BFE4F5' : '#E9E2D0', (u, q) => q * 0.75 + u * 0.35 - 0.3); g.restore();
    line(g, round(-38.5, -23.5, 77, 47, 2.5), 2, yes ? C : '#A39C8E'); K.type(g, '\u20b9', -19, 14.5, 41, { align: 'center' });
    if (yes) { const m = path(p => { p.moveTo(9, 1); p.lineTo(14.5, 7.5); p.lineTo(26, -7.5); }); ink(g, disc(17, 0, 17), C, 2.8, 0.7); line(g, m, 8.4); line(g, m, 4.6, WH); } else { g.setLineDash([5.4, 5.05]); g.lineCap = 'butt'; g.strokeStyle = I; g.lineWidth = 3; g.stroke(disc(17, 0, 15)); g.setLineDash([]); }
  }, z);
  const paper = (c, yes, x, y, s, rot = 0, flat = 1) => { c.save(); c.translate(x, y); c.scale(1, flat); c.rotate(rot); c.scale(s, s); c.drawImage(form(yes, 1.3), -49, -34, 100, 70); c.restore(); };
  const thumb = (c, x, y, s) => { c.save(); c.translate(x, y); c.rotate(0.5); const p = path(q => q.ellipse(0, 0, 11 * s, 6.4 * s, 0, 0, TAU)); ink(c, p, S.HOTPAL.skin, 2.4 * s, 0.4); c.restore(); };

  const ld = { t0: null, u: -1, q: 0, spin: -9 }, T4 = { down: 0.56, tick: 0.85, full: 2.25, hit: 2.4, lift: 2.57, fly: 2.84, got: 3.22, calm: 4.9, swap: 7, end: 7.7 }, GRIP = [30, 20], SZ = 1.25;
  let act4 = null; const acts = () => act4 || (act4 = (() => { const p = Hero.pose; return {
    carry: grab(p({ lean: 0.03, aF: -0.15, eF: 0.3, smile: 0.5 }), 51, -166), wind: grab(p({ lean: -0.13, hip: 9, head: -0.06, nx: 18, fx: -18, aF: -0.6, eF: 0.5, smile: 0.6 }), 35, -187), slap: grab(p({ lean: 0.3, hip: 13, head: 0.04, nx: 40, fx: -24, aF: -0.9, eF: 0.4, smile: 0.7 }), 82, -132),
    wait: p({ lean: -0.03, head: -0.17, hip: 2, aN: -0.55, eN: 1.5, aF: 0.05, eF: 0.1, nx: 20, smile: 0.3 }), bump: p({ hip: -4, head: -0.1, lean: -0.14, aN: 0.18, eN: 2.35, aF: -0.9, eF: -1.1, nx: 24, ny: -12, fx: -20, fy: -16, oh: 1 }), squat: grab(p({ hip: 30, lean: 0.18, head: -0.1, nx: 22, fx: -20, aF: -1.1, eF: 0.2, smile: 0.7 }), 62, -150),
    air: grab(p({ hip: -4, lean: -0.04, head: -0.08, nx: 36, ny: -22, fx: -36, fy: -30, aF: -2.35, eF: -0.5, smile: 1 }), 54, -180), land: grab(p({ hip: 24, lean: 0.1, nx: 24, fx: -22, aF: -2.1, eF: -0.6, smile: 1 }), 54, -156), cheer: grab(p({ lean: -0.04, head: -0.05, aF: -2.35, eF: -0.5, smile: 1 }), 51, -168), proud: grab(p({ lean: -0.04, head: -0.04, aF: 0.05, eF: 0.1, smile: 0.95 }), 51, -168) }; })());
  const STORY = [[0, 'carry'], [0.24, 'wind'], [0.5, 'slap'], [0.64, 'slap'], [1.02, 'wait'], [2.4, 'wait'], [2.47, 'bump'], [2.62, 'bump'], [2.78, 'squat'], [2.94, 'squat'], [3.08, 'air'], [3.3, 'air'], [3.45, 'land'], [3.62, 'air'], [3.76, 'air'], [3.92, 'land'], [4.08, 'air'], [4.18, 'air'], [4.34, 'land'], [4.62, 'cheer'], [5.5, 'cheer'], [5.9, 'proud'], [7, 'proud'], [7.7, 'carry']], HOPS = [[2.41, 2.7, 22], [2.95, 3.44, 54], [3.5, 3.9, 42], [3.96, 4.3, 26]];
  const hopAt = u => HOPS.reduce((a, [p, q, h]) => u > p && u < q ? h * bell((u - p) / (q - p)) : a, 0);
  function customer4(u, t) {
    const A = acts(), idle = 1.2 + 1.2 * sin(t * 2.4), blink = t * 0.37 % 1 < 0.05 ? 0 : 1, calm = max(1 - seg(u, 0, 0.3), seg(u, 1, 1.4) * (1 - seg(u, 2.1, 2.38)), seg(u, 4.6, 5) * (1 - seg(u, 6.8, 7)), seg(u, 7.3, 7.7));  if (u < 0) return Object.assign({}, A.carry, { hip: idle, eye: blink });
    let i = 0; while (i < STORY.length - 2 && u >= STORY[i + 1][0]) i++; const [a, p] = STORY[i], [b, q] = STORY[i + 1], e = smooth((u - a) / (b - a)), r = Hero.mix(A[p], A[q], e); if (p === q || u > T4.end) { if (p !== 'bump') r.eye = blink; } r.hip += idle * calm;
    if (p === 'wait' && q === 'wait') r.ny = -13 * abs(sin(u * 6.1)); return r;
  }
  function stamper(c, k, sq) {
    c.scale(2 - sq, sq); ink(c, round(-20 * k, -104 * k, 40 * k, 14 * k, 4), '#57525E', 3.4 * k, 0.6); ink(c, path(p => { p.moveTo(-11 * k, -34 * k); p.bezierCurveTo(-13 * k, -56 * k, -29 * k, -58 * k, -27 * k, -77 * k); p.bezierCurveTo(-25 * k, -97 * k, 25 * k, -97 * k, 27 * k, -77 * k); p.bezierCurveTo(29 * k, -58 * k, 13 * k, -56 * k, 11 * k, -34 * k); p.closePath(); }), M, 4 * k, 1.2); line(c, path(p => { p.moveTo(-15 * k, -74 * k); p.quadraticCurveTo(-13 * k, -84 * k, -3 * k, -86 * k); }), 4.5 * k, WH);
    ink(c, round(-48 * k, -38 * k, 96 * k, 26 * k, 5), '#2B2930', 4 * k, 1); line(c, path(p => { p.moveTo(-38 * k, -29 * k); p.lineTo(-10 * k, -29 * k); }), 4 * k, '#6B6672'); ink(c, round(-42 * k, -13 * k, 84 * k, 12 * k, 2), C, 3.4 * k, 0.6);
  }
  function p4(c, w, h, a, t, on, arr) {
    const { k, X, V, sx, hx } = a, here2 = S.still || arr > 0.985; if (on && !S.still && here2) { if (ld.t0 === null) ld.t0 = t + 0.18; else if (t - ld.t0 > T4.end) ld.t0 = t; else if (ld.q && t - ld.t0 > T4.calm && t - ld.t0 < T4.swap) { ld.t0 = t - T4.swap; ld.q = 0; } }
    if (!nobody && !S.still && ld.t0 !== null) { if (here2) ld.u = min(t - ld.t0, T4.end); else ld.t0 = t - ld.u; } const own = S.still ? 1 : smooth(seg(go, THERE, 1)), stay = S.still ? 1 : smooth(seg(arr, 0.72, 0.985)), home = S.still ? 1 : smooth(seg(arr, 0.4, 0.97));
    const u = S.still ? 5.2 : nobody || ld.t0 === null ? -1 : min(t - ld.t0, T4.end), he = u - T4.hit, beat = clamp((u - T4.tick) / (T4.full - T4.tick), 0, 1) * 15, sweep = home * (u < T4.tick ? 0 : u > T4.calm && !S.still ? 1 - ease((u - T4.calm) / 0.5) : u >= T4.full ? 1 : (floor(beat) + smooth(beat % 1 * 2.4)) / 15), cx = X(86), desk = V(346);
    const shake = he > 0 && he < 0.35 && !S.still ? (1 - he / 0.35) * 6 * k * stay : 0; if (shake) c.translate(sin(t * 80) * shake * 0.5, abs(cos(t * 60)) * shake);
    K.stamp(c, 'bd-p4', -12, -12, w + 24, h + 24, g => { g.translate(12, 12); g.fillStyle = '#FFDF7A'; g.fillRect(-12, -12, w + 24, h + 24); rays(g, sx, V(338), w + h, 30, '#FFF1BE', 0.02); tone(g, 0, 0, w, h * 0.8, 15, Y, (q, r) => 0.62 - r * 0.9 - q * 0.42); });
    const cy = V(102), r = 82 * k, z0 = r / 112, tick = stay * (beat > 0 && beat < 15 ? 0.02 * (1 - beat % 1) * (floor(beat) % 2 ? 1 : -1) : he > 0 && he < 0.6 ? 0.08 * sin(he * 30) * (1 - he / 0.6) : 0), z = 1 - arr, swing = arr < 1 ? 1.3 * z * z * cos(arr * 9.5) : 0, nail = -60 * k; c.save(); c.translate(cx, nail); c.rotate(swing); c.translate(0, cy - nail); c.rotate(S.still ? 0 : tick);
    ink(c, disc(0, 0, r), NAVY, 4.5 * k, 1.6); ink(c, disc(0, 0, r * 0.84), WH, 3.4 * k, 0); if (sweep > 0) { c.fillStyle = C; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.81, -PI / 2, -PI / 2 + min(0.9999, sweep) * TAU); c.closePath(); c.fill(); c.save(); c.clip(); c.drawImage(K.art('bd-clk', r * 2, r * 2, g => tone(g, 0, 0, r * 2, r * 2, 11 * k, '#8FDBF6', (q, j) => 1.0 - j * 0.9)), -r, -r, r * 2, r * 2); c.restore(); }
    c.strokeStyle = I; c.lineCap = 'round'; for (let i = 2; i < 14; i++) { const an = i / 15 * TAU; if (i % 5 === 0) continue; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(sin(an) * r * 0.77, -cos(an) * r * 0.77); c.lineTo(sin(an) * r * 0.69, -cos(an) * r * 0.69); c.stroke(); }
    K.type(c, '5', r * 0.56, r * 0.44, 38 * z0, { align: 'center' }); K.type(c, '10', -r * 0.53, r * 0.44, 38 * z0, { align: 'center' });
    c.save(); c.rotate(sweep * TAU); ink(c, poly([[-6 * z0, r * 0.2], [-2.4 * z0, -r * 0.72], [2.4 * z0, -r * 0.72], [6 * z0, r * 0.2]]), I, 2, 0); c.restore(); ink(c, disc(0, 0, r * 0.085), Y, 3 * k, 0);
    const pop = u > T4.full && u < T4.full + 0.45 ? 1 + 0.4 * stay * bell((u - T4.full) / 0.45) : 1; c.save(); c.translate(0, -r * 0.47); c.scale(pop, pop); numeral(c, '15', 0, 0, 62 * z0, sweep >= 1 ? M : WH, { lw: 11 * z0, deep: 4 * z0 }); c.restore(); c.restore();
    if (he > 0 && he < 0.3 && !S.still) { const blowY = V(346), q = he / 0.3, f = 1 - (1 - q) * (1 - q); for (let i = 0; i < 7; i++) { const an = PI * (1.08 + i * 0.112), far4 = (i % 2 ? 0.86 : 1.12), e0 = 84 + 50 * f, e1 = e0 + 74 * far4 * (1 - q * q * 0.7), wd = 20 * k * own * Math.sqrt(1 - q), ca = cos(an), sa = sin(an) * 0.8; c.fillStyle = I; K.poly(c, [[sx + ca * e0 * k, blowY + sa * e0 * k], [sx + ca * e1 * k - sa * wd / 2, blowY + sa * e1 * k + ca * wd / 2], [sx + ca * e1 * k + sa * wd / 2, blowY + sa * e1 * k - ca * wd / 2]]); c.fill(); } }
    const push = (t - ld.spin) / 1.9, cw = cos(seg(arr, 0, 0.4) * (0.75 * sin(t * 0.55) + (push > 0 && push < 1 ? 2 * TAU * out(push) : 0)) + (1 - out(seg(arr, 0.05, 1))) * 2 * TAU), chy = V(334); c.save(); c.translate(cx, chy); c.scale((cw < 0 ? -1 : 1) * max(0.3, abs(cw)), 1); ink(c, round(-10 * k, -30 * k, 20 * k, 40 * k, 3), '#57525E', 3 * k, 0);
    for (const q of [-1, 1]) { const arm = path(p => { p.moveTo(q * 50 * k, -46 * k); p.lineTo(q * 72 * k, -46 * k); p.lineTo(q * 72 * k, 10 * k); }); line(c, arm, 19 * k); line(c, arm, 11 * k, '#57525E'); }
    const back2 = path(p => { p.moveTo(-54 * k, -26 * k); p.bezierCurveTo(-62 * k, -70 * k, -58 * k, -108 * k, -42 * k, -126 * k); p.quadraticCurveTo(0, -142 * k, 42 * k, -126 * k); p.bezierCurveTo(58 * k, -108 * k, 62 * k, -70 * k, 54 * k, -26 * k); p.quadraticCurveTo(0, -14 * k, -54 * k, -26 * k); p.closePath(); }); ink(c, back2, M, 4 * k, 1.4);
    line(c, path(p => { p.moveTo(-50 * k, -96 * k); p.quadraticCurveTo(0, -84 * k, 50 * k, -96 * k); p.moveTo(-55 * k, -62 * k); p.quadraticCurveTo(0, -48 * k, 55 * k, -62 * k); }), 3.2 * k); line(c, path(p => { p.moveTo(-38 * k, -110 * k); p.quadraticCurveTo(-20 * k, -122 * k, 2 * k, -122 * k); }), 5 * k, '#F9A8C5'); c.restore();
    const E = sx + 70 * k, T0 = V(318), T1 = V(374), T2 = V(393), top0 = V(300);
    K.stamp(c, 'bd-desk', -12, top0, w + 24, h - top0 + 30 * k, g => { g.translate(12, -top0); ink(g, poly([[-20, V(476)], [w + 20, V(473)], [w + 20, h + 60], [-20, h + 60]]), P, 4 * k, 0);
      const front = poly([[-20, T2 - 6 * k], [E - 9 * k, T2 - 6 * k], [E - 15 * k, h + 60], [-20, h + 60]]); ink(g, front, C, 4 * k, 1); g.save(); g.clip(front); tone(g, 0, T2, E, 100 * k, 12, '#1E93C2', (q, j) => 0.95 - j * 1.35); g.restore();
      const m1 = 13 * k, wd = (E - 15 * k - 3 * m1) / 2; for (const x0 of [m1, m1 * 2 + wd]) { ink(g, round(x0, V(412), wd, 80 * k, 4), C, 3.4 * k, 0.6); ink(g, round(x0 + wd / 2 - 19 * k, V(424), 38 * k, 11 * k, 5), Y, 3 * k, 0.4); }
      const plate = poly([[-20, T0], [E - 30 * k, T0], [E, T1], [-20, T1]]); g.fillStyle = P; g.fill(plate); g.save(); g.clip(plate); tone(g, 0, T0, E, T1 - T0, 9 * k, '#E6DDC6', (q, j) => 0.75 - j * 0.9); g.restore(); line(g, plate, 4 * k); const pad4 = (d, dx) => poly([[sx - 21 * k - 66 * k + d * 1.1, T0 + 5 * k + d], [sx - 21 * k + 60 * k - d * 0.7 + dx, T0 + 5 * k + d], [sx - 21 * k + 74 * k - d * 1.2 + dx, T1 - 5 * k - d], [sx - 21 * k - 72 * k + d * 1.1, T1 - 5 * k - d]]); ink(g, pad4(0, 0), NAVY, 3 * k, 0.5); line(g, pad4(4.5 * k, 0), 1.4 * k, '#6F76B8'); ink(g, poly([[-20, T1], [E, T1], [E, T2], [-20, T2]]), WH, 4 * k, 1); });
    { const x = X(29), y = V(360); line(c, path(p => { p.arc(x - 13 * k, y - 15 * k, 8 * k, 0, TAU); }), 10 * k); line(c, path(p => { p.arc(x - 13 * k, y - 15 * k, 8 * k, 0, TAU); }), 4.5 * k, WH); ink(c, round(x - 13 * k, y - 31 * k, 30 * k, 31 * k, 4 * k), WH, 3.4 * k, 1); c.fillStyle = C; c.fillRect(x - 11 * k, y - 21 * k, 26 * k, 8 * k); }
    const q0 = 1.074 * k, fy = V(503), sl = handOf(acts().slap), lies = { x: hx - sl[0] * q0 - GRIP[0] * SZ * k, y: fy + sl[1] * q0 - GRIP[1] * SZ * 0.6 * k }, onDesk = u >= T4.down && u < T4.fly, flat = he > 0 && he < 0.16 ? 0.44 : 0.6 + 0.06 * bell((u - T4.down) / 0.16), yes = he > 0.02 && u < T4.swap + 0.36 ? 1 : 0;
    if (onDesk && own > 0.97) paper(c, yes, lies.x, lies.y, SZ * k, 0, flat);
    const rest = V(206) - (1 - back(seg(arr, 0.12, 0.96), 2.6)) * 300 * k, wind = u > 1.95 && he < 0 ? smooth((u - 1.95) / 0.3) * 30 * k * stay : 0, fall = he > -0.1 ? own * (he < 0 ? ease((he + 0.1) / 0.1) : he < 0.17 ? 1 : 1 - back(clamp((he - 0.17) / 0.55, 0, 1), 2.6)) : 0, bob = S.still ? 0 : sin(t * 2.2) * 3 * k, sy = S.still || u > T4.end ? rest : lerp(rest - wind + bob, lies.y + 4 * k, u < 0 ? 0 : fall), top = -6 * k, neck = sy - 96 * k;
    const coil = path(p => { const N = 160, turns = 8; for (let i = 0; i <= N; i++) { const f = i / N, an = f * TAU * turns, x = sx + cos(an) * 18 * k, y = lerp(top, neck, f) + sin(an) * 7 * k; i ? p.lineTo(x, y) : p.moveTo(x, y); } }); line(c, coil, 9.5 * k); line(c, coil, 4 * k, '#C9CDD2'); c.save(); c.translate(sx, sy); stamper(c, k, he > 0 && he < 0.17 && !S.still ? 1 - 0.12 * own : 1); c.restore();
    if (he > 0 && he < 1.05 && stay > 0.03 && !S.still) { const size = min(60 * k, (E - 44 * k) / wordW('THUMP!') * 142), e = back(clamp(he / 0.16, 0, 1), 3), off = seg(he, 0.92, 1.05); word(c, 'THUMP!', E / 2 - 14 * k, V(450), size * e * (1 - off) * stay, { rot: -0.07, arc: 14, col: WH, dot: '#F9A8C5' }); }
    if (!nobody) desk4 = { u, he, lies, onDesk, flat, yes, q0, fy, shake };
  }
  let desk4 = null;
  function guest(c, w, h, a, t) {
    if (go < DOOR || !desk4) return; const { k, hx } = a, { u, he, lies, onDesk, flat: f0, yes, q0, fy, shake } = desk4; if (shake) c.translate(sin(t * 80) * shake * 0.5, abs(cos(t * 60)) * shake);
    const far = w + 64 * k, inn = seg(go, DOOR, THERE), own = smooth(seg(go, THERE, 1)), run = inn < 1, x1 = lerp(far, hx, out(inn) * 0.35 + inn * 0.65), n = (far - x1) / (27 * k) + 1, jump = run ? 11 * abs(sin(n)) : own * hopAt(S.still ? -1 : u), skid = seg(inn, 0.72, 0.9) * (1 - seg(inn, 0.9, 1)), face = back1 ? 1 - 2 * own : -1, dir = abs(face) < 0.14 ? (face < 0 ? -0.14 : 0.14) : face, x0 = x1 - 128 * q0, wb = 252 * q0, y0 = fy - 322 * q0, quick = u > 0 && u < 1.05 || he > 0 && u < 4.7 || u > T4.swap && u < T4.end;
    { const s1 = 1 - jump / 130; c.fillStyle = 'rgba(21,19,15,.2)'; c.beginPath(); c.ellipse(x1 - 2 * k, fy + 1 * k, 42 * q0 * s1, 7 * q0 * s1, 0, 0, TAU); c.fill(); }
    const o = figure(c, 'desk', x0, y0 - jump * k, wb, 336 * q0, t, (g, tq) => {
      let q; if (run) { q = Hero.mix(running(n), acts().carry, smooth(seg(inn, 0.8, 1))); q.lean -= 0.3 * skid; } else { q = customer4(S.still ? u : quick ? u : u < 0 ? u : min(tq - ld.t0, u), tq); if (own < 1) q = Hero.mix(acts().carry, q, own); } const H = handOf(q);
      g.save(); g.translate(x1, fy - jump * k); g.scale(dir * q0, q0); Hero.draw(g, q, S.HOTPAL); g.restore(); return { x: x1 + dir * H[0] * q0, y: fy + H[1] * q0 };
    }, 3 * k, [run ? 'r' + floor(n * 5) + back1 : quick ? floor(u * 30) : '', own > 0 && own < 1 ? floor(own * 12) : ''].join());
    const hand2 = { x: o.x, y: o.y - jump * k }, gx = dir * GRIP[0] * SZ * k, gy = GRIP[1] * SZ * k, held = { x: hand2.x + gx, y: hand2.y - gy };
    if (u < T4.down) { const flat = 1 - 0.4 * own * smooth(seg(u, 0.36, T4.down)); paper(c, 0, held.x, hand2.y - gy * flat, SZ * k, run ? 0.05 * sin(n) : lerp(-0.05, 0, seg(u, 0.3, 0.5)), flat); thumb(c, hand2.x - 2 * k, hand2.y - 1 * k, q0); }
    else if (onDesk) { if (own <= 0.97) { const f = own / 0.97; paper(c, yes, lerp(held.x, lies.x, f), lerp(held.y, lies.y, f), SZ * k, run ? 0.05 * sin(n) : 0, lerp(1, f0, f)); if (f < 0.35) thumb(c, hand2.x - 2 * k, hand2.y - 1 * k, q0); } }
    else if (u < T4.got) { const e = 1 - own * (1 - seg(u, T4.fly, T4.got)), f = smooth(e), x = lerp(lies.x, held.x, f), y = lerp(lies.y, held.y, f) - bell(e) * 40 * k; for (let i = -1; i < 2; i++) dash(c, x - (92 - 8 * abs(i)) * k, y + (i * 20 + 26 * (1 - e)) * k, x - 60 * k, y + i * 15 * k, 8 * k * bell(e)); paper(c, 1, x, y, SZ * k, 0.24 * sin(e * PI * 2) - 0.05 * e, lerp(0.6, 1, smooth(e * 1.8))); }
    else { const s1 = own * seg(u, T4.swap, T4.swap + 0.34), s2 = seg(u, T4.swap + 0.36, T4.end) && 1 - own * (1 - seg(u, T4.swap + 0.36, T4.end)), one = s2 <= 0, q = one ? 1 - s1 * s1 * 0.86 : 0.14 + 0.86 * back(s2, 1.6), px = lerp(held.x, x1 - 6 * k, one ? s1 * s1 : 1 - out(s2)), py = lerp(held.y, fy - 122 * q0, one ? s1 * s1 : 1 - out(s2)); paper(c, one ? 1 : 0, px, py, SZ * k * q, -0.05 + (one ? s1 * 0.5 : (1 - s2) * 0.5)); if (s1 === 0 || s2 > 0.7) thumb(c, hand2.x - 2 * k, hand2.y - 1 * k, q0); }
  }

  function f1(c, w, h) {
    c.fillStyle = C; c.fillRect(0, 0, w, h); K.stamp(c, 'bd-f1', 0, 0, w, h, g => { rays(g, w * 0.5, h * 0.55, w + h, 22, '#6FD0F2', 0.1); tone(g, 0, 0, w, h, 11, '#1E93C2', (u, q) => q * 0.85 - 0.12); const k = max(w * 0.62, h * 0.98) / (2 * FC.r), f = {}; g.drawImage(outline(f, w, h, S.dpr, q => me(q, w * 0.5, h * 0.5 - FC.y * k, k, Gurman.at('idle', 1, { bust: true, turn: 0, hip: 0, look: 0.3, ex: 0.5, ey: 0, smile: 0.9, brow: 0.4, blink: 0, sx: 1, sy: 1 })), 3), 0, 0, w, h); f.a.width = f.b.width = 1; });
  }
  function f1b(c, w, h, a, t) { K.stamp(c, 'bd-f1b', 0, 0, w, h, g => { g.fillStyle = M; g.fillRect(0, 0, w, h); rays(g, w / 2, h / 2, w + h, 20, '#F77BA6', 0.1); tone(g, 0, 0, w, h, 12, WH, (u, q) => q * 0.7 - 0.1); }); const s = min(w, h); mic(c, w * 0.47, h * 0.72, s / 66, 0.5 + 0.03 * sin(t * 2)); }
  function f2(c, w, h) { const n = max(3, Math.round(w / (h * 0.88))), cw = w / n; for (let i = 0; i < n; i++) { const a = card((i + 1) % STY), s = cw / h, hh = min(PH0, PW0 / s), ww = hh * s, z = cardAt; c.drawImage(a, ((PW0 - ww) / 2 - 6) * z, clamp((PH0 - hh) * 0.34, 0, PH0 - hh) * z, ww * z, hh * z, i * cw, 0, cw, h); if (i) { c.fillStyle = I; c.fillRect(i * cw - 2, 0, 4, h); } } }
  function f3(c, w, h, a, t) {
    K.stamp(c, 'bd-f3', 0, 0, w, h, g => { g.fillStyle = P; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const y = hash(i) * h, x = hash(i + 40) * w; dash(g, x + w * 0.5, y, x - w * 0.3, y, 2 + 7 * hash(i + 80), i % 3 ? '#8FDBF6' : I); } });
    const few = [[0.1, 0.17, 0.9, -0.1, 0.62], [0.55, 0.42, 1.12, 0.09, 0.8], [0.02, 0.63, 0.8, 0.14, 0.7], [0.62, 0.84, 1, -0.07, 0.66]], s0 = min(w / 350, h / 330) * 1.05, span = w + 150 * s0; for (const [x0, y0, z, r, sp] of few) { const x = w + 75 * s0 - ((x0 * span + t * 150 * s0 * sp) % span), y = y0 * h + 4 * sin(t * 2.6 + x0 * 9), s1 = s0 * z; for (const q of [-1, 0.2, 1.1]) dash(c, x + (150 - abs(q) * 26) * s1, y + q * 20 * s1, x + 52 * s1, y + q * 17 * s1, 7 * s1); paper(c, 0, x, y, s1, r + 0.05 * sin(t * 3 + x0 * 7)); }
    if (go > FALL[0] && go < DOOR && !nobody) runner(c, w, h, a, t);
  }
  function runner(c, w, h, a, t) {
    const H1 = min(h * 0.5, w * 0.56), q = H1 / 300, floor1 = H1 * 1.1, down = seg(go, FALL[0], FALL[1]), run = seg(go, FALL[1] - 0.01, DOOR), xa = w * 0.7, xb = -0.42 * H1, x = lerp(xa, xb, run * run * 0.35 + run * 0.65), n = (xa - x) / (27 * q) + 0.6, y = floor1 - (1 - down * down) * H1 * 1.25 - (run > 0 ? 11 * q * abs(sin(n)) : 0), dir = back1 ? 1 : -1, sq = down >= 1 ? bell(seg(run, 0, 0.16)) : 0;
    const bx = 92 * q, o = figure(c, 'run', x - bx * 1.25, y - 330 * q, bx * 2.5, 344 * q, t, g => { const air = Hero.pose({ lean: 0.05, nx: 26, ny: -26, fx: -20, fy: -12, aF: -2.2, eF: -0.4, smile: 0.9 }), p = down < 1 ? grab(air, 56, -190) : running(n); p.hip += 26 * sq; const H = handOf(p); g.translate(x, y); g.scale(dir * q, q); Hero.draw(g, p, S.HOTPAL); return [dir * H[0] * q, H[1] * q]; }, 2.6, floor(go * 90) + (back1 ? 'b' : ''));
    const s1 = SZ * 0.86 * q, hx = x + o[0], hy = y + o[1]; paper(c, back1 && desk4 && desk4.yes ? 1 : 0, hx + dir * GRIP[0] * s1, hy - GRIP[1] * s1, s1, 0.06 * sin(n)); thumb(c, hx - 1, hy, q);
  }
  function f4(c, w, h, a, t) {
    K.stamp(c, 'bd-f4', 0, 0, w, h, g => { g.fillStyle = Y; g.fillRect(0, 0, w, h); tone(g, 0, 0, w, h, 13, '#FFE48A', (u, q) => 1 - u * 0.8 - q * 0.2); g.fillStyle = NAVY; K.poly(g, [[w * 0.86, -2], [w + 2, -2], [w + 2, h + 2], [w * 0.6, h + 2]]); g.fill(); line(g, path(p => { p.moveTo(w * 0.86, -4); p.lineTo(w * 0.6, h + 4); }), 3.4); const k = min(w / 120, h / 150); ink(g, round(w * 0.36 - 27 * k, h * 0.42 - 34 * k, 54 * k, 68 * k, 7 * k), WH, 3.2, 1.2); word(g, 'CLICK', w * 0.42, h * 0.17, min(h * 0.17, w * 0.21), { rot: -0.08, arc: 8, col: M, dot: WH, deep: 11 }); });
    const k = min(w / 120, h / 150), d = S.still ? 1 : nobody ? 0 : click, x = w * 0.36, y = h * 0.42; ink(c, round(x - 12 * k, y - 21 * k, 24 * k, 42 * k, 4 * k), '#E4DCC9', 2.6, 0); ink(c, round(x - 12 * k, y + (d === 1 ? 0 : -21) * k, 24 * k, 21 * k, 4 * k), P, 2.6, 0); hand(c, x + 5 * k + (1 - d) * 9 * k, y + 5 * k + (1 - d) * 13 * k, k * 0.62, d);
  }
  let nightBad = false, dusk = 1, click = 0;
  function dark(c, w, h, a, t) {
    const f = dusk < 1 && !nightBad && (Worlds.marks || {}).night; let seen = false; if (f) { c.save(); c.fillStyle = '#12142B'; c.fillRect(0, 0, w, h); try { f(c, 0, 0, w, h, t); seen = true; } catch (e) { nightBad = true; } c.restore(); if (seen && dusk <= 0) return; }
    c.save(); if (seen) c.globalAlpha = dusk;
    K.stamp(c, 'bd-dark', 0, 0, w, h, g => { g.fillStyle = '#12142B'; g.fillRect(0, 0, w, h); tone(g, 0, h * 0.2, w, h * 0.8, 10, '#23275A', (u, q) => q * 0.8); for (let i = 0; i < 26; i++) { const row = floor(i / 9); K.person(g, floor(hash(i + 30) * 17), ((i % 9) + 0.5 * (row & 1) + hash(i) * 0.5 - 0.3) / 8.4 * w, h * (1.06 + row * 0.13), h * 0.46, { mode: 'bdink', dir: hash(i + 3) > 0.5 ? 1 : -1 }); } }); c.restore();
  }

  const HOLD = [0.25, 1.25, 2.25, 3.25], LEN = 3.56, TURN = 1 + HOLD[0]; let hang = 0;
  function lay(v0) {
    v = v0; snap = null; watchPose = null; clearShelf(); const { W, H, VH, pad: m, wide, short, bot } = v, b = w.beats, g = short ? 9 : 12;
    hang = wide && !short ? letters() * 1.75 : 0; for (const q of b) if (wide) { q.top = short ? VH * 0.05 : max(VH * 0.11, (bot - q.h - hang) * 0.4); }
    const y0 = wide ? (short ? 10 : 34) : 40, pw = wide ? W * (short ? 0.49 : 0.5) - m * (short ? 1 : 0.6) : W - 40, ph0 = bot - y0 - (wide ? 0 : 4), ax = wide ? W - m - pw / 2 : W / 2, ay = y0 + ph0 / 2;
    const p0w = pw * (wide ? 0.6 : 0.42), p0h = p0w * H / W, box = (x, y, bw, bh, f, o) => Object.assign({ x, y, w: bw, h: bh, f }, o), xB = pw + g, tall = p0h, dropH = max(76, p0h * (wide ? 0.55 : 0.42));
    const N = {}; N.p0 = box(0, 0, p0w, p0h, null); N.f1 = box(p0w + g, 0, pw - p0w - g, p0h * 0.56, f1); N.f1b = box(p0w + g, p0h * 0.56 + g, pw - p0w - g, p0h * 0.44 - g, f1b);
    N.p1 = box(0, tall + g, pw, ph0, p1, { i: 0 }); N.f2 = box(xB, 0, pw, dropH, f2); N.p2 = box(xB, dropH + g, pw, ph0, p2, { i: 1 }); N.p3 = box(xB, dropH + ph0 + g * 2, pw, ph0, p3, { i: 2 }); N.p4 = box(0, tall + ph0 + g * 2, pw, ph0, p4, { i: 3 });
    const yd = N.p4.y + ph0 + g, dw = wide ? pw * 0.62 : pw * 0.66, dh = wide ? ph0 * 0.36 : dw * (max(352, 396 * min(W / 390, VH / 640)) + 34) / W;  N.f4 = box(0, yd, pw - dw - g, dh, f4); N.d = box(pw - dw, yd, dw, dh, dark); const end = yd + dh; N.f3 = box(xB, N.p3.y + ph0 + g, pw, end - N.p3.y - ph0 - g, f3);
    const mg0 = short ? 14 : 20; G = { N, list: Object.values(N), page: { x: -mg0, y: -mg0, w: xB + pw + mg0 * 2, h: end + mg0 * 2 }, ax, ay, pw, ph: ph0, y0 };
    const free = b.map(q => wide ? 12 : max(0, q.top + q.h - y0 + 9)), A4 = [N.p1, N.p2, N.p3, N.p4];
    { const top = free[0], ah = ph0 - top, k = min(pw / 350, ah / 398), e = clamp((ah / k - 398) / 120, 0, 1), sp = clamp(pw / (350 * k), 1, 1.4), cw = lerp(194, 226, e) * k;
      N.p1.a = { k, hk: lerp(121, 134, e) * k / (2 * FC.r), hx: pw / 2 - 93 * k * sp, hy: ph0 - lerp(226, 246, e) * k, cw, cx: pw / 2 + lerp(61, 47, e) * k * sp, cy: top + lerp(13, 15, e) * k + cw * PH0 / PW0 / 2 }; }
    { const top = free[1], ah = ph0 - top, room = short ? 1.85 : lerp(1.85, 1.48, clamp((ah - 300) / 60, 0, 1)), mm = 9 * min(1, pw / 350), pitch = min((pw - 2 * mm - 18) / 3, (ah - 38) / (3 + room)), k = pitch / 101, gap = 7 * k, bs = pitch * 3 - gap, X0 = (pw - bs) / 2, hw = min((ah - 38 - pitch * 3) / 1.46, pitch * 1.3, (pw - 24 - X0 - bs * 0.31) / 1.86), Y0 = ph0 - 10 * k - mm - bs - 2 * k, hk = hw / (2 * FC.r), hy = Y0 - mm - 82 * 0.44 * hk - 3 * k, wr = hw * 0.47;
      N.p2.a = { k, pitch, cell: 94 * k, gap, m: mm, X0, Y0, hk, hx: X0 + bs * 0.31, hy, wr, wx: X0 + bs * 0.31 + hw * 0.5 + wr + hw * 0.36, wy: hy - hw * 0.02 }; }
    { const top = free[2], ah = ph0 - top, k = min(pw / 350, ah / 420), e = clamp((ah / k - 398) / 120, 0, 1), sp = clamp(pw / (350 * k), 1, 1.35), pk = lerp(1.66, 1.8, e) * k, py = ph0 - lerp(20, 30, e) * k, H0 = lerp(410, 450, e) * k;
      N.p3.a = { k, q: pk, px: pw / 2 - 34 * k * sp, py, table: py - 54 * pk, H0, cx: pw / 2 + 118 * k * sp, cy: top + 38 * k + H0, hs: pk * 0.8, rx: pw / 2 - 67 * k * sp, ry: top + lerp(60, 70, e) * k, rs: 58 * k * min(sp, 1.2) }; }
    { const k = min(pw / 350, (ph0 - free[3]) / 510), sp = clamp(pw / (350 * k), 1, 1.4); const X = u => pw / 2 + (u - 175) * k * sp, hx = X(286); N.p4.a = { k, X, V: u => ph0 - (510 - u) * k, hx, sx: hx - 104.6 * k }; }
    const at = (p, z, r, o) => Object.assign({ x: p.x + p.w / 2, y: p.y + p.h / 2, z, r, ax, ay }, o), tilt = wide ? 0.7 : 1;
    G.cam = [at(N.p1, 1, -0.018 * tilt), at(N.p2, 1, 0.014 * tilt), at(N.p3, 1, -0.02 * tilt), at(N.p4, 1, 0.016 * tilt)];
    const ez = wide ? 1 : 0.94; G.cam.push(wide ? { x: N.p4.x + pw / 2, y: end - ph0 / 2 + g, z: ez, r: -0.012, ax, ay } : { x: pw / 2 + (N.d.x + N.d.w / 2 - pw / 2) * 0.55, y: end + 6, z: ez, r: -0.02, ax: W / 2, ay: bot });
    const full = { x: p0w / 2, y: p0h / 2, z: W / p0w, r: 0, ax: W / 2, ay: H / 2 }, small = W / p0w * (wide ? 0.72 : 0.8), way = [Object.assign({ at: FL }, full), Object.assign({ at: 0.35 }, full, { z: small, r: -0.075, ay: wide ? VH * 0.5 : VH * 0.49 }), Object.assign({ at: 0.56 }, full, { z: small * 0.92, r: 0.035, ay: VH * 0.49 })];
    const all = { x: G.page.x + G.page.w / 2, y: G.page.y + G.page.h / 2, z: min(W * 0.94 / G.page.w, VH * 0.96 / G.page.h), r: 0.05, ax: W / 2, ay: VH / 2 }; if (wide) { const room = W * 0.985 - b[0].el.offsetLeft - b[0].el.offsetWidth - 14; all.z = room / G.page.w; all.ax = W * 0.985 - room / 2; all.y = G.page.y + VH * 0.47 / all.z; }
    G.all = all; if (wide && !short) way.push({ at: 0.76, x: G.page.x + G.page.w / 2, y: G.page.y + VH * 0.47 / all.z, z: all.z * 1.08, r: 0.045, ax: W * 0.55, ay: VH / 2 });
    G.way = [...way, Object.assign({ at: wide && !short ? 0.97 : 0.86 }, all), Object.assign({ at: TURN }, G.cam[0])]; G.inked = 0.4; for (let x = 0.84; x > 0.4; x -= 0.005) { const [hx, hy] = toScreen(along(G.way, x), N.p1.x + N.p1.a.hx, N.p1.y + N.p1.a.hy + 46 * N.p1.a.hk); if (hy > bot - 8 && (!wide || short || hy < bot + 170 && (hx < 330 || hx > W - 620))) { G.inked = x; break; } }
    G.lit = HOLD[3] + 0.04; for (let q = LEN - 0.07; q > G.lit; q -= 0.005) if (toScreen(camera(q), N.d.x + N.d.w / 2, N.d.y + N.d.h * (wide ? 0.5 : 0.43))[1] > bot - 6) { G.lit = q; break; }
    mark(); place();
  }
  const KS = ['x', 'y', 'r', 'ax', 'ay', 'z'];
  const mix = (a, b, e, dip = 0) => { const o = {}; for (const k of KS) o[k] = lerp(a[k], b[k], e); o.z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)) * (1 - dip * bell(e)); return o; };
  function along(W2, x) {
    let i = 0; while (i < W2.length - 2 && x > W2[i + 1].at) i++; const a = W2[i], b = W2[i + 1], p = W2[i - 1], n = W2[i + 2], h = b.at - a.at, e = clamp((x - a.at) / h, 0, 1), o = {}, f = (q, k) => k === 'z' ? Math.log(q.z) : q[k];
    for (const k of KS) { const A = f(a, k), B = f(b, k), s = (B - A) / h, turnAt = (d0, d1) => d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1), m0 = p ? turnAt((A - f(p, k)) / (a.at - p.at), s) : s * 0.4, m1 = n ? turnAt(s, (f(n, k) - B) / (n.at - b.at)) : s * 0.75, e2 = e * e, e3 = e2 * e; o[k] = (2 * e3 - 3 * e2 + 1) * A + (e3 - 2 * e2 + e) * h * m0 + (3 * e2 - 2 * e3) * B + (e3 - e2) * h * m1; }
    o.z = Math.exp(o.z); return o;
  }
  const toScreen = (q, x, y) => { const dx = (x - q.x) * q.z, dy = (y - q.y) * q.z, a = cos(q.r), b = sin(q.r); return [q.ax + dx * a - dy * b, q.ay + dx * b + dy * a]; };
  const toPage = (q, x, y) => { const dx = x - q.ax, dy = y - q.ay, a = cos(-q.r), b = sin(-q.r); return [q.x + (dx * a - dy * b) / q.z, q.y + (dx * b + dy * a) / q.z]; };
  function camera(s) {
    if (s < HOLD[0]) return along(G.way, 1 + s); const i = min(3, floor(s - HOLD[0])), e = i < 3 ? s - HOLD[i] : seg(s, HOLD[3], LEN), a = G.cam[i], b = G.cam[i + 1]; if (i === 3) return mix(a, b, 0.55 * e + 0.45 * e * e);
    const q = mix(a, b, e, v.wide ? 0.26 : 0.2), dx = b.x - a.x, dy = b.y - a.y, L = hypot(dx, dy) || 1, f = bell(e), bend = [0.11, -0.09, v.wide && !v.short ? -0.2 : 0.11][i] * L;  q.x -= dy / L * bend * f; q.y += dx / L * bend * f; q.r += [0.05, -0.035, -0.05][i] * f; return q;
  }
  let view = null; const under = (p, x, y) => { if (!view || v.wide || view.z < 0.7) return 0; const b = w.beats, low = max(b[1].top + b[1].h, b[2].top + b[2].h) + 8, q = toScreen(view, p.x + x, p.y + y); return max(0, (low - q[1]) / view.z); };
  const mark = () => { const d = G.N.d, q = G.cam[4], m = toScreen(q, d.x + d.w / 2, d.y + d.h / 2); (Worlds.marks = Worlds.marks || {}).dark = { x: m[0] - d.w * q.z / 2, y: m[1] - d.h * q.z / 2, w: d.w * q.z, h: d.h * q.z, r: q.r }; };
  const arrived = (i, s) => i ? seg(s, HOLD[i - 1] + 0.02, HOLD[i] - (led ? 0.09 : 0.01)) : 1;
  const gone = s => v.wide ? seg(s, HOLD[0] + 0.2, HOLD[0] + 0.5) : 0; let leave = 0;
  const colour = (i, s) => (i ? seg(s, HOLD[i - 1] + 0.1, HOLD[i] - 0.07) : 1) * (v.wide && i && i < 3 ? 1 - seg(s, HOLD[i] + 0.08, HOLD[i + 1] - 0.14) : 1);
  const awake = () => { const t = now(); return t % 4.6 > 4.3 ? t - 0.4 : t; };
  let shelf = new Map(); const clearShelf = () => { shelf.forEach(a => { a.width = a.height = 0; }); shelf = new Map(); };
  const shelve = (key, w, h, f, z) => { const k = S.dpr * z, id = key + '|' + Math.round(w * k); let a = shelf.get(id); if (!a) { a = canvas(w * k, h * k); const g = a.getContext('2d'); g.scale(k, k); f(g); shelf.set(id, a); } return a; };
  const still2 = (p, mode, u, z, gone2 = '') => (z < 1 ? shelve : K.art)(['bd-far', G.list.indexOf(p), mode, u, p.i === 0 ? '' : 'x', gone2].join('-'), p.w, p.h, g => { const Z0 = Z, b0 = busy, d0 = dusk, g0 = go; Z = z; busy = p.i === 1 && !!figs.watch && !!figs.watch.fresh; dusk = 1; away = !!gone2; go = 0; nobody = true; p.f(g, p.w, p.h, p.a, awake(), false, u); if (!mode) bleach(g, { x: 0, y: 0, w: p.w, h: p.h }); Z = Z0; busy = b0; dusk = d0; away = false; go = g0; nobody = false; }, z);
  const ahead2 = () => { const p = G.N.p2, g = canvas(4, 4).getContext('2d'), Z0 = Z, b0 = busy; return [() => pink(g, p.w, p.h, p.a), () => { Z = farZ(); busy = false; nobody = solo = true; p2(g, p.w, p.h, p.a, awake(), false, 1); Z = Z0; busy = b0; nobody = solo = false; }]; };
  const blank = p => K.art('bd-blank', p.w, p.h, g => { g.fillStyle = P; g.fillRect(0, 0, p.w, p.h); tone(g, 0, 0, p.w, p.h, 15, '#E3DCC8', (a, b) => b * 0.7 + a * 0.3 - 0.45); pencil(g, p); });
  const watcher = () => { const p = G.N.p2, hh = p.a.Y0 - p.a.m; return (farZ() < 1 ? shelve : K.art)('bd-watcher', p.w, hh, g => { if (!figs.watch || !figs.watch.box) warm(p); const f = figs.watch, b = f && f.box; if (!b) return; const put = () => g.drawImage(f.b, b[0], b[1], b[2], b[3]); put(); bleach(g, { x: 0, y: 0, w: p.w, h: hh }); g.globalCompositeOperation = 'destination-in'; put(); g.globalCompositeOperation = 'source-over'; }, farZ()); };
  const farZ = () => clamp(G.all.z * 1.5, 0.4, 1);
  function paint(c, q, s, t, o = {}) {
    const { wipe = 1, light = 0, first = 1, u0 = 1, far = false, pale = 0, sink = 0, melt = 0, ink0 = 1 } = o; Z = q.z; view = q; dusk = far ? 1 : 1 - smooth(seg(s, G.lit, LEN - 0.01)); click = far ? 0 : seg(s, G.lit - 0.09, G.lit - 0.005); const { page, N } = G, W = v.W, H = v.H; c.fillStyle = Y; c.fillRect(0, 0, W, H);
    c.save(); c.translate(q.ax, q.ay); c.rotate(q.r); c.scale(q.z, q.z); c.translate(-q.x, -q.y);
    const cs = [[0, 0], [W, 0], [W, H], [0, H]].map(p => toPage(q, p[0], p[1])), x0 = min(...cs.map(p => p[0])), x1 = max(...cs.map(p => p[0])), y0 = min(...cs.map(p => p[1])), y1 = max(...cs.map(p => p[1]));
    const T = 240, back2 = K.art('bd-back', T, T, g => tone(g, 0, 0, T, T, 20, '#EE9F1E', () => 0.42)); if (x0 < page.x || y0 < page.y || x1 > page.x + page.w || y1 > page.y + page.h) for (let y = floor(y0 / T) * T; y < y1; y += T) for (let x = floor(x0 / T) * T; x < x1; x += T) if (x < page.x || y < page.y || x + T > page.x + page.w || y + T > page.y + page.h) c.drawImage(back2, x, y, T, T);
    if (x0 < page.x - 30) tools(c);
    c.fillStyle = I; c.fillRect(page.x - 3, page.y - 3, page.w + 10, page.h + 11); c.fillStyle = P; c.fillRect(page.x, page.y, page.w, page.h);
    for (const p of G.list) {
      if (p.x > x1 || p.x + p.w < x0 || p.y > y1 || p.y + p.h < y0 || p === N.p0) continue; const i = p.i, k = i === undefined ? 1 : i === 0 && first < 1 ? first : colour(i, s), u = i === undefined ? 1 : i === 0 ? u0 : arrived(i, s);
      const veil = () => { if (pale > 0 && i !== undefined) { c.fillStyle = `rgba(255,251,239,${pale * (1 - k)})`; c.fillRect(p.x, p.y, p.w, p.h); } };
      if (far && i === 0 && ink0 < 1) { c.fillStyle = WH; c.fillRect(p.x, p.y, p.w, p.h); rough(c, p); if (ink0 > 0) { c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip(); dots(c, p.x, p.y, p.w, p.h, ink0, 30, -1, 0.5); c.drawImage(still2(p, 0, 0, farZ()), p.x, p.y, p.w, p.h); c.restore(); } rim(c, p); continue; }
      if (far && (i !== 0 || k === 0 && u === 0)) { c.drawImage(still2(p, i === undefined ? 1 : 0, i === 0 ? 0 : 1, farZ(), i === 1 && sink > 0 ? 'n' : ''), p.x, p.y, p.w, p.h); if (i === 1 && sink > 0 && sink < 1) { const hh = p.a.Y0 - p.a.m; c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, hh); c.clip(); c.drawImage(watcher(), p.x, p.y + sink * 156 * p.a.hk, p.w, hh); c.restore(); } if (i && melt > 0) { c.globalAlpha = melt; c.drawImage(still2(p, 0, 0, 1), p.x, p.y, p.w, p.h); c.globalAlpha = 1; } veil(); rim(c, p); continue; }
      const off = i === 0 && !far ? gone(s) : 0; if (i === 0) leave = far || !v.wide ? 0 : seg(s, HOLD[0] + (led ? 0.045 : 0.01), HOLD[0] + 0.28); if (off === 1) { c.drawImage(blank(p), p.x, p.y, p.w, p.h); rim(c, p); continue; }
      if (i && k === 0 && u === 0) { c.drawImage(still2(p, 0, 0, 1), p.x, p.y, p.w, p.h); veil(); rim(c, p); continue; }
      const own = i === undefined ? t : tale(i); frame(c, p, () => { p.f(c, p.w, p.h, p.a, own, focus === i && i !== undefined, u); }); if (k < 1) { c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); if (k > 0) { c.clip(); hole(c, p, k); } bleach(c, p); veil(); c.restore(); rim(c, p); }
      if (i === 3 && go >= DOOR) frame(c, p, () => guest(c, p.w, p.h, p.a, own));
      if (off > 0) { c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip(); dots(c, p.x, p.y, p.w, p.h, off, 34, 1, 0.12); c.drawImage(blank(p), p.x, p.y, p.w, p.h); c.restore(); rim(c, p); }
    }
    { const p = N.p0; if (p.x < x1 && p.x + p.w > x0 && p.y < y1 && p.y + p.h > y0) { const f = p.w / W, drawn = comicOf(); if (wipe < 1) { const e = 1 - smooth(wipe * 1.2); c.fillStyle = I; c.fillRect(p.x - 8 * e - 1, p.y - 8 * e - 1, p.w + 16 * e + 4, p.h + 27 * e + 4); c.fillStyle = WH; c.fillRect(p.x - 8 * e, p.y - 8 * e, p.w + 16 * e, p.h + 25 * e); }
      frame(c, p, () => { if (wipe < 1 && snap) c.drawImage(snap, 0, 0, p.w, p.h); if (light > 0 && snap) { const m = spot(); c.save(); c.scale(f, f); if (snapHad) { const [x2, y2] = heart(m); c.globalAlpha = light; c.fillStyle = WH; c.fillRect(0, 0, W, H); rays(c, x2, y2, W + H, 24, '#FFEFB0', 0.23); c.globalAlpha = 1; inFront(c, m, light, snap); } else { c.fillStyle = `rgba(255,252,240,${0.75 * light})`; c.fillRect(0, 0, W, H); } c.restore(); }  if (wipe >= 1 || !snap) c.drawImage(drawn, 0, 0, p.w, p.h); else if (wipe > 0) { const m = spot(), h = m.h * f; c.save(); dots(c, 0, 0, p.w, p.h, wipe, 24 * f, 1, -1, [m.x * f + h * 0.008, m.y * f - h * 0.85, h * 0.13, h * 0.175, h * 0.075]);  c.drawImage(drawn, 0, 0, p.w, p.h); c.restore(); } }, wipe); } }
    c.restore();
  }
  function tools(c) {
    const k = clamp(G.pw / 640, 0.5, 1.1), { p1: a, p4: b } = G.N, blot = (x, y, r, n) => { c.fillStyle = I; c.beginPath(); c.ellipse(x, y, r, r * 0.86, 0.3, 0, TAU); c.fill(); for (let i = 0; i < n; i++) { const an = hash(i + n) * TAU, d = r * (1.35 + hash(i + 40) * 1.1), q = r * (0.08 + 0.2 * hash(i + 9)); c.beginPath(); c.arc(x + cos(an) * d, y + sin(an) * d, q, 0, TAU); c.fill(); } };
    const tip = max(a.y + a.h * 0.74, a.y - G.y0 + w.beats[0].top + w.beats[0].h + (hang && hang + 44 * k)), lean = v.short ? 0.1 : clamp((a.y + a.h - 26 - tip) / 640 / k, 0.03, 0.3);
    c.save(); c.translate(-96 * k, tip); c.scale(k, k); blot(-34, 60, 24, 9); c.rotate(PI - lean);
    ink(c, path(p => { p.moveTo(96, -17); p.bezierCurveTo(200, -30, 330, -16, 640, -5); p.quadraticCurveTo(652, 0, 640, 5); p.bezierCurveTo(330, 16, 200, 30, 96, 17); p.closePath(); }), C, 5, 1.4); line(c, path(p => { p.moveTo(140, -10); p.bezierCurveTo(220, -17, 330, -9, 480, -4); }), 5, '#8FDBF6'); ink(c, poly([[40, -14], [100, -18], [100, 18], [40, 14]]), '#DDE1E5', 4.5, 1); line(c, path(p => { p.moveTo(82, -16); p.lineTo(82, 16); p.moveTo(72, -15); p.lineTo(72, 15); }), 3.4); ink(c, path(p => { p.moveTo(42, -14); p.bezierCurveTo(10, -25, -14, -14, -52, 5); p.bezierCurveTo(-16, 10, 10, 24, 42, 14); p.closePath(); }), I, 4, 0); c.restore();
    const q4 = w.beats[3], low = b.y - G.y0 + q4.top + q4.h + 38 + (hang && hang + letters() * 0.35); let s = k * 1.15, y = b.y + b.h * 0.86;
    if (y - 170 * s < low) { s = min(s, (b.y + b.h - low) / 176); y = low + 170 * s; } if (s < (hang ? 0.42 : 0.25)) return;
    c.save(); c.translate(-300 * k, y); c.scale(s, s); blot(150, 8, 30, 11);
    ink(c, round(-88, -128, 176, 134, 20), '#2B2930', 6, 1.4); ink(c, round(-44, -166, 88, 42, 6), '#2B2930', 5.5, 0.8); ink(c, round(-60, -96, 120, 70, 5), P, 4.5, 0); ink(c, path(p => { p.moveTo(0, -86); p.bezierCurveTo(8, -70, 22, -62, 22, -50); p.arc(0, -50, 22, 0, PI); p.bezierCurveTo(-22, -62, -8, -70, 0, -86); p.closePath(); }), M, 4, 0); line(c, path(p => { p.moveTo(-74, -108); p.lineTo(-74, -40); }), 7, WH); c.save(); c.translate(-170, -10); c.rotate(-0.2); ink(c, round(-52, -34, 104, 42, 7), Y, 5.5, 1.2); line(c, path(p => { for (let i = -34; i <= 34; i += 17) { p.moveTo(i, -26); p.lineTo(i, 0); } }), 4); c.restore(); c.restore();
  }
  function rim(c, p, a = 1) { if (a <= 0) return; const { x, y, w, h } = p; c.fillStyle = I; c.beginPath(); c.rect(x - 3 * a, y - 3 * a, w + 7 * a, h + 8 * a); c.rect(x + 1, y + 0.6, w - 1.6, h - 1); c.fill('evenodd'); }
  function frame(c, p, f, a = 1) { c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip(); c.translate(p.x, p.y); f(); c.restore(); rim(c, p, a); }
  function bleach(c, p) { c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(p.x, p.y, p.w, p.h); c.globalCompositeOperation = 'color-dodge'; c.fillStyle = '#6A6A6A'; c.fillRect(p.x, p.y, p.w, p.h); c.globalCompositeOperation = 'source-over'; }
  function hole(c, p, k) { const cell = 34, band = 0.4, a = p.a, far = (x, y) => ((x - p.x) / p.w + (y - p.y) / p.h) / 2, me = p.i < 2, hw = FC.r * a.hk, sx = p.x + a.hx, sy = p.y + a.hy, mid = me ? far(sx, sy) : 0, s = hypot(1 / p.w, 1 / p.h) / 2, sharp = max(1, band / (hw * 0.8 * s)); c.beginPath(); let j = 0; for (let y = p.y; y < p.y + p.h + cell; y += cell / 2, j++) for (let x = p.x + (j & 1 ? cell / 2 : 0); x < p.x + p.w + cell; x += cell) {
      let d = far(x, y), n = 1; if (me) { const z = ((x - sx) / (hw * 1.25)) ** 2 + ((y - sy) / (hw * 1.6)) ** 2; if (z < 2) { const e = seg(z, 1, 2); d = lerp(mid + ((x - sx) * 0.86 + (y - sy) * 0.5) * s, d, e); n = lerp(sharp, 1, e); } }  const r = clamp(((k * (1 + band) - d) / band - 0.5) * n + 0.5, 0, 1); if (r < 0.98) { const q = cell * 0.56 * (1 - r); c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); } } c.clip(); }
  function rough(c, p) {
    const { k, hx, hy, hk, cw, cx, cy } = p.a, ch = cw * PH0 / PW0, B = '#8ECDEB', L = '#CBE6F2', q = w.beats[0], X = hx + 32 * hk, Y2 = hy + 50 * hk, two = (f, lw, col = B) => { line(c, f, lw, col); c.save(); c.translate(1.6 * k, -1.3 * k); c.globalAlpha = 0.45; line(c, f, lw, col); c.restore(); };
    c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip(); c.translate(p.x, p.y); line(c, path(d => { for (let i = 0; i < 19; i++) { const an = i / 19 * TAU + 0.1, r0 = 88 * hk, r1 = p.w + p.h; d.moveTo(X + cos(an) * r0, Y2 + sin(an) * r0); d.lineTo(X + cos(an) * r1, Y2 + sin(an) * r1); } }), 2 * k, L);
    const box = (r, dx, dy, lw, x) => { c.save(); c.translate(cx + dx * k, cy + dy * k); c.rotate(r); c.fillStyle = WH; const o = path(d => { const u = cw * 0.533, z = ch / 2 + cw * 0.033, s = 7 * k; d.moveTo(-u - s, -z); d.lineTo(u + s, -z); d.moveTo(u, -z - s); d.lineTo(u, z + s); d.moveTo(u + s, z); d.lineTo(-u - s, z); d.moveTo(-u, z + s); d.lineTo(-u, -z - s); }); c.fillRect(-cw * 0.533, -ch / 2 - cw * 0.033, cw * 1.066, ch + cw * 0.066); two(o, lw * k); if (x) line(c, path(d => { d.moveTo(-cw / 2, -ch / 2); d.lineTo(cw / 2, ch / 2); d.moveTo(cw / 2, -ch / 2); d.lineTo(-cw / 2, ch / 2); }), 2 * k, L); c.restore(); };
    box(0.165, 13, 5, 2.4); box(-0.065, -6, -1, 2.4); box(0.05, 0, 0, 4, 1);
    if (!v.wide) { const x0 = q.el.offsetLeft - (v.W - p.w) / 2, y0 = q.top - G.y0, bw = q.el.offsetWidth, bh = q.h; c.fillStyle = WH; c.fillRect(x0, y0, bw, bh); two(path(d => { d.rect(x0, y0, bw, bh); }), 3.6 * k); two(path(d => { for (const [f, l] of [[0.2, 0.7], [0.38, 0.88], [0.62, 0.62], [0.78, 0.56]]) { d.moveTo(x0 + bw * 0.05, y0 + bh * f); for (let i = 1; i <= 14; i++) d.lineTo(x0 + bw * (0.05 + l * i / 14 * 0.98), y0 + bh * f + (i & 1 ? 2.6 : -2.6) * k); } }), 2.2 * k); }
    c.restore();
  }
  function pencil(g, p) {
    const b = w.beats[1], q = G.cam[1], bot = v.bot + (v.short ? 2 : 0), low = b.top + b.h + 14 + hang, x = b.el.offsetLeft + b.el.offsetWidth / 2, k = min((bot - low) / 330, b.el.offsetWidth / 440); if (k < 0.3) return; const [px, py] = toPage(q, x, low + (bot - low) * 0.53), B = '#8ECDEB', L = '#CBE6F2';
    const two = (f, lw, col = B) => { for (const [dx, dy, al] of [[0, 0, 1], [1.8, -1.4, 0.45]]) { g.save(); g.globalAlpha = al; g.translate(dx, dy); line(g, f, lw, col); g.restore(); } }, both = f => path(d => { for (const e of [-1, 1]) f(d, e); });
    g.save(); g.translate(px - p.x, py - p.y); g.rotate(-q.r - 0.03); g.scale(k, k);
    two(path(d => { d.arc(0, 4, 104, 0, TAU); d.moveTo(-128, 4); d.lineTo(128, 4); d.moveTo(0, -140); d.lineTo(0, 150); d.moveTo(-170, 146); d.lineTo(176, 143); }), 1.8, L);
    two(path(d => { const N = 11; for (let i = 0; i <= N; i++) { const at = (n, r) => { const an = -PI / 2 + n / N * TAU; return [cos(an) * 88 * r, 6 + sin(an) * 68 * r]; }, [x1, y1] = at(i, 1), [x0, y0] = at(i - 0.5, 1.3); i ? d.quadraticCurveTo(x0, y0, x1, y1) : d.moveTo(x1, y1); } }), 5);
    two(both((d, e) => { d.moveTo(e * 3, -58); d.bezierCurveTo(e * 16, -46, e * -4, -38, e * 5, -26); d.moveTo(e * 30, -50); d.bezierCurveTo(e * 54, -52, e * 52, -28, e * 32, -30); d.bezierCurveTo(e * 18, -30, e * 22, -14, e * 38, -14); d.moveTo(e * 72, -24); d.bezierCurveTo(e * 54, -20, e * 56, -2, e * 74, 0); d.moveTo(e * 58, 48); d.bezierCurveTo(e * 46, 42, e * 48, 28, e * 64, 26); }), 3.6);
    two(path(d => { d.moveTo(-15, 32); d.quadraticCurveTo(0, 46, 15, 32); }), 4.4); g.fillStyle = B; for (const e of [-1, 1]) { g.beginPath(); g.arc(e * 21, 14, 5.4, 0, TAU); g.fill(); }
    two(both((d, e) => { d.moveTo(e * 88, -10); d.bezierCurveTo(e * 122, -28, e * 112, -70, e * 92, -112); d.moveTo(e * 30, 78); d.lineTo(e * 34, 140); d.lineTo(e * 54, 141); }), 5);
    two(path(d => { d.moveTo(-206, -110); d.quadraticCurveTo(0, -128, 206, -110); }), 6); two(both((d, e) => { d.rect(e * 150 - 9, -156, 18, 84); d.rect(e * 174 - 8, -143, 16, 60); d.moveTo(e * 92 + 11, -115); d.arc(e * 92, -115, 11, 0, TAU); }), 4.4);
    g.restore();
  }

  const comic = { a: null, key: '', n: 0 }, spot = () => { const m = (Worlds.marks || {}).hero, W = v.W, H = v.H; return m ? { x: m.x, y: m.y, h: m.h } : { x: W * 0.5, y: H * 0.86, h: min(H * 0.6, W * 1.3) }; };
  const PARTS = [
    (g, m, W, H) => { const k = m.h / PH.h, ax = m.x + (313 - PH.w / 2) * k, ay = m.y - (PH.h - 640) * k; g.fillStyle = Y; g.fillRect(0, 0, W, H); rays(g, ax, ay, W + H, 28, P, 0.06); tone(g, 0, 0, W, H, 17, M, (u, q) => 0.66 - q * 1.45 + abs(u - 0.5) * 0.7); },
    (g, m, W, H) => {
      const top = m.y - m.h, side = m.x > W * 0.62, room = side ? W * 0.44 : W * 0.86, s = min(room / wordW('WINNER') * 142, side ? H * 0.2 : max(0, (top - 16) / 1.36));
      for (let i = 0; i < 40; i++) { const cx = hash(i) * W, cy = hash(i + 50) * (m.y - 10), r = 5 + hash(i + 90) * 6; if (abs(cx - m.x) < m.h * 0.3 && cy > top - 12 || cy < s * 1.5 && !side) continue; g.save(); g.translate(cx, cy); g.rotate(hash(i + 7) * 6); ink(g, poly([[-r, -r * 0.5], [r, -r * 0.6], [r, r * 0.5], [-r, r * 0.6]]), [C, M, WH, Y][i % 4], 2.4, 0.5); g.restore(); }
      if (s > 30) word(g, 'WINNER', side ? W * 0.25 : W / 2, side ? H * 0.215 : 14 + (top - 16) / 2, s, { rot: -0.045, arc: 18, col: WH, dot: '#F9A8C5' });
    },
    ...[0, 1, 2].map(i => (g, m) => { winner(g, m.x, m.y, m.h, S.dpr, i); }),
    (g, m, W, H) => {
      const fl = min((Worlds.marks || {}).ledge || m.y - m.h * 0.02, H * 0.97), th = clamp(m.h * 0.035, 9, 20); ink(g, poly([[-20, fl + th], [W + 20, fl + th - 3], [W + 20, H + 20], [-20, H + 20]]), C, 4, 0); g.save(); g.beginPath(); g.rect(0, fl + th + 2, W, H); g.clip(); tone(g, 0, fl + th, W, H - fl + 40, 15, '#1E93C2', (u, q) => q * 1.1); g.restore(); ink(g, poly([[-20, fl], [W + 20, fl - 4], [W + 20, fl + th - 4], [-20, fl + th]]), Y, 4, 0.6);
      const hh = min(H * 0.18, (H - fl - th) * 0.98); if (hh > 40) { const n = Math.ceil(W / (hh * 0.5)), f = {}; for (let i = 0; i <= n; i++) K.person(g, floor(hash(i + 61) * 12), (i + 0.3 * hash(i + 3)) * hh * 0.5, H + hh * (0.7 + 0.12 * hash(i + 20)), hh * 1.4, { mode: 'bdink', dir: i * hh * 0.5 < m.x ? 1 : -1 }); g.drawImage(outline(f, W, H, S.dpr, q => K.customer(q, W * 0.3, H + hh * 0.5, hh * 1.4, 'call', 0.17, 1), 3), 0, 0, W, H); f.a.width = f.b.width = 1; }
    },
  ];
  function comicOf(steps = 9) {
    const m = spot(), key = [v.W, v.H, S.dpr, m.x | 0, m.y | 0, m.h | 0, (Worlds.marks || {}).ledge | 0].join(); if (comic.key !== key) { const a = comic.a || (comic.a = canvas(1, 1)); a.width = Math.round(v.W * S.dpr); a.height = Math.round(v.H * S.dpr);  comic.key = key; comic.n = 0; }
    while (comic.n < PARTS.length && steps-- > 0) { const g = comic.a.getContext('2d'); g.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); PARTS[comic.n++](g, m, v.W, v.H); } return comic.a;
  }
  const heart = m => [m.x, m.y - m.h * 0.45];
  function star(c, e, m) {
    const [x, y] = heart(m), far = hypot(max(x, v.W - x), max(y, v.H - y)) / 0.44, r = m.h * 0.16 + (far - m.h * 0.16) * Math.pow(e, 1.2), full = seg(e, 0.12, 0.42), lw = 9 * full, a = burst(0, 0, r, r, 15, 2, 0.62), b = burst(0, 0, r * lerp(1.12, 0.8, full), r * lerp(1.12, 0.8, full), 15, 6, 0.66);  c.save(); c.translate(x, y); c.rotate(0.095 + e * 0.14); c.lineJoin = 'round';
    if (full > 0) { ink(c, a, C, lw, 1); ink(c, b, WH, lw, 0); } else { c.fillStyle = WH; c.fill(b); } c.clip(b); rays(c, 0, 0, r, 24, '#FFEFB0', 0.05); c.restore();
  }
  let pale0 = null; const paler = () => { if (!pale0 && K.has('me-trophy.webp')) { const p = K.pics['me-trophy.webp'].pic, g = (pale0 = canvas(p.width, p.height)).getContext('2d'); g.drawImage(p, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#FFFCF0'; g.fillRect(0, 0, p.width, p.height); } return pale0; };
  function inFront(c, m, light, pic) {
    const w0 = K.photo(c, 'me-trophy.webp', m.x, m.y, m.h); if (!w0) return false; const al = c.globalAlpha; if (light > 0) { c.globalAlpha = al * 0.42 * light; c.drawImage(paler(), m.x - w0 / 2, m.y - m.h, w0, m.h); c.globalAlpha = al; }
    const y = ((Worlds.marks || {}).ledge || m.y - m.h * 0.154) + 1, b = v.wide ? w0 / 2 + (v.short ? 15 : 36) : v.W / 2 + 12, bow = v.short ? 3 : v.wide ? 7 : 4; c.save(); c.beginPath(); c.moveTo(m.x - b, y); c.quadraticCurveTo(m.x, y - bow * 2, m.x + b, y); c.lineTo(m.x + b * 0.96, v.H + 60); c.lineTo(m.x - b * 0.96, v.H + 60); c.closePath(); c.clip(); c.drawImage(pic, 0, 0, v.W, v.H); c.restore(); return true;
  }
  const FL = 0.15;
  function dive(c, x, t, A) {
    busy = !(led && focus === 0 && (stood > 8 || x > TURN - 0.05)); go = 0; back1 = false;
    if (x < FL && A) {
      A(c); const a = K.screen('bd-snap'), g = a.getContext('2d'), m = spot(), e = seg(x, 0, FL); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, 0, 0); snap = a; snapHad = K.has('me-trophy.webp');
      c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.globalAlpha = 1; if (e > 0) { if (snapHad) { star(c, e, m); inFront(c, m, e, a); } else { c.fillStyle = `rgba(255,252,240,${0.75 * e})`; c.fillRect(0, 0, v.W, v.H); } } return;
    }
    const wipe = seg(x, 0.27, 0.58); if (wipe < 1 && A) { const had = K.has('me-trophy.webp'); if (!snap || had !== snapHad) { snapHad = had; snap = K.screen('bd-snap', A); } }
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.globalAlpha = 1; paint(c, along(G.way, x), 0, t, { wipe, light: 1 - seg(x, FL, 0.33), first: seg(x, 0.94, TURN - (led ? 0.05 : 0.03)), u0: seg(x, 0.88, TURN - (led ? 0.05 : 0.01)), far: x < TURN - 0.05, sink: v.wide ? 0 : ease(seg(x, 0.8, 0.985)), melt: seg(x, 1.04, TURN - 0.055), ink0: seg(x, G.inked - 0.07, G.inked + 0.13), pale: v.wide ? 0.72 * seg(x, 0.95, TURN) : 0 });
  }

  const KW = 490, KH = 112, MX = 150, MY = 90, LAYERS = ['back', 'dash', 'foot', 'face', 'sign'];
  const KEY = [
    { col: M, low: '#CF2F6C', lite: '#F9A8C5', bend: [6, 2, -4, 5], tilt: -2.4 },
    { col: C, low: '#1787B8', lite: '#8FDBF6', bend: [2, 6, 5, -4], tilt: 1.7 },
    { col: Y, low: '#E9951A', lite: '#FFE680', bend: [5, -4, -3, 6], tilt: -3, star: M, star2: '#F9A8C5' },
    { col: M, low: '#CF2F6C', lite: '#F9A8C5', bend: [-3, 5, 6, -3], tilt: -2, star: C, star2: '#8FDBF6' },
  ];
  const goKey = document.getElementById('go'), layer4 = {}; let keyBox = null, keyIs = '', keyAt = 1e9, homeT = 0, beatOn = '';
  const soft = (pts, r) => path(p => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], a = m(pts[n - 1], pts[0]); p.moveTo(a[0], a[1]); pts.forEach((q, i) => { const b = m(q, pts[(i + 1) % n]); p.arcTo(q[0], q[1], b[0], b[1], r); p.lineTo(b[0], b[1]); }); p.closePath(); });
  const cast = (c, p, dx, dy, lw) => { c.save(); c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = I; c.lineWidth = lw; for (let i = 0; i <= dy; i += 2) { c.save(); c.translate(dx * i / dy, i); c.fill(p); c.stroke(p); c.restore(); } c.restore(); };
  const edgeOf = z => { const r = 50, a = KW - 2 * r, b = KH - 2 * r, q = PI * r / 2, turns = [[a, 0], [q, 1], [b, 0], [q, 1], [a, 0], [q, 1], [b, 0], [q, 1]]; let s = (z - floor(z)) * 2 * (a + b + 2 * q), i = 0, x = r, y = 0, an = 0; while (s > turns[i][0] && i < 7) { const [l, bent] = turns[i]; if (bent) { x += r * (cos(an) - sin(an)); y += r * (sin(an) + cos(an)); an += PI / 2; } else { x += cos(an) * l; y += sin(an) * l; } s -= l; i++; }
    if (turns[i][1]) { const e = s / r; return [x + r * (cos(an) * sin(e) - sin(an) * (1 - cos(e))), y + r * (sin(an) * sin(e) + cos(an) * (1 - cos(e))), sin(an + e), -cos(an + e)]; } return [x + cos(an) * s, y + sin(an) * s, sin(an), -cos(an)]; };
  const flash = (n, seed, none) => poly(Array.from({ length: n * 2 }, (_, i) => { const [x, y, nx, ny] = edgeOf((i + (i & 1 ? 0 : (hash(seed + i * 5) - 0.5) * 0.7)) / (n * 2)), fx = (x - KW / 2) / KW * 2.2, fy = (y - KH / 2) / KH * 0.5, dx = nx * 0.62 + fx, dy = ny * 0.62 + fy, l = hypot(dx, dy), d = i & 1 || i === none ? 3 : (i % 4 ? (ny > 0.6 ? 43 : 32) : 54) * (0.86 + 0.3 * hash(seed + i * 3)) * (ny < -0.6 ? 0.56 : nx > 0.6 ? 0.7 : 1); return [x + dx / l * d, y + dy / l * d]; }));
  const PLAY = soft([[-50, -66], [70, 1], [-47, 65]], 15), ARROW = poly([[-2, -9], [28, -12], [25, -31], [64, 1], [29, 33], [29, 14], [0, 13]]);
  const letters = () => clamp(v.W * 0.035, 38, 60);
  const said = [];
  function words(i) {
    const r = letters() / 50 * max(1.5, S.dpr), X = floor(MX * r), Y = floor(MY * r), id = r.toFixed(4) + document.fonts.check('800 9px Bricolage'); if (said[i] && said[i].id === id) return said[i];
    const a = canvas(Math.ceil(KW * r) + 1, Math.ceil(KH * r) + 1), c = a.getContext('2d'), z2 = i < 2 ? 52 : 54, x = i < 2 ? (KW - z2 * 1.36) / 2 : (KW + z2 * 1.42) / 2, say = w.beats[i].el.querySelector('.go').textContent.trim(); c.setTransform(r, 0, 0, r, MX * r - X, MY * r - Y);
    c.font = `800 ${z2}px Bricolage, sans-serif`; c.letterSpacing = z2 * 0.006 + 'px'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; const m = c.measureText(say), y = (KH - z2 * 0.055 + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    c.fillStyle = c.strokeStyle = I; c.lineWidth = z2 * 0.156; for (let k = 0; k < 9; k++) c.strokeText(say, x + z2 * 0.055 * k / 8, y + z2 * 0.115 * k / 8); if (say[0] === 'C') { c.beginPath(); c.ellipse(x - m.width / 2 + z2 * 0.37, y - z2 * 0.27, z2 * 0.11, z2 * 0.17, 0, 0, TAU); c.fill(); }  c.fillStyle = WH; c.fillText(say, x, y);
    return said[i] = { id, a, X, Y };
  }
  const ready = i => { if (KEY[i] && v.wide && !v.short) canvas(4, 4).getContext('2d').drawImage(words(i).a, 0, 0, 4, 4); };
  function keyArt(i) {
    const b = w.beats[i].el, a0 = b.querySelector('.go'), z = letters() / 50, room = max(0, G.ax - G.pw / 2 - b.offsetLeft - b.clientLeft - a0.offsetLeft - a0.offsetWidth - 38) / z, id = [i, z.toFixed(3), S.dpr, room | 0, document.fonts.check('800 9px Bricolage')].join(); if (!keyBox || keyIs === id) return;  keyIs = id; const q = KEY[i], r = z * max(1.5, S.dpr), W = KW + MX * 2, H = KH + MY * 2, [b0, b1, b2, b3] = q.bend, slab = soft([[0, b0], [KW, b1], [KW + 2, KH + b2], [-3, KH + b3]], 17);
    const paintOf = {
      back: c => { if (!q.star) return; const s = flash(17, i * 7, i === 3 ? 0 : -1);  cast(c, s, 6, 9, 5); c.fillStyle = q.star; c.fill(s); c.save(); c.clip(s); tone(c, -60, -60, KW + 120, KH + 120, 11, q.star2, (u, j) => 0.9 - j * 1.15); c.restore(); line(c, s, 5); },
      dash: c => {
        if (q.star) for (let [z2, l, g0] of i === 2 ? [[0.385, 30, 40], [0.425, 36, 38], [0.468, 34, 50], [0.835, 34, 50], [0.862, 44, 64], [0.889, 38, 74], [0.914, 50, 78], [0.938, 38, 80], [0.965, 46, 74]] : [[0.395, 26, 38], [0.43, 30, 38], [0.467, 28, 44], [0.505, 24, 54], [0.845, 30, 62], [0.886, 44, 66], [0.922, 46, 92], [0.955, 40, 98]]) { const [x, y, nx, ny] = edgeOf(z2), wd = 17; if (nx > 0.6) { const f = min(1, room / (g0 + l)); g0 *= f; l *= f; } c.fillStyle = I; K.poly(c, [[x + nx * g0, y + ny * g0], [x + nx * (g0 + l) - ny * wd / 2, y + ny * (g0 + l) + nx * wd / 2], [x + nx * (g0 + l) + ny * wd / 2, y + ny * (g0 + l) - nx * wd / 2]]); c.fill(); } },
      foot: c => { line(c, slab, 13, WH); cast(c, slab, 8, 14, 6); },
      face: c => { c.fillStyle = WH; c.fill(slab); c.save(); c.clip(slab); c.save(); c.translate(-3, -3); c.fillStyle = q.col; c.fill(slab); c.restore(); tone(c, 0, 0, KW, KH + 8, 10, q.low, (u, j) => j * 0.95 + u * 0.22 - 0.42); tone(c, 0, -4, KW, KH, 10, q.lite, (u, j) => 0.5 - j * 1.5 - u * 0.2); c.restore(); line(c, slab, 6); line(c, path(p => { if (q.star) p.moveTo(KW * 0.18, 11.2); else { p.moveTo(11, KH * 0.5); p.lineTo(11, 24); p.quadraticCurveTo(11, 12, 23, 12); } p.lineTo(KW * 0.3, 10.5); p.moveTo(KW * 0.33, 10.3); p.lineTo(KW * 0.36, 10.1); }), 5, WH); const t = words(i); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(t.a, t.X, t.Y); },
      sign: c => {
        if (i < 2) { c.translate(KW - 80, KH * 0.5); c.scale(0.86, 0.86); cast(c, ARROW, 3, 6, 8); c.fillStyle = WH; c.fill(ARROW); }
        else if (i === 2) { c.translate(14, 66); c.rotate(-1.02); handset(c, 1.3); }
        else { c.translate(26, 58); c.rotate(-0.07); line(c, PLAY, 15, WH); cast(c, PLAY, 5, 9, 6); c.fillStyle = Y; c.fill(PLAY); c.save(); c.clip(PLAY); tone(c, -50, -64, 126, 132, 9, '#E9951A', (u, j) => j * 1.1 - 0.42 + u * 0.15); c.restore(); line(c, PLAY, 6); line(c, path(p => { p.moveTo(-36, 20); p.lineTo(-37, -43); p.moveTo(-37, 32); p.lineTo(-37, 33); }), 5, WH); }
      },
    };
    for (const k of LAYERS) { const a = layer4[k], g = (a.width = Math.ceil(W * r), a.height = Math.ceil(H * r), a.getContext('2d')); g.scale(r, r); g.translate(MX, MY); paintOf[k](g); }
    goKey.dataset.bd = i + 1; goKey.style.setProperty('--bd', q.tilt + 'deg');
  }
  function keyMade() {
    if (!goKey || keyBox) return; keyBox = document.createElement('span'); keyBox.className = 'bd-key'; keyBox.setAttribute('aria-hidden', 'true'); const e = k => { const a = document.createElement('i'); a.className = k; keyBox.appendChild(a); };
    for (const k of LAYERS) { if (k === 'foot') e('bd-focus'); const a = layer4[k] = canvas(1, 1); a.className = 'bd-' + k; a.style.cssText = `left:${-MX / KW * 100}%;top:${-MY / KH * 100}%;width:${100 + MX * 2 / KW * 100}%;height:${100 + MY * 2 / KH * 100}%`; keyBox.appendChild(a); }
    e('bd-grip'); goKey.insertBefore(keyBox, goKey.firstChild);
    goKey.addEventListener('pointerdown', () => { if (focus === 2 && goKey.classList.contains('big')) ph.down = 1; }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) goKey.addEventListener(k, () => { if (ph.down) { ph.down = 0; ph.off = tale(2); } });
    goKey.addEventListener('pointerenter', p => { if (p.pointerType !== 'mouse' || !goKey.classList.contains('big') || S.still || busy) return; if (focus === 0) nextStyle(); if (focus === 3) play(3); });
  }
  function keyOut(i, yes) {
    const J = S.journey, b = w.beats[i]; if (!J || !J.big || !b.el) return; if (yes) { if (v.wide && !v.short) keyArt(i); } else if (goKey && goKey.classList.contains('big')) { goKey.classList.add('bd-home'); clearTimeout(homeT); homeT = setTimeout(() => goKey.classList.remove('bd-home'), 270); }
    J.big(b.id, yes); keyAt = yes ? wait() : 1e9; keyBeat('');
  }
  function keyBeat(k) { if (k === beatOn || !goKey) return; if (beatOn) goKey.classList.remove(beatOn); if (k) goKey.classList.add(k); beatOn = k; }
  function keyLife(t) {
    if (S.still || !v.wide || v.short || focus === null || focus < 2) return; let k = ''; if (!busy && wait() - keyAt > 0.55) { if (focus === 2) { const p = phase(tale(2)); if (p < RINGS + 0.1 && p % 1.5 < 1) k = 'bd-rings'; } else if (ld.t0 !== null && ld.u > T4.hit && ld.u < T4.hit + 0.95) k = 'bd-thump'; } keyBeat(k);
  }

  const toys = [];
  function putter(i) {
    const b = w.beats[i], p = G.N['p' + (i + 1)], q = G.cam[i], top = Math.round(b.top) + b.el.clientTop, L = b.el.offsetLeft + b.el.clientLeft; b.at = [L, top]; return (el, x, y, ww, hh) => { const [sx, sy] = toScreen(q, p.x + x, p.y + y); el.style.cssText = `left:${(sx - ww / 2 - L).toFixed(1)}px;top:${(sy - hh / 2 - top).toFixed(1)}px;width:${ww.toFixed(1)}px;height:${hh.toFixed(1)}px;transform:rotate(${q.r}rad)`; };
  }
  function place() {
    if (!pad || !G) return; if (focus !== null && v.wide && !v.short) keyArt(focus); const a = G.N.p2.a, put = putter(1), a3 = G.N.p3.a;
    toys.forEach(([i, el]) => { const b = w.beats[i], y0 = v.wide ? 4 : max(4, b.top + b.h - G.y0 + 6); putter(i)(el, G.pw / 2, (y0 + G.ph) / 2, G.pw - 8, G.ph - y0 - 8); });
    pad.forEach((el, i) => { const z = cellAt(a, i); put(el, z.x + z.s / 2, z.y + z.s / 2, max(44, a.pitch), max(44, a.pitch)); }); put(again, G.pw / 2, a.Y0 + a.pitch * 3 - a.gap - 20 * a.k, 138, 46);
    putter(2)(callKey, a3.px, a3.py - 45 * a3.q, max(60, 114 * a3.q), max(48, 70 * a3.q));
  }
  const layers = []; let laid = '';
  function follow(s) {
    const el = layers[focus]; if (!led || !el) return; const h = G.cam[focus], q = camera(s), [x0, y0] = w.beats[focus].at, k = q.z / h.z, m = k * cos(q.r - h.r), n = k * sin(q.r - h.r), [x, y] = toScreen(q, h.x, h.y), dx = x0 - h.ax, dy = y0 - h.ay;
    const to = abs(s - HOLD[focus]) < 1e-4 ? '' : `matrix(${m.toFixed(5)},${n.toFixed(5)},${(-n).toFixed(5)},${m.toFixed(5)},${(x + m * dx - n * dy - x0).toFixed(1)},${(y + n * dx + m * dy - y0).toFixed(1)})`; if (to + focus !== laid) { laid = to + focus; el.style.transform = to; }
  }
  const btn = (box, say, f) => { const b = document.createElement('button'); b.type = 'button'; if (say) b.setAttribute('aria-label', say); if (f) b.addEventListener('click', f); box.appendChild(b); return b; }, layer = () => { const d = document.createElement('div'); d.className = 'bd-pad'; return d; };
  const warm = p => { const Z0 = Z, b0 = busy, g0 = go; Z = 1; busy = false; go = p.i === 3 ? 1 : p === G.N.f3 ? 0.46 : 0; if (p.i === 3) { form(0, 1.3); form(1, 1.3); } { const g = canvas(4, 4).getContext('2d'); p.f(g, p.w, p.h, p.a, now(), false, 1); if (p.i === 3) guest(g, p.w, p.h, p.a, now()); } Z = Z0; busy = b0; go = g0; };
  const nightfall = () => { const f = (Worlds.marks || {}).night, d = G && G.N.d; if (!f || !d || nightBad || S.still) return; if (busy) { if (w.here) setTimeout(nightfall, 300); return; } try { f(canvas(4, 4).getContext('2d'), 0, 0, d.w, d.h, now()); } catch (e) { nightBad = true; } };
  const w = {
    id: 'ai-builds', name: 'AI builds', inn: 1, len: LEN, sec: 1.9, far: 2, bar: Y, edge: [[FL - 1, Y]], img: ['me-trophy.webp'],
    beats: [
      { id: 'b1', from: 0, to: 0.75, on() { focus = 0; st.last = tale(0); keyOut(0, true); } },
      { id: 'b2', from: 0.75, to: 1.75, far: 1.1, on() { focus = 1; keyOut(1, true); if (S.still) return; if (mg.end === null && mg.auto === null) { mg.hit = {}; mg.next = 1; label(); } mg.idle = tale(1); } },
      { id: 'b3', from: 1.75, to: 2.75, far: 1, on() { focus = 2; keyOut(2, true); ph.t0 = null; setTimeout(nightfall, 900); } },
      { id: 'b4', from: 2.75, to: LEN, far: 1.2, on() { focus = 3; keyOut(3, true); setTimeout(nightfall, 1500); } },
    ].map((b, i) => Object.assign(b, { hold: HOLD[i], rest: [HOLD[i] - 0.045, HOLD[i] + 0.045], sec: i ? 0.95 : undefined, off() { focus = null; if (!S.journey.s.beat) keyOut(i, false); } })),
    dom() {
      led = !document.documentElement.classList.contains('swipe'); const at = i => w.beats[i].el; if (!at(1) || pad) return; keyMade(); for (const b of w.beats) { const a = b.el.querySelector('.go'); if (a) a.removeAttribute('data-big'); }
      const box = layer(); pad = Array.from({ length: 9 }, (_, i) => btn(box, '', e => press2(i, e)));
      again = btn(box, '', () => { deal(); mg.patience = 9; pad[mg.order.indexOf(1)].focus({ preventScroll: true }); if (S.still) S.journey.redraw(); }); again.className = 'bd-again'; again.textContent = 'Play again'; again.hidden = true; at(1).appendChild(box); layers[1] = box;
      [[0, 'Draw him in another style'], [3, 'Send another form']].forEach(([i, say]) => { const d = layer(); const b = btn(d, say, () => { play(i); if (S.still) S.journey.redraw(); }); b.dataset.toy = '';  toys.push([i, b]); at(i).appendChild(d); layers[i] = d; });
      { const d = layer(); callKey = btn(d, 'The big key on the telephone: call my agent'); callKey.className = 'bd-call'; callKey.dataset.sheet = 'm-call'; callKey.setAttribute('aria-haspopup', 'dialog'); at(2).appendChild(d); layers[2] = d;
        const go = on => () => { if (!on && ph.down) ph.off = tale(2); ph.down = on ? 1 : 0; }; callKey.addEventListener('pointerdown', go(true)); for (const e of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) callKey.addEventListener(e, go(false)); callKey.addEventListener('click', () => { ph.off = tale(2); }); }
      label(); place();
      addEventListener('keydown', e => { if (focus === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && /^[1-9]$/.test(e.key) && !document.documentElement.classList.contains('sheet')) press(+e.key); });
    },
    size: lay,
    enter(c, p, t, v0, A) { dive(c, p, t, A); },
    ahead: () => { const n = Object.values(G.N); return [tellArms, tellArms, ...DRAW.map((_, i) => () => card(i)).flatMap((f, i) => i === 3 ? [sitter, f] : [f]), winArms, winArms, ...PARTS.map(() => () => comicOf(1)), paler, () => watchArm(G.N.p2.w, G.N.p2.a), acts, ...n.filter(p => p.f).flatMap(p => [...(p.i === 1 ? ahead2() : []), () => still2(p, p.i === undefined ? 1 : 0, p.i === 0 ? 0 : 1, farZ())]), ...[G.N.p2, G.N.p3, G.N.p4].map(p => () => still2(p, 0, 0, 1)), () => warm(G.N.p1), ...KEY.map((_, i) => () => ready(i)), ...(v.wide ? [() => blank(G.N.p1)] : [() => still2(G.N.p2, 0, 1, farZ(), 'n'), () => watcher()])]; },
    draw(c, s, t) { stood = abs(s - w.at) < 1e-4 ? stood + 1 : 0; if (s !== w.at) { back1 = s < w.at; w.at = s; } clocks(s, t); if (focus !== null) { follow(s); if (stood === 14) ready(focus + 1); if (stood === 26) ready(focus - 1);  } if (s < HOLD[0] - 1e-3) return dive(c, 1 + s, t); busy = !(led && focus !== null && stood > 8) && !HOLD.some(h => abs(s - h) < (led ? 0.05 : stood > 8 ? 0.1 : 0.02));  go = led ? seg(s, HOLD[2] + 0.09, HOLD[3] - 0.09) : seg(s, HOLD[2], HOLD[3]); if (go < 0.02) ld.t0 = null; paint(c, camera(s), s, t, { pale: v.wide ? 0.72 : 0 }); keyLife(t); if (s > LEN - 0.4) mark(); },
    on() { w.here = true; comicOf(0); const left = [...DRAW.map((_, i) => () => card(i)), ...(comic.n < PARTS.length ? [winArms, winArms, ...PARTS.map(() => () => comicOf(1))] : []),  () => warm(G.N.p2), () => warm(G.N.p3), () => warm(G.N.p4), () => warm(G.N.f3)], go = () => { if (!w.here) { w.warm = false; return; } const f = left.shift(); if (!f) return; if (!busy) f(); else left.unshift(f); setTimeout(go, 60); }; if (!w.warm) { w.warm = true; setTimeout(go, 200); } },
    off() { w.beats.forEach((b, i) => keyOut(i, false)); focus = null; w.here = false; },
    tap(x, y, s, t) { const i = [0, 1, 2, 3].find(k => { const p = G.N['p' + (k + 1)], q = toPage(camera(s), x, y); return q[0] > p.x && q[0] < p.x + p.w && q[1] > p.y && q[1] < p.y + p.h; }); return i === focus && play(i); },
    move(x, y, s) { const p = focus === null || focus === 1 ? null : G.N['p' + (focus + 1)]; if (!p) return false; const q = toPage(camera(s), x, y); return q[0] > p.x && q[0] < p.x + p.w && q[1] > p.y && q[1] < p.y + p.h; },
  };
  function play(i) {
    const t = tale(i); if (i === 0) { nextStyle(); return true; }
    if (i === 2) { if (S.still) return false; const p = phase(t); if (p < RINGS) ph.t0 = t - RINGS; else if (p > RINGS + 1.2 && p < HANG) ph.t0 = t - HANG; return true; }
    if (i === 3) { ld.q = 1; ld.spin = t; return true; } return false;
  }
  { const q = {}; for (const k of ['skin', 'skin2', 'eye', 'hair', 'top', 'top2', 'arm', 'bottom', 'bottom2', 'shoe', 'item', 'shade']) q[k] = I; K.tone('bdink', q); }
  Worlds.add(w);
})();
