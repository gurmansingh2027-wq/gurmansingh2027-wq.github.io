(() => {
  if (!window.Kit || !window.Worlds) return;
  const { TAU, clamp, lerp, smooth, ease, out, back, bell, seg, hash, art, stamp, box, poly } = Kit;
  const CHEQUE = 'team-cheque.webp', STAGE = 'me-lectern.webp', CARPET = 'team-carpet.webp', REEL = [CHEQUE, STAGE, CARPET];
  const KEEP = { [CHEQUE]: [[0.116, 0.142, 0.781, 0.946], [0.236, 0.173, 0.781, 0.946], [0.236, 0.327, 0.754, 0.946]], [STAGE]: [[0.3, 0.325, 0.662, 0.885]], [CARPET]: [[0.205, 0.135, 0.729, 0.775]] }, LINE = { [CHEQUE]: [0.168, 0.291] };
  const DUSK = '#14342A' , NIGHT = '#100E2A', IND = '#1A1740', IND2 = '#26235A', IND3 = '#37327A', GOLD = '#E9B44C', GOLD2 = '#C48A2C', LIGHT = '#FFF1CF', WARM = '#FFF9EA', RED = '#A3283F', RED2 = '#7C1B34', RED3 = '#BE3A50', DEPTH = '#5B2A1F';
  const COUNT = 2100, INN = 2.2, H1 = 0.1, H2 = 1.1, H3 = 2.1, H4 = 3.1, LEN = 3.24;
  const LATE = 0.042; let led = false; const past = (u, end) => !led || u >= end ? u : end * seg(u, LATE, end), leave = s => still ? 0 : seg(s, led ? H4 + LATE : H4, LEN - 0.014);
  const TEAM = 'team-odc.webp', HERO = 'me-trophy.webp', TUP = 'tup.webp';
  let V = null, L = {}, crowd = null, still = false, now = 0;

  const line = (...q) => q, bow = (cx, cy, rx, ry, a, b) => { const n = Math.max(6, Math.ceil(Math.abs(b - a) / 7)), r = []; for (let i = 0; i <= n; i++) { const g = lerp(a, b, i / n) * Math.PI / 180; r.push([cx + rx * Math.cos(g), cy + ry * Math.sin(g)]); } return r; };
  const go = (u, over = 0.02, a = 0.16) => { u = clamp(u, 0, 1); const e = 0.9, v = Math.min(1, u / e), x = (v < a ? v * v / (2 * a) : v - a / 2) / (1 - a / 2); return x * (1 + over) - over * smooth((u - e) / (1 - e)); };
  function grow(key, w, h, jobs, n = jobs.length, scale = 1) { const a = art(key, w, h, () => {}, scale); a.done = a.done || 0; const g = a.getContext('2d'); while (a.done < n) { g.save(); jobs[a.done++](g); g.restore(); } return a; }
  const GLYPH = {
    '2': [67, [[...bow(34, 37, 21, 24, 192, 398), [14, 87], [56, 87]]]],
    ',': [27, [line([16, 88], [9, 106])]],
    '1': [42, [line([9, 34], [28, 13], [28, 87])]],
    '0': [70, [bow(35, 50, 22, 37, -90, 270)]],
    '3': [66, [[...bow(32, 32, 19, 19, 205, 450), ...bow(32, 68, 21, 19, -90, 152)]]],
    r: [47, [line([13, 42], [13, 87]), [[13, 62], [16, 53], [22, 46], [31, 43], [39, 44]]]],
    d: [68, [bow(34, 65, 21, 22, 0, 360), line([55, 13], [55, 87])]],
    W: [104, [line([12, 13], [31, 87], [52, 27], [73, 87], [92, 13])]],
    i: [28, [line([14, 43], [14, 87]), line([14, 14], [14, 14.5])]],
    n: [66, [line([13, 43], [13, 87]), [[13, 66], ...bow(33, 63, 20, 20, 190, 360), [53, 87]]]],
    e: [68, [[[17, 66], [54, 66], ...bow(34, 65, 21, 22, 0, -300)]]],
  };
  const signs = {};
  function sign(str) {
    if (signs[str]) return signs[str]; const S = { w: 0, strokes: [], bulbs: [] }; let x = 0;
    for (const ch of str) {
      const [w, ss] = GLYPH[ch];
      for (const s of ss) {
        const p = s.map(q => [q[0] + x, q[1]]); S.strokes.push(p); let len = 0; const at = [0]; for (let i = 1; i < p.length; i++) at.push(len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
        const shut = len > 60 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 1, n = Math.max(0, Math.round(len / 12.4));
        for (let k = 0; k <= (shut ? n - 1 : n); k++) { const d = n ? len * k / n : 0; let i = 1; while (i < p.length - 1 && at[i] < d) i++; const f = (d - at[i - 1]) / (at[i] - at[i - 1] || 1), b = [lerp(p[i - 1][0], p[i][0], f), lerp(p[i - 1][1], p[i][1], f)]; if (!S.bulbs.some(q => Math.hypot(q[0] - b[0], q[1] - b[1]) < 8)) S.bulbs.push(b); }
      }
      x += w + (ch === ',' ? 1 : 6);
    }
    S.w = x - 6; S.bulbs.sort((a, b) => a[0] - b[0]); return signs[str] = S;
  }
  const M = 12;
  function letters(g, S, k, lit) {
    g.translate(M * k, M * k); g.scale(k, k); g.lineJoin = 'round'; g.lineCap = 'round';
    const run = (w, col, dy) => { g.strokeStyle = col; g.lineWidth = w; S.strokes.forEach(p => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1] + dy) : g.moveTo(q[0], q[1] + dy)); g.stroke(); }); };
    if (!lit) { for (let d = 9; d > 0; d -= 1.5) run(27, DEPTH, d); run(27, GOLD, 0); run(21, '#4B1531', 0); g.fillStyle = '#7B4B45'; S.bulbs.forEach(b => { g.beginPath(); g.arc(b[0], b[1], 2.7, 0, TAU); g.fill(); }); }
    else { run(27, '#FFD37C', 0); run(21, RED, 0); }
  }
  const edgeArt = (str, cap, under) => { const S = sign(str), k = cap / 100; return art('wins-edge' + (under ? 'u' : '') + str, (S.w + M * 2) * k, (120 + M * 2) * k, g => { g.translate(M * k, M * k); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 27; for (const [col, dy] of under ? [[DEPTH, 9], [DEPTH, 6], [DEPTH, 3]] : [[GOLD2, 0]]) { g.strokeStyle = col; S.strokes.forEach(p => { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1] + dy)); g.stroke(); }); } }); };
  const signArt = (str, cap, lit) => { const S = sign(str), k = cap / 100; return art((lit ? 'wins-lit' : 'wins-sign') + str, (S.w + M * 2) * k, (120 + M * 2) * k, g => letters(g, S, k, lit)); };
  const haloArt = r => art('wins-bulb', r * 2, r * 2, g => { const q = g.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, 'rgba(255,226,150,.85)'); q.addColorStop(0.45, 'rgba(255,190,96,.28)'); q.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); });
  const coreArt = r => art('wins-core', r * 2, r * 2, g => { g.fillStyle = WARM; g.beginPath(); g.arc(r, r, r * 0.87, 0, TAU); g.fill(); });
  function drawSign(c, str, x, y, cap, p, t) {
    const S = sign(str), k = cap / 100, w = (S.w + M * 2) * k, h = (120 + M * 2) * k, X = x - M * k, Y = y - M * k, g0 = c.globalAlpha;
    if (p < 0.92) c.drawImage(signArt(str, cap, false), X, Y, w, h); else { c.drawImage(signArt(str, cap, false), X, Y, w, h); }
    if (p > 0) { c.globalAlpha = g0 * clamp(p * 1.1, 0, 1); c.drawImage(signArt(str, cap, true), X, Y, w, h); c.globalAlpha = g0; }
    const n = S.bulbs.length, r = 11 * k, im = haloArt(r), core = coreArt(4.5 * k);
    for (let i = 0; i < n; i++) {
      const a = p * n * 1.05 - i; if (a <= 0) break; const b = S.bulbs[i], pop = a < 3 ? 1.5 - a / 6 : 1, dim = still ? 1 : 0.72 + 0.28 * Math.sin(i * 0.55 - t * 3.2), q = r * pop, e = 4.5 * k * pop;
      c.globalAlpha = g0 * dim; c.drawImage(im, x + b[0] * k - q, y + b[1] * k - q, q * 2, q * 2); c.globalAlpha = g0; c.drawImage(core, x + b[0] * k - e, y + b[1] * k - e, e * 2, e * 2);
    }
    c.globalAlpha = g0;
  }
  function hang(c, G, f, p, t, turn = 0, zoom = 1) {
    if (f <= 0) return; const S = sign(G.str), k = G.cap / 100, y = G.y - (1 - f) * (G.y + G.cap * 1.5), cx = G.x + S.w * k / 2;
    c.save(); c.translate(cx, -60); c.rotate((still ? 0 : 0.0035 * Math.sin(t * 1.1 + G.x)) + turn); c.scale(zoom, zoom); c.translate(-cx, 60);
    c.strokeStyle = GOLD2; c.lineWidth = 2; for (const q of G.rope) { const x = G.x + q[0] * k; c.beginPath(); c.moveTo(x, -80); c.lineTo(x, y + q[1] * k); c.stroke(); }
    drawSign(c, G.str, G.x, y, G.cap, p, t); c.restore();
  }

  const TURN = [[0.05, 0], [0.21, -0.24], [0.68, 3.66], [0.84, 2.98], [0.98, Math.PI]];
  function twist(c, A, B, w, p, t) {
    let a = 0; for (let i = 1; i < TURN.length; i++) { const [u0, a0] = TURN[i - 1], [u1, a1] = TURN[i]; if (w >= u0) a = lerp(a0, a1, smooth(seg(w, u0, u1))); }
    const k = Math.cos(a), one = k > 0, G = one ? A : B, q = G.cap / 100, wide = X => sign(X.str).w * X.cap / 100, half = wide(G) / 2, m = Math.max(Math.abs(k), 0.015), cx = lerp(A.x + wide(A) / 2, B.x + wide(B) / 2, smooth(seg(w, 0.21, 0.68))), deep = 8 * q * Math.sin(a) * (one ? 1 : -1), big = 1 + 0.08 * bell(seg(w, 0.16, 0.72)), mid = G.y + G.cap * 0.45;
    c.save(); c.translate(cx, -60); c.rotate(still ? 0 : 0.0035 * Math.sin(t * 1.1 + G.x)); c.translate(0, 60 + mid); c.scale(big, big); c.translate(0, -mid);
    c.strokeStyle = GOLD2; c.lineWidth = 2; for (const r of G.rope) { const x = (r[0] * q - half) * m; c.beginPath(); c.moveTo(x, -80); c.lineTo(x, G.y + r[1] * q); c.stroke(); }
    const n = Math.ceil(Math.abs(deep) / 1.3); for (const under of [true, false]) for (let i = 0; i < n; i++) { c.save(); c.translate(deep * (2 * i / n - 1), 0); c.scale(m, 1); c.drawImage(edgeArt(G.str, G.cap, under), -half - M * q, G.y - M * q, half * 2 + M * 2 * q, (120 + M * 2) * q); c.restore(); }
    c.translate(deep, 0); c.scale(m, 1); drawSign(c, G.str, -half, G.y, G.cap, one ? 1 : p, t); c.restore();
  }

  const EW = 480 / 516, marks = typeof Logos === 'undefined' ? null : Logos, marked = !(marks && marks.names);
  const shadeArt = h => art('wins-tupshade', h * EW, h, g => { g.drawImage(Kit.pics[TUP].pic, 0, 0, h * EW, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = RED2; g.fillRect(0, 0, h * EW, h); });
  function emblem(c, x, y, h, top, turn, shade, t) {
    if (!marked || !Kit.has(TUP) || y + h < 0) return; const w = h * EW; c.save(); c.translate(x, top); c.rotate(turn + (still ? 0 : 0.0045 * Math.sin(t * 0.9 + 1))); c.translate(-x, -top);
    if (shade > 0) { c.globalAlpha = shade * 0.42; c.drawImage(shadeArt(L.em.h0), x - w / 2 - h * 0.045, y - h * 0.03, w, h); c.globalAlpha = 1; }
    c.strokeStyle = GOLD2; c.lineWidth = 2; for (const u of [0.165, 0.853]) { c.beginPath(); c.moveTo(x + (u - 0.5) * w, top - 30); c.lineTo(x + (u - 0.5) * w, y + h * 0.17); c.stroke(); } c.drawImage(Kit.pics[TUP].pic, x - w / 2, y, w, h); c.restore();
  }
  function flown(c, s, t, f, sway = 0) {
    const q = L.em, w = seg(s, H1, H2), b = seg(s, H2, H3), C = cam(s); if (!marked || b >= 0.34) return;
    if (b > 0) { const u = ease(seg(b, 0, 0.34)); emblem(c, q.x1, q.y1 - u * (q.y1 + q.h1 + 12), q.h1, -60, 0, 0, t); return; }
    if (V.wide) { const u = go(seg(w, 0.01, 0.62), 0.015, 0.25), e = out(seg(w, 0.01, 0.5)), h = lerp(q.h0, q.h1, u), y0 = q.y0 - (1 - f) * (q.y0 + q.h0 + 16); emblem(c, lerp(q.x0, q.x1, u), lerp(y0, q.y1, e), h, -60, sway - 0.085 * bell(seg(w, 0.01, 0.58)) + 0.03 * bell(seg(w, 0.55, 0.85)), 1 - seg(w, 0, 0.1), t); return; }
    if (w < 0.34) { const u = ease(seg(w, 0, 0.32)), h = q.h0 * C.z / L.cam[0].z, top = C.y + L.pel * C.z * 0.8, y = C.y + (q.y0 - L.cam[0].y) * C.z / L.cam[0].z; c.save(); c.beginPath(); c.rect(0, top, V.W, V.H); c.clip(); emblem(c, C.x, y - (1 - f + u) * (y - top + h + 8), h, top - 20, sway, 1 - u, t); c.restore(); }
    if (w > 0.46) { const u = go(seg(w, 0.46, 0.97), 0.03); emblem(c, q.x1, q.y1 - (1 - u) * (q.y1 + q.h1 + 14), q.h1, -60, 0.03 * Math.sin(seg(w, 0.6, 1) * 8) * (1 - seg(w, 0.6, 1)), 0, t); }
  }

  const glow = (c, x, y, r, a, col = '255,232,176') => { const R = 64, g0 = c.globalAlpha; if (a <= 0 || r <= 0) return; const im = art('wins-glow' + col, R * 2, R * 2, g => { const q = g.createRadialGradient(R, R, 0, R, R, R); q.addColorStop(0, `rgba(${col},1)`); q.addColorStop(0.35, `rgba(${col},.42)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(0, 0, R * 2, R * 2); }); c.globalAlpha = g0 * clamp(a, 0, 1); c.drawImage(im, x - r, y - r, r * 2, r * 2); c.globalAlpha = g0; };

  function cam(s) {
    const i = s < H2 ? 0 : s < H3 ? 1 : 2, a = L.cam[i], b = L.cam[i + 1], w = seg(s, H1 + i, H2 + i), z = a.z * Math.pow(b.z / a.z, w), k = Math.abs(b.z - a.z) < 0.01 ? w : (z - a.z) / (b.z - a.z);
    return { z, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, i === 2 && !V.wide ? smooth(seg(w, 0.44, 1)) : k) };
  }

  function seat() {
    const { W, dpr } = V, yA = L.far, yB = L.near, N = L.cols, px = x => Math.round(x * dpr) / dpr; let lo = 1, hi = 40, rows = [];
    const lay = s0 => { const r = []; let y = yA; while (y <= yB) { const s = s0 * (1 + (L.ratio - 1) * (y - yA) / (yB - yA)); r.push({ y: px(y), s, n: Math.floor((W - 6) / s) }); y += s * 0.8; } return r; }, sum = r => r.reduce((a, b) => a + b.n, 0);
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; rows = lay(m); if (sum(rows) >= COUNT) lo = m; else hi = m; } rows = lay(lo);
    for (let i = 0, d = sum(rows) - COUNT; d > 0; i++, d--) rows[(i * 7) % rows.length].n--;
    const place = (i, k, j, n) => 3 + clamp((k + 0.5 + (i % 2 ? 0.2 : -0.2) + (hash(j) - 0.5) * 0.36) / n, 0.3 / n, 1 - 0.3 / n) * (W - 6);
    const at = rows.findIndex(r => r.y > lerp(yA, yB, 0.56)), spy = L.spy = { r: at < 0 ? rows.length - 3 : at, x: V.wide ? W * 0.36 : W * 0.37 }, gap = rows[spy.r].s * 0.95;
    { const i = spy.r + 1, q = rows[i], j = sum(rows.slice(0, i)), x0 = spy.x; let best = 1e9; for (let k = 1; k < q.n; k++) { const a = place(i, k - 1, j + k - 1, q.n), b = place(i, k, j + k, q.n), e = Math.abs((a + b) / 2 - x0) / q.s + 9 * Math.max(0, Math.abs((b - a) / q.s - 0.92) - 0.08); if (e < best) { best = e; spy.x = (a + b) / 2; } } }
    const aside = (x, i, s) => { const d = x + s * 0.36 - spy.x, q = Math.abs(d), R = gap * 3.6; return i < spy.r || i > spy.r + 2 || q >= R ? 0.36 : 0.36 + ((d < 0 ? -1 : 1) * (gap + q * (R - gap) / R) - d) / s; };
    const list = [], big = rows[rows.length - 1].s, tall = { b: 0, l: 0 };
    rows.forEach((r, i) => {
      r.i = i; r.at = list.length; const bend = L.curve * (0.4 + r.s / big);
      for (let k = 0; k < r.n; k++) { const j = list.length, x = place(i, k, j, r.n), e = (x - W / 2) / W; list.push({ x, a: aside(x, i, r.s), dy: -e * e * bend, s: r.s, r: i, lift: 0.86 + hash(j + 0.3) * 0.36, h: hash(j + 0.7), k: Math.floor(hash(j + 0.11) * 6) }); }
      const strip = (k, up, down) => { const oy = Math.ceil(bend * 0.25 + r.s * up), h = Math.ceil(oy + r.s * down); r[k] = { ay: tall[k], oy, h }; tall[k] += h + 3; };  strip('b', 0.95, 1.35); strip('l', 2.05, 0.4); r.gs = [];
      const cut = []; for (let k = 0; k <= N; k++) { const j = r.at + Math.round(k * r.n / N); cut.push(k === 0 ? 0 : k === N ? W : px((list[j - 1].x + list[j].x + r.s * (list[j - 1].a + list[j].a)) / 2)); }
      for (let k = 0; k < N; k++) if (cut[k + 1] > cut[k]) r.gs.push({ k, x: cut[k], w: cut[k + 1] - cut[k], h: hash(r.at + k * 5.3 + 0.5), from: r.at + Math.round(k * r.n / N), to: r.at + Math.round((k + 1) * r.n / N), full: 0 });
    });
    const keep = L.three.map(q => { let b = 0, bd = 1e9; const y = lerp(yA, yB, q.sy); list.forEach((m, j) => { const d = Math.hypot(m.x - q.x, rows[m.r].y + m.dy - y); if (d < bd) { bd = d; b = j; } }); return b; }); keep.forEach(j => { list[j].keep = true; });
    console.assert(list.length === COUNT, 'the hall must hold 2,100 lights, it holds ' + list.length);
    const soft = dpr >= 1.5; crowd = { list, rows, keep, tall, kb: soft ? (V.wide ? 0.6 : 0.75) : 1, kl: soft && V.wide ? 0.75 : 1 };
    houses();
  }
  const deep = r => { const f = r.i / (crowd.rows.length - 1); return (r.i % 2 ? ['#37327A', '#312C72', '#2D2969', '#2A2663', '#28245E', '#262259', '#242054'] : ['#322D73', '#2B2767', '#252159', '#201C4F', '#1C1947', '#191641', '#17143C'])[Math.min(6, Math.floor(f * 7))]; };
  const chunks = (n, k, f) => Array.from({ length: n }, (_, i) => g => crowd.rows.forEach((r, j) => { if (Math.floor(j / crowd.rows.length * n) !== i) return; g.save(); g.beginPath(); g.rect(0, r[k].ay, V.W, r[k].h); g.clip(); f(g, r); g.restore(); }));
  const bodyJobs = chunks(8, 'b', (g, r) => {
    g.fillStyle = deep(r); { const s = r.s, y = r.b.ay + r.b.oy + crowd.list[r.at].dy; for (const x of [-s * 0.3, V.W + s * 0.3]) { g.beginPath(); g.ellipse(x, y + s * 1.02, s * 0.9, s * 0.78, 0, Math.PI, 0); g.fill(); g.fillRect(x - s * 0.9, y + s, s * 1.8, s * 3); g.beginPath(); g.arc(x, y, s * 0.31, 0, TAU); g.fill(); } }
    for (let j = r.at; j < r.at + r.n; j++) {
      const p = crowd.list[j], s = r.s, y = r.b.ay + r.b.oy + p.dy, up = s * p.lift; g.beginPath(); g.ellipse(p.x, y + s * 1.02, s * 0.56, s * 0.78, 0, Math.PI, 0); g.fill(); g.fillRect(p.x - s * 0.56, y + s, s * 1.12, s * 3); g.beginPath(); g.arc(p.x, y, s * 0.31, 0, TAU); g.fill();
      if (p.k === 1) { g.beginPath(); g.arc(p.x, y - s * 0.34, s * 0.15, 0, TAU); g.fill(); } if (p.k === 2) { g.beginPath(); g.ellipse(p.x, y - s * 0.12, s * 0.38, s * 0.3, 0, 0, TAU); g.fill(); }
      if (s > 7) { g.globalAlpha = 0.55; g.strokeStyle = '#6A62C2'; g.lineWidth = s * 0.07; g.lineCap = 'butt'; g.beginPath(); g.arc(p.x, y, s * 0.28, -2.3, 0.5); g.stroke(); g.globalAlpha = 1; }
      g.lineWidth = s * 0.19; g.strokeStyle = g.fillStyle; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x + s * (p.a < 0 ? -0.42 : 0.42), y + s * 0.6); g.lineTo(p.x + s * p.a, y - up * 0.62); g.stroke();
    }
  }), bodies = n => grow('wins-bodies', V.W, crowd.tall.b, bodyJobs, n, crowd.kb);
  function phoneLight(g, x, y, s, a) {
    const w = s * 0.3, h = s * 0.46, q = g.createRadialGradient(x, y, 0, x, y, s * 0.95); q.addColorStop(0, `rgba(255,226,160,${0.55 * a})`); q.addColorStop(0.5, `rgba(255,206,130,${0.13 * a})`); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2);
    g.fillStyle = a > 0.8 ? WARM : '#FFE3A6'; box(g, x - w / 2, y - h / 2, w, h, w * 0.22); g.fill();
  }
  const lightJobs = chunks(5, 'l', (g, r) => { for (let j = r.at; j < r.at + r.n; j++) { const p = crowd.list[j]; if (!p.keep) phoneLight(g, p.x + r.s * p.a, r.l.ay + r.l.oy + p.dy - r.s * p.lift * 0.78, r.s, 0.62 + 0.38 * p.h); } }), lights = n => grow('wins-lights', V.W, crowd.tall.l, lightJobs, n, crowd.kl);
  function spy(c, x, y, h, low) {
    c.fillStyle = c.strokeStyle = Kit.HOT; c.beginPath(); c.ellipse(x, y + h * 2.9, h * 1.75, h * 2.1, 0, Math.PI, 0); c.lineTo(x + h * 1.75, low); c.lineTo(x - h * 1.75, low); c.closePath(); c.fill(); c.lineWidth = h * 0.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + h * 1.2, y + h * 2); c.lineTo(x + h * 1.9, y - h * 0.6); c.stroke();
    c.fillStyle = '#8F5230'; c.beginPath(); c.arc(x + h * 2, y - h * 1.2, h * 0.5, 0, TAU); c.fill(); c.fillRect(x - h * 0.4, y + h * 0.4, h * 0.8, h * 0.7); c.fillStyle = '#15130F'; c.beginPath(); c.ellipse(x, y, h * 0.92, h * 1.05, 0, 0, TAU); c.fill();
  }
  function people(c, s, t) {
    const w = seg(s, H1, H2); if (w >= 0.98) return; const B = bodies(), A = lights(), kb = V.dpr * crowd.kb, k = V.dpr * crowd.kl, { W, H } = V, C = cam(s), D0 = 1 / L.cam[0].z, D = 1 / C.z, foot = C.y + L.H * C.z, hy = L.hy, off = seg(w, 0.04, 0.66), dark = 1 - seg(w, 0.62, 0.96);
    for (const r of crowd.rows) {
      const e = D0 * (1 - (L.f0 - hy) / (r.y - hy)), d = D - e; if (d < 0.03 * D0) break; const m = (D0 - e) / d, y = hy + (foot - hy) * D / d, X = C.x - L.c0 * m; const b = r.b, l = r.l; if (y - l.oy * m > H) { if (w > 0) break; continue; }
      c.globalAlpha = dark; c.drawImage(B, 0, b.ay * kb, W * kb, b.h * kb, X, y - b.oy * m, W * m, b.h * m); if (w > 0) { c.fillStyle = deep(r); c.fillRect(X, y + (b.h - b.oy) * m - 1, W * m, r.s * 1.1 * m + 1); }
      for (const g of r.gs) { const on = 1 - seg(off, g.h * 0.82, g.h * 0.82 + 0.18); if (on <= 0) continue; c.globalAlpha = wave(g, r, t) * on * dark; c.drawImage(A, g.x * k, l.ay * k, g.w * k, l.h * k, X + g.x * m, y - l.oy * m, g.w * m, l.h * m); }
      if (r.i === L.spy.r && dark > 0) { const r1 = crowd.rows[r.i + 1], e1 = D0 * (1 - (L.f0 - hy) / (r1.y - hy)), d1 = D - e1, h = r.s * 0.4 * m, yy = y - r.s * (0.95 + bob(t)) * m, low = d1 < 0.03 * D0 ? H + 60 : hy + (foot - hy) * D / d1 + r1.s * (0.04 + clamp((w - 0.12) * 5, 0, 1)) * (D0 - e1) / d1; c.globalAlpha = dark; spy(c, X + L.spy.x * m, yy, h, Math.max(low, yy + h * 2.9)); }
    }
    c.globalAlpha = 1;
  }
  const bob = t => still ? 0 : 0.35 * Math.abs(Math.sin(t * 3)) * seg(Math.sin(t * 0.7), 0, 0.2);

  const KIND = [[0.84, 0.74], [0.94, 1], [0.95, 0.5], [0.76, 0.84], [0.86, 0.64]], STEP = [[0, 1], [0.54, 0.7], [0.82, 0.4]];
  const DARK = 0.1, UPHILL = 0.17, TURN1 = 0.39, HOME = 0.575, AIM = 0.685, FALL = 0.2, RAD = Math.PI / 180;
  function houses() {
    const { W, dpr } = V, list = crowd.list, n = L.plots, snap = x => Math.round(x * dpr) / dpr, hand = j => list[j].x + list[j].s * list[j].a, T = L.tw = { list: [], x: new Float32Array(COUNT), y: new Float32Array(COUNT), f: new Float32Array(COUNT), k: new Uint8Array(COUNT) };
    const wt = Array.from({ length: n }, (_, i) => 0.84 + 0.36 * hash(i * 5.3 + 1.7)), all = wt.reduce((a, b) => a + b, 0), edge = [0]; wt.forEach((x, i) => edge.push(edge[i] + x / all * W)); const home = Math.max(0, edge.findIndex(x => x > L.spy.x) - 1), seats = wt.map(() => []);
    for (let j = 0; j < COUNT; j++) { const x = hand(j); let i = 0; while (i < n - 1 && x >= edge[i + 1]) i++; seats[i].push(j); T.k[j] = i; }
    const order = [1, 2, 0, 3, 4, 1, 0, 2, 3, 1, 4, 0, 2, 1, 3, 0]; let top = 0;
    for (let i = 0; i < n; i++) {
      const kind = i === home ? 0 : order[(i - home + 18) % 16] === 0 && Math.abs(i - home) === 1 ? 2 : order[(i - home + 18) % 16], mine = seats[i], need = Math.ceil(mine.length * 1.14), plot = edge[i + 1] - edge[i], cx = snap((edge[i] + edge[i + 1]) / 2), w0 = plot * KIND[kind][0], H0 = L.tall * KIND[kind][1] * (i === home ? 0.94 : 0.9 + 0.2 * hash(i * 3.1 + 0.4));
      const step = kind === 1 ? STEP : STEP.slice(0, 1), part = u => { let s = 1; for (const [a, b] of step) if (u >= a) s = b; return s; }, mean = kind === 1 ? 0.54 + 0.28 * 0.7 + 0.18 * 0.4 : 1, cols = Math.max(3, Math.round(w0 / Math.sqrt(w0 * mean * H0 / (need * 1.28)))), px = w0 / (cols + 0.4), wide1 = u => cols - 2 * Math.round(cols * (1 - part(u)) / 2);
      let F = 3, sum = 0; do { F++; sum = 0; for (let f = 0; f < F; f++) sum += wide1((f + 0.5) / F); } while (sum < need); const fh = H0 / (F + 0.6), ww = Math.max(1 / dpr, snap(px * 0.52)), wh = Math.max(1 / dpr, snap(fh * 0.56)), cells = [], rows = [];
      for (let f = 0; f < F; f++) { const m = wide1((f + 0.5) / F), row = []; for (let a = 0; a < m; a++) row.push({ x: snap(cx + (a - (m - 1) / 2) * px - ww / 2), y: snap(-(f + 0.95) * fh - wh / 2), h: hash(i * 37 + cells.length * 1.7 + a * 0.9 + f * 13.1) }); cells.push(...row); rows.push(row); }
      const off = new Set(cells.slice().sort((a, b) => a.h - b.h).slice(0, sum - mine.length)); let p = 0;
      rows.forEach((row, f) => { const on = row.filter(q => !off.has(q)), who = mine.slice(p, p + on.length).sort((a, b) => hand(a) - hand(b)); p += on.length; who.forEach((j, a) => { T.x[j] = on[a].x; T.y[j] = on[a].y; T.f[j] = (f + 0.5) / F; }); });
      const lev = step.map(([a, s], b) => ({ y0: a * H0, y1: b + 1 < step.length ? step[b + 1][0] * H0 : H0, w: (wide1(a + 0.01) + 0.4) * px })), tw = lev[lev.length - 1].w, cap = [i === home ? 5 : Math.min(26, w0 * 0.34), Math.max(16, L.tall * 0.085), w0 * 0.36, w0 * 0.46, w0 * 0.3][kind];
      T.list.push({ i, kind, cx, w: w0, H: H0, tw, cap, lev, ww, wh, fh, cells, home: i === home, x0: cx - w0 / 2 - 4, x1: cx + w0 / 2 + 4 }); top = Math.max(top, H0 + cap);
    }
    T.home = T.list[home]; T.top = Math.ceil(top) + 4;
  }
  const NIGHTS = [['#211E55', '#191643', '#2E2A6E'], ['#1D1A4A', '#15133A', '#29255F'], ['#272360', '#1C194A', '#353079']], DAYS = [['#B9485F', '#863052', '#E08489'], ['#6458CE', '#463CA2', '#9A90EE'], ['#CB8D36', '#985F25', '#EFC377'], ['#8475DA', '#5D50B4', '#B9AFF6'], ['#963650', '#6A2443', '#C76272'], ['#C59E66', '#93713F', '#EBD2A0']];
  function house(g, h, day) {
    const { cx, kind, H, tw, w } = h, [wall, side, rim] = day ? DAYS[h.i * 5 % 6] : NIGHTS[h.i % 3], R = (col, x, y, a, b) => { g.fillStyle = col; g.fillRect(x, y, a, b); }, P = (col, q) => { g.fillStyle = col; poly(g, q); g.fill(); }, r = tw / 2, cap = h.cap;
    if (kind === 0 && !h.home) { const x = cx - r * 0.42, a = cap * 0.62; R(side, x - a * 0.36, -H - cap * 0.36, a * 0.1, cap * 0.36); R(side, x + a * 0.26, -H - cap * 0.36, a * 0.1, cap * 0.36); R(wall, x - a / 2, -H - cap * 0.8, a, cap * 0.5); R(side, x + a * 0.16, -H - cap * 0.8, a * 0.34, cap * 0.5); P(rim, [[x - a * 0.58, -H - cap * 0.78], [x, -H - cap], [x + a * 0.58, -H - cap * 0.78]]); }
    if (kind === 1) { R(rim, cx - 0.8, -H - cap, 1.6, cap); R(wall, cx - r * 0.5, -H - cap * 0.3, r, cap * 0.3); R(side, cx + r * 0.2, -H - cap * 0.3, r * 0.3, cap * 0.3); }
    if (kind === 2) { P(wall, [[cx - r, -H], [cx, -H - cap], [cx + r, -H]]); P(side, [[cx + r * 0.5, -H], [cx, -H - cap], [cx + r, -H]]); R(side, cx - r * 0.62, -H - cap * 0.86, r * 0.18, cap * 0.7); }
    if (kind === 3) { g.fillStyle = wall; g.beginPath(); g.ellipse(cx, -H, r, cap, 0, Math.PI, 0); g.fill(); g.save(); g.clip(); R(side, cx + r * 0.46, -H - cap, r, cap); g.restore(); }
    if (kind === 4) { P(wall, [[cx - r, -H], [cx - r, -H - cap], [cx + r, -H]]); P(rim, [[cx - r, -H - cap], [cx + r, -H], [cx + r, -H + 2.4], [cx - r, -H - cap + 2.4]]); }
    h.lev.forEach(q => { R(wall, cx - q.w / 2, -q.y1, q.w, q.y1 - q.y0 + 0.5); R(side, cx + q.w * 0.27, -q.y1, q.w * 0.23, q.y1 - q.y0 + 0.5); if (kind !== 2 && kind !== 3 && kind !== 4 || q !== h.lev[h.lev.length - 1]) R(rim, cx - q.w / 2 - 1.5, -q.y1 - 1, q.w + 3, 2.6); });
    if (h.home) R(rim, cx - w / 2 - 2, -H - cap, w + 4, cap);
    g.fillStyle = day ? 'rgba(38,20,66,.8)' : '#121038'; for (const q of h.cells) g.fillRect(q.x, q.y, h.ww, h.wh);
  }
  const fronts = day => Array.from({ length: 5 }, (_, m) => g => { g.translate(0, L.tw.top); L.tw.list.forEach(h => { if (h.i % 5 === m) house(g, h, day); }); }), dark = n => grow('wins-town', V.W, L.tw.top, fronts(false), n), lit = n => grow('wins-fronts', V.W, L.tw.top, fronts(true), n, V.dpr >= 1.5 ? 0.75 : 1);

  const run = (u, a = 0.3, b = 0.12) => { u = clamp(u, 0, 1); const k = 1 - a / 2 - b / 2; return (u < a ? u * u / (2 * a) : u < 1 - b ? u - a / 2 : k - (1 - u) * (1 - u) / (2 * b)) / k; };
  const curve = (a, b, m, n, q, q0, q1) => { const d = q1 - q0, u = (q - q0) / d, v = u * u, w = v * u; return a * (2 * w - 3 * v + 1) + b * (3 * v - 2 * w) + d * (m * (w - 2 * v + u) + n * (w - v)); };
  const sinkAt = q => V.VH * 1.25 * Math.pow(seg(q, 0, 0.36), 1.6), sees = (R, x, y) => Math.atan2(R.y - y, x - R.x);
  function ray(q) {
    const { W, H } = V, T = L.tw, C = L.cam[0], sy = C.y + L.H * L.spotAt * C.z, y = Math.min(T.ly + sinkAt(q), Math.max(H * 1.06, T.ly)), x = lerp(T.lx, L.booth, smooth(seg(q, TURN1, HOME))), far = Math.hypot(C.x - x, sy - y), on = smooth(seg(q, HOME, AIM));
    const a = q < UPHILL ? curve(T.a0, T.ai, 0, T.am, q, 0, UPHILL) : q < TURN1 ? curve(T.ai, T.a1, T.am, T.am * 0.25, q, UPHILL, TURN1) : q < HOME ? lerp(T.a1, T.a2, run(seg(q, TURN1, HOME), 0.2, 0.2)) : lerp(T.a2, sees({ x, y }, C.x, sy), on); return { x, y, a, h: lerp(lerp(19 * RAD, 13 * RAD, seg(q, 0, 0.2)), Math.asin(Math.min(0.9, L.spotR / far)), on), len: lerp(Math.hypot(W, H) * 1.2, far, on) };
  }
  let version = 0;
  function times() {
    const { W, H, VH } = V, T = L.tw, m = Worlds.marks && Worlds.marks.lamp, lx = m && isFinite(m.x) ? m.x : W * 0.62, ly = m && isFinite(m.y) ? m.y : VH * 0.6; if (T.lx === lx && T.ly === ly) return T;
    T.lx = lx; T.ly = ly; T.v = ++version; T.a0 = -16 * RAD; T.a1 = Math.PI; const foot = Math.max(H * 1.06, ly), at = (x, y) => Math.atan2(foot - y, x - lx); T.a1 = at(-W * 0.02, L.base - 16) + 6 * RAD; T.ai = at(W * 0.97, L.base - L.tall * 0.5); { const m1 = (T.ai - T.a0) / UPHILL, m2 = (T.a1 - T.ai) / (TURN1 - UPHILL); T.am = 2 * m1 * m2 / (m1 + m2); } T.a2 = Math.min(Math.atan2(foot - L.base + L.tall * 0.4, W * 0.99 - L.booth), 80 * RAD); T.gone = 0.36 * Math.pow(clamp((H - ly + VH * 0.26) / (VH * 1.25), 0, 1), 1 / 1.6);
    const NX = 24, NY = 8, grid = [], back = q => { const R = ray(q); return R; }, Rs = Array.from({ length: 85 }, (_, i) => ray(TURN1 * i / 84));
    for (let b = 0; b <= NY; b++) for (let a = 0; a <= NX; a++) { const x = W * a / NX, y = L.base - T.top * b / NY; let i = 84; while (i > 0 && Rs[i].a - Rs[i].h * 0.45 > sees(Rs[i], x, y)) i--; grid.push(i / 84 * TURN1); }
    T.on = new Float32Array(COUNT); T.off = new Float32Array(COUNT); T.land = new Float32Array(COUNT); T.list.forEach(h => { let q = TURN1; while (q < HOME) { const R = back(q); if (R.a - R.h * 0.85 <= sees(R, h.cx, L.base - h.H * 0.5)) break; q += 0.003; } h.ret = q;  }); const reach = H - L.base + L.tall;
    for (let j = 0; j < COUNT; j++) {
      const p = crowd.list[j], r = crowd.rows[p.r], gx = clamp(T.x[j] / W, 0, 0.9999) * NX, gy = clamp(-T.y[j] / T.top, 0, 0.9999) * NY, a = Math.floor(gx), b = Math.floor(gy), u = gx - a, w = gy - b, I = (y, x) => grid[y * (NX + 1) + x], z = hash(j * 0.77 + 3.3);
      T.on[j] = Math.max(0.124 + z * 0.026,  lerp(lerp(I(b, a), I(b, a + 1), u), lerp(I(b + 1, a), I(b + 1, a + 1), u), w) + (z - 0.35) * 0.03); const h = T.list[T.k[j]]; T.off[j] = h.ret + FALL * (1 - T.f[j]) + hash(j * 1.31 + 0.9) * 0.02; T.land[j] = T.off[j] + 0.06 + 0.135 * (r.y - L.base - T.y[j]) / reach;
    }
    { const h = T.home; T.seen = 0; while (T.seen < TURN1) { const R = ray(T.seen); if (R.a + R.h * 0.4 >= sees(R, h.cx, L.base - h.H - L.rider * 0.6)) break; T.seen += 0.003; } }
    const byT = (a, o, k) => { const id = new Float64Array(COUNT); for (let j = 0; j < COUNT; j++) id[j] = Math.round((a[j] + 1) * 1e6) * 4096 + j; id.sort(); T[o] = new Uint16Array(COUNT); T[k] = new Uint16Array(COUNT); for (let i = 0; i < COUNT; i++) { const j = id[i] % 4096; T[o][i] = j; T[k][j] = i; } }; byT(T.on, 'o1', 'r1'); byT(T.off, 'o2', 'r2');
    const rows = crowd.rows, n = rows.length; let last = 0; for (let i = n - 1; i >= 0; i--) { const r = rows[i]; let first = 9; for (let j = r.at; j < r.at + r.n; j++) first = Math.min(first, T.land[j]); r.up = last = Math.max(last, Math.min(first - 0.085, lerp(0.36, 0.57, 1 - i / (n - 1)))); for (const g of r.gs) { let m = 0; for (let j = g.from; j < g.to; j++) m = Math.max(m, T.land[j]); g.full = m; } }
    return T;
  }
  const upto = (a, o, q) => { let lo = 0, hi = o.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[o[m]] <= q) lo = m + 1; else hi = m; } return lo; }, TONE = ['#FFE2A2', '#FFE2A2', '#FFD98C', '#FFF1CF', '#FFE2A2', '#FFCB74'];
  function windows(q) {
    const T = L.tw, a = art('wins-windows', V.W, T.top, () => {}), g = a.getContext('2d'); if (a.v !== T.v) { a.v = T.v; a.st = new Uint8Array(COUNT); a.n1 = a.n2 = 0; a.gone = new Uint8Array(12); a.back = new Float64Array(12).fill(-9); g.clearRect(0, 0, V.W, T.top); }
    const n1 = upto(T.on, T.o1, q), n2 = upto(T.off, T.o2, q), set = j => { const on = T.r1[j] < n1 && T.r2[j] >= n2 ? 1 : 0; if (on === a.st[j]) return; a.st[j] = on; const h = T.list[T.k[j]]; if (on) { g.fillStyle = TONE[j % 6]; g.fillRect(T.x[j], T.top + T.y[j], h.ww, h.wh); } else g.clearRect(T.x[j], T.top + T.y[j], h.ww, h.wh); };
    for (let i = Math.min(a.n1, n1), e = Math.max(a.n1, n1); i < e; i++) set(T.o1[i]); for (let i = Math.min(a.n2, n2), e = Math.max(a.n2, n2); i < e; i++) set(T.o2[i]); a.n1 = n1; a.n2 = n2; return a;
  }
  const calm = q => still ? 0 : smooth(seg(q, 0.37, 0.395)) * (1 - smooth(seg(q, 0.46, 0.51)));
  const home1 = i => Math.floor(hash(i * 5.7 + 2.3) * COUNT);
  function homes(a, q, t) {
    const T = L.tw, live = calm(q) > 0.5, g = a.getContext('2d'); for (let i = 0; i < 12; i++) { const j = home1(i), off = live && a.st[j] && Math.sin(t * (0.3 + 0.17 * hash(i * 3.1 + 0.4)) + i * 2.4) > 0.68 ? 1 : 0; if (off === a.gone[i]) continue; a.gone[i] = off; const h = T.list[T.k[j]]; if (off) g.clearRect(T.x[j], T.top + T.y[j], h.ww, h.wh); else if (a.st[j]) { a.back[i] = t; g.fillStyle = TONE[j % 6]; g.fillRect(T.x[j], T.top + T.y[j], h.ww, h.wh); } }
  }
  const sector = (c, R, lo, hi) => { const d = V.W + V.H * 2, n = Math.max(1, Math.ceil((hi - lo) / 1.1)); c.beginPath(); c.moveTo(R.x, R.y); for (let i = 0; i <= n; i++) { const a = lerp(lo, hi, i / n); c.lineTo(R.x + Math.cos(a) * d, R.y - Math.sin(a) * d); } c.closePath(); c.clip(); };
  const roofAt = (h, q) => h.H - (h.H + h.cap) * seg(q, h.ret + 0.014, h.ret + FALL + 0.045);
  function shown(c, im, h, q) {
    const k = im.width / V.W, T = L.tw, x = h.x0, w = h.x1 - h.x0, top = roofAt(h, q), cut = (from, to, at) => { const low = Math.max(from, from - at); if (to - low > 0.2) c.drawImage(im, x * k, (T.top - to) * k, w * k, (to - low) * k, x, L.base - at - (to - from), w, to - low); };
    if (top >= h.H) cut(0, h.H + h.cap, 0); else { if (top > 0.2) cut(0, top, 0); cut(h.H - 1, h.H + h.cap, top - 1); }
  }
  function water(c, im, t, a) {
    const T = L.tw, k = im.width / V.W, n = V.wide ? 18 : 14, d = T.top / n, z = 0.78, g0 = c.globalAlpha; for (let i = 0; i < n; i++) { const y = L.base + 2 + i * d * z; if (y > V.H) break; c.globalAlpha = g0 * a * (0.42 - 0.3 * i / n); c.save(); c.translate(still ? 0 : Math.sin(i * 1.7 + t * 1.5) * (0.8 + i * 0.22), y); c.scale(1, -1); c.drawImage(im, 0, (T.top - (i + 1) * d) * k, V.W * k, d * k, 0, -d * z, V.W, d * z); c.restore(); } c.globalAlpha = g0;
  }
  function town(c, q, t, R) {
    const T = L.tw, { W, H } = V, D = dark(), im = windows(q), turning = q < TURN1; if (q > 0.34) homes(im, q, t); if (q >= DARK) { c.save(); if (turning) sector(c, R, lerp(-42, -88, seg(q, 0.15, 0.2)) * RAD, R.a - R.h);
    c.fillStyle = NIGHT; if (turning) c.fillRect(0, 0, W, H); const dry = 1 - seg(q, 0.5, 0.65); c.fillStyle = '#15123A'; c.globalAlpha = dry * seg(q, DARK, DARK + 0.05); c.fillRect(0, L.base, W, H); c.globalAlpha = 1; if (dry > 0) water(c, im, t, dry); for (const h of T.list) shown(c, D, h, q); c.restore(); }
    const see = seg(q, 0.115, 0.16); if (q < AIM && see > 0) { const F = lit(); c.save(); sector(c, R, R.a - R.h, R.a + R.h); c.globalAlpha = see; for (const h of T.list) { const a = sees(R, h.x0, L.base), b = sees(R, h.x1, L.base), e = sees(R, h.cx, L.base - h.H - h.cap); if (Math.min(a, b, e) < R.a + R.h && Math.max(a, b, e) > R.a - R.h) shown(c, F, h, q); } c.restore(); }
    c.save(); c.beginPath(); c.rect(0, L.base - T.top - 20, W, T.top + 21); c.clip(); c.drawImage(im, 0, L.base - T.top, W, T.top); { const n1 = upto(T.on, T.o1, q); c.fillStyle = WARM; for (let i = n1 - 1; i >= 0; i--) { const j = T.o1[i], u = (q - T.on[j]) / 0.022; if (u >= 1) break; if (T.off[j] <= q) continue; const h = T.list[T.k[j]], e = 1 - u, a = h.ww * e * 0.24; c.globalAlpha = e; c.fillRect(T.x[j] - a, L.base + T.y[j] - a, h.ww + a * 2, h.wh + a * 2); } for (let i = 0; i < 12; i++) { const e = 1 - (t - im.back[i]) / 0.4; if (e <= 0 || e > 1 || im.gone[i]) continue; const j = home1(i), h = T.list[T.k[j]], a = h.ww * e * 0.24; if (!im.st[j]) continue; c.globalAlpha = e; c.fillRect(T.x[j] - a, L.base + T.y[j] - a, h.ww + a * 2, h.wh + a * 2); } c.globalAlpha = 1; } c.restore();
  }
  const wave = (g, r, t) => { const v = 0.5 + 0.5 * Math.sin(g.k * 0.95 + r.i * 0.42 - t * 0.95); return 0.36 + 0.64 * v * v * (3 - 2 * v); }, oneArt = () => art('wins-one', 48, 48, g => phoneLight(g, 24, 24, 21.8, 1));
  const sits = (r, q) => q >= 1 ? 0 : (1 - go(seg(q, 0.855 + 0.075 * r.i / crowd.rows.length, 0.925 + 0.075 * (r.i + 1) / crowd.rows.length), 0.05)) * r.s * 0.8;
  function gather(c, q, t) {
    const T = L.tw, B = bodies(), A = lights(), { W } = V, kb = V.dpr * crowd.kb, k = V.dpr * crowd.kl, one = oneArt(), list = crowd.list;
    for (const r of crowd.rows) {
      const f = out(seg(q, r.up, r.up + 0.08)); c.globalAlpha = 1; if (f <= 0) continue; const b = r.b, l = r.l, low = sits(r, q); c.drawImage(B, 0, b.ay * kb, W * kb, b.h * kb, 0, r.y - b.oy + (1 - f) * r.s * 2.4 + low, W, b.h); if (q > 0.85 && q < 1) { c.fillStyle = deep(r); c.fillRect(0, r.y + b.h - b.oy + low - 1, W, r.s * 1.2); }
      for (const g of r.gs) { const a = wave(g, r, t); if (q >= g.full) { c.globalAlpha = a; c.drawImage(A, g.x * k, l.ay * k, g.w * k, l.h * k, g.x, r.y - l.oy + low, g.w, l.h); } for (let j = g.from; j < g.to; j++) if (T.land[j] <= q && (q < g.full || list[j].keep)) { const p = list[j], R = r.s * 1.1; c.globalAlpha = a * (0.62 + 0.38 * p.h); c.drawImage(one, p.x + p.s * p.a - R, r.y + p.dy - p.s * p.lift * 0.78 - R + low, R * 2, R * 2); } }
      if (r.i === L.spy.r) { c.globalAlpha = 1; if (q > JUMP[0]) roofer(c, q, t); rider(c, q, t, r); }
    }
    const n2 = upto(T.off, T.o2, q); c.fillStyle = '#FFE9BC'; c.globalAlpha = 1;
    for (let i = 0; i < n2; i++) { const j = T.o2[i]; if (T.land[j] <= q) continue; const p = list[j], r = crowd.rows[p.r], h = T.list[T.k[j]], u = (q - T.off[j]) / (T.land[j] - T.off[j]), x0 = T.x[j] + h.ww / 2, y0 = L.base + T.y[j] + h.wh / 2, y1 = r.y + p.dy - p.s * p.lift * 0.78 + sits(r, q), y = lerp(y0, y1, u * u * (1.9 - 0.9 * u)), out1 = clamp((y - L.base + 30) / (y1 - L.base + 30), 0, 1), e = out1 * out1 * (3 - 2 * out1), x = lerp(x0, p.x + p.s * p.a, e) + Math.sin(u * 5 + j) * bell(e) * p.s * 0.5,  w = lerp(h.ww, p.s * 0.3, e), g = lerp(h.wh, p.s * 0.46, e); if (p.s > 13 && u > 0.2) { const R = p.s * 0.85 * e; c.drawImage(one, x - R, y - R, R * 2, R * 2); } c.fillRect(x - w / 2, y - g / 2, w, g); }
  }
  const JUMP = [0.58, 0.715];
  function rider(c, q, t, r) { const u = seg(q, JUMP[1] - 0.015, JUMP[1] + 0.045); if (u <= 0) return; const h = r.s * 0.4, y = r.y - r.s * (0.95 + bob(t) * u) + (1 - out(u)) * h * 4 + sits(r, q), low = crowd.rows[r.i + 1]; spy(c, L.spy.x, y, h, Math.max(low.y + low.s * 0.04 + sits(low, q), y + h * 2.9)); }
  let rested = { q: 0, t: 0 }; const tells = (q, t) => { if (Math.abs(q - rested.q) > 0.0015 || t < rested.t) rested = { q, t }; return led && !still ? back(seg(t - rested.t, 2, 2.3)) * smooth(seg(q, 0.36, 0.385)) * (1 - smooth(seg(q, 0.55, 0.575))) : 0; };
  function roofer(c, q, t, R) {
    const T = L.tw, h = T.home, u = seg(q, JUMP[0], JUMP[1]); if (u >= 1 || q < 0.1) return; const r = crowd.rows[L.spy.r], z0 = L.rider, z1 = r.s * 0.4 / 34 * 300 * 0.9, y0 = L.base - Math.max(roofAt(h, Math.min(q, JUMP[0])) + h.cap - 1, 0), x0 = h.cx + h.w * 0.08, turn = q < TURN1; if (turn && sees(R, x0, y0) > R.a + R.h + 0.1) return;
    const found = seg(q, T.seen, T.seen + 0.05), w = still ? 0.4 : Math.sin(t * 7), wave1 = Hero.pose({ aN: 2.12, eN: 0.66 + 0.42 * w, aF: -0.5, smile: 1, y: 0 }) , shy = Hero.pose({ aN: 1.9, eN: 1.5, head: -0.12, lean: -0.05, smile: 0.4 }), stand = Hero.mix(shy, wave1, smooth(found)), P = u > 0 ? Hero.mix(stand, Hero.moves.leap.f(0.12 + 0.72 * u), seg(u, 0, 0.12)) : stand;
    const x = lerp(x0, L.spy.x, u), y = lerp(y0, r.y + r.s * 1.6, u) - bell(u) * V.VH * 0.1, z = lerp(z0, z1, u) / 300; c.save(); if (turn) sector(c, R, -80 * RAD, R.a + R.h); c.translate(x, y); c.scale(z, z); Hero.draw(c, P, Stage.HOTPAL); c.restore(); return { x, y };
  }

  function headBack(g, kind, r, col, rim) {
    const shape = f => {
      g.fillStyle = f; g.beginPath(); g.moveTo(-2.05 * r, 6 * r); g.lineTo(-2.05 * r, 2.5 * r); g.bezierCurveTo(-2.0 * r, 1.5 * r, -1.1 * r, 1.45 * r, -0.5 * r, 1.12 * r); g.lineTo(0.5 * r, 1.12 * r); g.bezierCurveTo(1.1 * r, 1.45 * r, 2.0 * r, 1.5 * r, 2.05 * r, 2.5 * r); g.lineTo(2.05 * r, 6 * r); g.closePath(); g.fill(); const e = (x, y, a, b) => { g.beginPath(); g.ellipse(x * r, y * r, a * r, b * r, 0, 0, TAU); g.fill(); };
      e(0, 0, 0.92, 1.08); g.fillRect(-0.42 * r, 0.6 * r, 0.84 * r, 0.8 * r);
      if (kind === 1) e(0, -1.25, 0.46, 0.42); if (kind === 2) { e(0, -0.36, 1.14, 0.92); e(-0.2, -0.75, 0.8, 0.7); } if (kind === 3) { e(0, 0.2, 1.08, 1.28); g.fillRect(-1.06 * r, 0.1 * r, 2.12 * r, 1.7 * r); } if (kind === 4) { e(-0.95, 0.05, 0.3, 0.44); e(0.95, 0.05, 0.3, 0.44); } if (kind === 5) for (let i = 0; i < 9; i++) { const a = Math.PI * (0.95 + i * 0.1375); e(Math.cos(a) * 0.86, Math.sin(a) * 0.95 + 0.05, 0.42, 0.42); }
    };
    shape(rim); g.save(); g.translate(0, r * 0.2); shape(col); g.restore();
    if (kind === 4) { g.strokeStyle = rim; g.lineWidth = r * 0.16; g.beginPath(); g.arc(0, 0, r * 1.06, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
    if (kind === 2) { g.strokeStyle = 'rgba(16,14,42,.35)'; g.lineWidth = r * 0.06; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(-1.05 * r, (-0.5 + i * 0.3) * r); g.quadraticCurveTo(0, (0.1 + i * 0.28) * r, 1.05 * r, (-0.62 + i * 0.3) * r); g.stroke(); } }
  }
  const backArt = (k, n, r, warm) => art('wins-back' + k + n + (warm ? 'w' : ''), r * 4.6, r * 9, g => { g.translate(r * 2.3, r * 2.1); headBack(g, k, r, n ? '#17143F' : '#2B2769', n ? (warm ? '#5B3B4A' : '#332E78') : warm ? '#D79A50' : '#5750B0'); });
  function rowAt(s) {
    const b = seg(s, H2, H3), d = seg(s, H3, H4), up = go(seg(s, H1 + 0.36 * (H2 - H1), H2), 0.02); return { a: up > 0 ? 1 : 0, up: (1 - up) * L.rise, dy: (1 - up) * L.rise + lerp(L.row2, L.row3, b) + d * L.row4 };
  }
  function front(c, s, t, warm, clap) {
    const R = rowAt(s), up = seg(s, H2 + 0.45, H2 + 0.95) * (1 - seg(s, H3, H3 + 0.3)); if (R.a <= 0) return;
    L.rows.forEach((W0, n) => W0.list.forEach((p, i) => { if (p.stay || p.gap && up <= 0) return; const r = W0.r, w = r * 4.6, h = r * 9, x = p.x, y = W0.y + R.dy * (n ? 1.25 : 1) + (p.gap ? (1 - out(up)) * r * 7 : 0) + (still ? 0 : Math.sin(t * (clap ? 5 : 0.9) + i * 2.1 + n) * r * (clap ? 0.09 : 0.035)); if (y - r * 2.4 > V.H) return; c.globalAlpha = 1; c.drawImage(backArt(p.k, n, r, false), x - w / 2, y - r * 2.1, w, h); if (warm > 0) { c.globalAlpha = warm; c.drawImage(backArt(p.k, n, r, true), x - w / 2, y - r * 2.1, w, h); } })); c.globalAlpha = 1;
  }
  function threeLights(c, s, t, k = 1) {
    const w = seg(s, H1, H2), a = (1 - seg(s, H2, H2 + 0.4)) * seg(k, 0.84, 0.94); if (a <= 0) return; const e = smooth(w);
    L.three.forEach((q, i) => {
      const p = crowd.list[crowd.keep[i]], r = crowd.rows[p.r], sz = lerp(p.s, L.lampS, e), x = lerp(p.x + p.s * p.a, q.x, e) + (still ? 0 : Math.sin(t * 1.3 + i * 2) * sz * 0.08), y = lerp(r.y + p.dy - p.s * p.lift * 0.78 + sits(r, k), q.y, e);
      if (w > 0.3) { c.globalAlpha = a * seg(w, 0.3, 0.7); c.strokeStyle = '#2B2769'; c.lineWidth = sz * 0.36; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + sz * 0.2); c.quadraticCurveTo(x + sz * 0.2, y + sz * 1.5, x - sz * 0.2, y + sz * 3); c.stroke(); }
      c.globalAlpha = a; const R = sz * 1.1; c.drawImage(art('wins-one', 48, 48, g => phoneLight(g, 24, 24, 21.8, 1)), x - R, y - R, R * 2, R * 2); glow(c, x, y, sz * 1.8, 0.22);
    }); c.globalAlpha = 1;
  }

  function curtain(c, k, kb, t, edge, C = [RED, RED2, RED3, GOLD2]) {
    const half = L.hw, y1 = L.H, n = 9, keep = half - edge;
    for (const d of [-1, 1]) {
      const x0 = d * half, wT = lerp(half + 2, keep, k), wB = lerp(half + 3, keep * 1.12, kb), wM = lerp(half + 2, keep * 0.86, lerp(k, kb, 0.45)); if (Math.max(wT, wB, wM) < 1) continue;
      const X = (u, w, y) => x0 - d * w * u + (still ? 0 : Math.sin(t * 0.9 + u * 7 + d) * y * 1.6);
      for (let i = 0; i < n; i++) {
        const a = i / n, b = (i + 1) / n, m = lerp(a, b, 0.34), e = lerp(a, b, 0.8), hem = y1 + (i % 2 ? 0 : -2.5);
        const strip = (p, q, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(X(p, wT, 0), 0); c.quadraticCurveTo(X(p, wM, 0.5), y1 / 2, X(p, wB, 1), hem); c.lineTo(X(q, wB, 1) - d * 0.6, hem); c.quadraticCurveTo(X(q, wM, 0.5) - d * 0.6, y1 / 2, X(q, wT, 0) - d * 0.6, 0); c.closePath(); c.fill(); };
        strip(a, b, C[0]); strip(a, m, C[1]); strip(e, b, C[2]);
        c.fillStyle = C[3]; const xa = X(a, wB, 1), xb = X(b, wB, 1); poly(c, [[xa, hem - 9], [xb - d * 0.6, hem - 9], [xb - d * 0.6, hem - 1], [xa, hem - 1]]); c.fill();
      }
    }
  }
  function pelmet(c) {
    const h = L.pel, x0 = -L.hw, n = Math.max(4, Math.round(L.hw * 2 / (h * 2.2))), w = L.hw * 2 / n, y = -1;
    for (let i = 0; i < n; i++) { const x = x0 + i * w; for (const [k, col, o] of [[2.1, GOLD, 0], [1.82, RED2, 0], [1.2, RED, 0.05]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x + w * o, y); c.quadraticCurveTo(x + w / 2, y + h * k, x + w * (1 - o), y); c.closePath(); c.fill(); } }
  }

  function wall(c, z) {
    const hw = L.hw, o = V.W * 1.4, y1 = L.H; c.fillStyle = IND; c.fillRect(-hw - o, -V.VH * 2, (hw + o) * 2, y1 + V.VH * 4);
    const g = (a, w, y, col) => { c.fillStyle = col; c.fillRect(-hw - a - w, y, w, y1 - y + 60); c.fillRect(hw + a, y, w, y1 - y + 60); };
    g(16, 46, -40, '#211E50'); g(76, 40, -4, '#1E1B49'); g(130, 34, 34, '#1B1843'); if (V.wide) g(180, 60, 80, '#1B1843');
    c.strokeStyle = GOLD2; c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const e = 5 + i * 5, q = -5 - i * 5; c.globalAlpha = 0.95 - i * 0.25; c.beginPath(); c.moveTo(-hw - e, y1 + 40); c.lineTo(-hw - e, q); c.lineTo(hw + e, q); c.lineTo(hw + e, y1 + 40); c.stroke(); }
    const near = V.wide ? 1 - seg(z, 1.02, 1.16) : 1;  for (const d of [-1, 1]) for (let i = 0; i < (V.wide ? 1 : 3); i++) { c.globalAlpha = 0.5 * (d < 0 ? near : 1); if (c.globalAlpha <= 0.01) continue; const x = d * (hw + 39 + i * 56), y = -26 + i * 36; c.beginPath(); c.moveTo(x - 11, y1 + 40); c.lineTo(x - 11, y + 12); c.lineTo(x, y); c.lineTo(x + 11, y + 12); c.lineTo(x + 11, y1 + 40); c.moveTo(x, y + 20); c.lineTo(x, y1 + 40); c.stroke(); } c.globalAlpha = 1;
  }
  function boards(c, gold, floor = L.floor) {
    const { hw, H: y1 } = L, d = y1 + 9; c.fillStyle = gold ? '#B97A2B' : '#2A2662'; poly(c, [[-hw, floor - 1], [hw, floor - 1], [hw + 20, d], [-hw - 20, d]]); c.fill();
    c.strokeStyle = gold ? '#A56A22' : '#221E54'; c.lineWidth = 1.5; for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(i * hw / 7, floor); c.lineTo(i * (hw + 34) / 7, d); c.stroke(); }
  }
  function apron(c) { const { hw, H: y1 } = L, o = V.W * 1.4, d = y1 + 8; c.fillStyle = '#1D194C'; c.fillRect(-hw - o, d, (hw + o) * 2, V.VH); c.fillStyle = GOLD; c.fillRect(-hw - 22, d, hw * 2 + 44, 3.5); c.fillStyle = GOLD2; for (let x = -hw - 16; x < hw + 16; x += 17) c.fillRect(x, d + 9, 8, 2); }
  function fan(c, x, y, R, cols, n, r0 = 0) { const a0 = Math.PI, d = Math.PI / n; for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(x + r0 * Math.cos(a0 + i * d), y + r0 * Math.sin(a0 + i * d)); c.arc(x, y, R, a0 + i * d, a0 + (i + 1) * d + 0.003); if (r0) c.arc(x, y, r0, a0 + (i + 1) * d, a0 + i * d, true); c.closePath(); c.fill(); } }

  function setThird(c, on) {
    const { hw } = L, floor = L.lift.floor, w = hw * 2; c.fillStyle = IND2; c.fillRect(-hw, 0, w, floor); c.fillStyle = '#2E2A6A'; c.fillRect(-w * 0.34, 0, w * 0.68, floor); c.fillStyle = '#353078'; c.fillRect(-w * 0.2, 0, w * 0.4, floor);
    c.strokeStyle = GOLD2; c.lineWidth = 1.4; c.globalAlpha = 0.8; c.beginPath(); for (const f of [0.2, 0.34, 0.43]) for (const d of [-1, 1]) { c.moveTo(d * w * f, 0); c.lineTo(d * w * f, floor); } c.stroke(); c.globalAlpha = 1; boards(c, false, floor);
    if (on > 0) { const q = L.led, y = q.y + q.h, g = c.createLinearGradient(0, y, 0, y + q.h * 0.9); g.addColorStop(0, `rgba(122,112,255,${0.5 * on})`); g.addColorStop(1, 'rgba(122,112,255,0)'); c.fillStyle = g; poly(c, [[-q.w / 2, y], [q.w / 2, y], [q.w * 0.62, y + q.h * 0.9], [-q.w * 0.62, y + q.h * 0.9]]); c.fill(); }
  }
  const rays = () => { const q = L.ledPx; return art('wins-rays', q.w, q.h, g => { g.fillStyle = '#4640BE'; g.fillRect(0, 0, q.w, q.h); fan(g, q.w / 2, q.h * 1.04, q.w, ['#4640BE', '#5750D6'], 18); }); };
  function fit(name) {
    const q = L.ledPx, Z = L.zone, im = Kit.pics[name].pic, K = KEEP[name], b = LINE[name], ks = K.map(r => Math.max(0 , Math.min((Z[2] - Z[0]) / ((r[2] - r[0]) * im.width), (Z[3] - Z[1]) / ((r[3] - r[1]) * im.height)))), r = K[ks.findIndex(k => k >= ks[ks.length - 1] * (V.wide || V.W > 600 ? 0.72 : 0.79))];
    const cover = Math.max(q.w / im.width, q.h / im.height); let k = Math.max(ks[K.indexOf(r)], cover), h, y; const lay = () => { h = im.height * k; y = clamp((Z[1] + Z[3]) / 2 - (r[1] + r[3]) / 2 * h, q.h - h, 0); }; lay();
    if (b && -y / h > b[0] && -y / h < b[1]) { const part = q.h / h; if (part <= 1 - b[1]) y = -b[1] * h; else if (part >= r[3] - b[0]) y = -b[0] * h; else { const less = k * part / (r[3] - b[0]); k = less >= cover ? less : k * part / (1 - b[1]); h = im.height * k; y = less >= cover ? -b[0] * h : q.h - h; } }
    const w = im.width * k; return { w, h, x: clamp((Z[0] + Z[2]) / 2 - (r[0] + r[2]) / 2 * w, q.w - w, 0), y };
  }
  const wide3 = name => { const q = L.ledPx, has = Kit.has(name); return art('wins-led' + name + has, q.w, q.h, g => { if (!has) return; const p = fit(name); g.drawImage(Kit.pics[name].pic, p.x, p.y, p.w, p.h); }); };
  const CUTS = 7; function cut(name, n = CUTS) {
    if (!Kit.has(name)) return null; const im = Kit.pics[name].pic, k = V.dpr, w = im.width / k, h = im.height / k, on = m => g => { g.globalCompositeOperation = m; g.drawImage(m === 'source-over' ? g.canvas : im, 0, 0, w, h); };
    return grow('wins-cut' + name, w, h, [on('copy'), on('destination-in'), on('destination-in'), on('destination-in'), on('source-over'), on('source-over'), g => { g.globalCompositeOperation = 'source-over'; g.drawImage(g.canvas, 0, 0, w, h); if (name === HERO && im.width === 624) mend(g, 1 / k); }], n);
  }
  function mend(g, k) {
    const P = (C, q) => { g.fillStyle = C; poly(g, q.map(p => [p[0] * k, p[1] * k])); g.fill(); }, S = q => { g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k)); g.stroke(); };
    g.globalCompositeOperation = 'destination-over'; P('#17161B', [[113, 624], [134, 624], [134, 697], [127, 692], [119, 660], [116, 645], [113, 645]]); P('#9A8B8B', [[108, 655], [128, 655], [128, 693], [108, 693]]); P('#151418', [[437, 682], [451, 682], [451, 697], [437, 697]]);
    g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#17161B'; g.lineWidth = 5 * k; g.lineCap = g.lineJoin = 'round'; S([[124.5, 611], [124.5, 622]]); S([[126, 642], [124.5, 648], [122.5, 653], [121.5, 660]]); g.globalCompositeOperation = 'source-over';
  }
  let turnT = 0, turnN = 0;
  const reel = () => { const r = REEL.filter(n => Kit.has(n)); return r.length ? r : [STAGE]; };
  function showing(t) { const r = reel(), n = r.length; return [r[(turnN + n - 1) % n], r[turnN % n], turnN && !still ? seg(t - turnT, 0, 0.55) : 1]; }
  function screen(c, up, t, hit) {
    const q = L.led, x = -q.w / 2, y = q.y; c.strokeStyle = '#0B0920'; c.lineWidth = 4; for (const f of [-0.3, 0.3]) { c.beginPath(); c.moveTo(q.w * f, y - 4); c.lineTo(q.w * f, -20); c.stroke(); }
    c.fillStyle = '#0B0920'; box(c, x - 5, y - 5, q.w + 10, q.h + 10, 3); c.fill(); c.save(); c.beginPath(); c.rect(x, y, q.w, q.h); c.clip(); c.drawImage(rays(), x, y, q.w, q.h);
    const [A, B, u] = showing(t), one = (n, dx) => c.drawImage(wide3(n), x + dx, y + Math.max(0, 1 - up) * q.h * 1.02, q.w, q.h);
    if (up > 0) { const e = smooth(u); if (A !== B && u < 1) { one(A, -q.w * e); one(B, q.w * (1 - e)); } else one(B, 0); }
    if (up > 0) { const m = L.him, C = L.cam[1], k = 1 / C.z, hx = (m.x - C.x) * k, hy = (m.top + 40 * m.k - C.y) * k + (1 - up) * q.h, r = 92 * m.k * k, g = c.createRadialGradient(hx, hy, r * 0.3, hx, hy, r); g.addColorStop(0, `rgba(19,16,53,${0.86 * up})`); g.addColorStop(0.5, `rgba(19,16,53,${0.5 * up})`); g.addColorStop(1, 'rgba(19,16,53,0)'); c.fillStyle = g; c.fillRect(x, y, q.w, q.h); }
    if (hit > 0) { c.fillStyle = `rgba(255,249,234,${hit * 0.5})`; c.fillRect(x, y, q.w, q.h); } c.restore();
  }
  const RIM = 190;
  function lectern(c) {
    const y = -RIM; c.strokeStyle = '#0B0920'; c.lineWidth = 1.8; c.lineCap = 'round'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 40, y + 2); c.quadraticCurveTo(d * 39, y - 17, d * 23, y - 21); c.stroke(); c.save(); c.translate(d * 19.5, y - 22.4); c.rotate(d * 0.36); c.fillStyle = '#0B0920'; c.beginPath(); c.ellipse(0, 0, 5.6, 3.5, 0, 0, TAU); c.fill(); c.restore(); }
    const b = (w0, w1, y0, y1, col) => { c.fillStyle = col; poly(c, [[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]]); c.fill(); }; b(46, 38, y + 6, 30, '#131035'); b(33, 27, y + 6, 30, '#1F1B52'); b(17, 14, y + 6, 30, '#29256A');
    b(54, 51, y, y + 7, GOLD); b(50, 47, y + 7, y + 9.4, GOLD2);
  }
  const HAND = { aL: 0.34, eL: -2.2, fL: 0.75, hL: 'flat' }, POSES = [
    t => Gurman.at('idle', t, { ...HAND, aR: 0.5 + 0.04 * Math.sin(t * 0.8), eR: 2.02 + 0.1 * Math.sin(t * 0.8 - 0.7), wR: -0.1 + 0.12 * Math.sin(t * 0.8 - 1.3), hR: 'open', look: 0.14 + 0.12 * Math.sin(t * 0.37), smile: 0.8 }),
    t => Gurman.at('idle', t, { ...HAND, aR: 0.98 + 0.03 * Math.sin(t * 3 + 1), eR: 1.3, hR: 'point', smile: 1, brow: 0.5, look: 0.16 }),
    t => Gurman.at('idle', t, { ...HAND, aR: 0.5, eR: 1.9, hR: 'thumb', look: -0.1, smile: 1, brow: 0.3 }),
    t => Gurman.at('idle', t, { ...HAND, aR: 0.72, eR: 2 + 0.16 * Math.sin(t * 9), wR: 0.2 * Math.sin(t * 9 - 0.9), hR: 'open', look: 0.1, smile: 1, brow: 0.4 }),
    t => Gurman.at('idle', t, { ...HAND, aR: 0.8, eR: 1.78, hR: 'point', look: 0.34, ex: 0.3, ey: -0.8, brow: 0.6, smile: 0.9 }) ];
  const turned = q => L.side < 0 ? q : Object.assign(q, { aL: q.aR, aR: q.aL, eL: q.eR, eR: q.eL, fL: q.fR, fR: q.fL, wL: q.wR, wR: q.wL, hL: q.hR, hR: q.hL, look: -q.look, ex: -q.ex, turn: -q.turn, lean: -q.lean, hip: -q.hip });
  const flashes = []; let poseN = 0, poseWas = 0, poseT = -9, eyeX = 0, eyeY = 0, eyeT = -9;
  function speaker(c, rise, s, t) {
    const T = L.lift, b = past(s - H2, 0.31), hole = b <= 0 ? 0 : seg(b, 0.012, 0.04) * (1 - seg(b, 0.26, 0.31)), down = b <= 0 ? 0 : Math.pow(seg(b, 0.053, 0.25), 1.35), hy = b <= 0 ? 0 : lerp(L.H + 8, T.y, seg(b, 0.02, 0.066)); if (hole > 0) { c.fillStyle = '#0C0A26'; c.beginPath(); c.ellipse(T.x, hy, T.rx * hole, T.ry, 0, 0, TAU); c.fill(); }
    if (b > 0 ? down >= 1 : rise <= 0.01) return; const k = L.him, C2 = L.cam[1], on = still ? +(showing(t)[1] === STAGE) : t - poseT < 2.8 && s > 0.9 ? poseN : 0, was = on ? poseWas : poseN, since = on ? t - poseT : t - poseT - 2.8; const as = n => turned(POSES[n](t)); let q = as(on);
    if (!still && since < 0.3 && since >= 0 && was !== on) q = Gurman.mix(as(was), q, out(since / 0.3)); if (b > 0.012) q = Gurman.mix(q, turned(Gurman.at('idle', t, { ...HAND, aR: HAND.aL, eR: HAND.eL, fR: HAND.fL, hR: HAND.hL, look: 0.1, smile: 1 })), seg(b, 0.012, 0.05));
    if (!still && t - eyeT < 1.6) { const e = smooth(Math.min(1, (t - eyeT) / 0.12, (1.6 - t + eyeT) / 0.3)); q.ex = lerp(q.ex, eyeX, e); q.ey = lerp(q.ey, eyeY, e); q.look = lerp(q.look, eyeX * 0.5, e); }
    c.save(); if (b > 0) { const w = L.hw * 2; c.beginPath(); c.moveTo(-w, -60); c.lineTo(w, -60); c.lineTo(w, hy); c.ellipse(T.x, hy, T.rx, T.ry, 0, 0, Math.PI); c.lineTo(-w, hy); c.closePath(); c.clip(); }
    c.translate((k.x - C2.x) / C2.z, (k.feet + (b > 0 ? down * T.far : (1 - rise) * k.drop) - C2.y) / C2.z); c.scale(k.k / C2.z, k.k / C2.z); Kit.me(c, 0, 0, 300, q, t, 'suit'); lectern(c); c.restore();
  }
  function pop(c, f, t) { const a = (t - f.t) / 0.34; if (a < 0 || a > 1) return; const e = 1 - a, r = f.r * (0.7 + 0.5 * out(a)); glow(c, f.x, f.y, r, e * 0.95, '255,249,234'); c.globalAlpha = e; c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(f.x, f.y, r * 0.2 * e, 0, TAU); c.fill(); c.globalAlpha = 1; }
  function flashAll(c, t, amount) {
    if (still || amount <= 0) return; for (const f of flashes) pop(c, f, t); const q = rowAt(now2);
    for (let i = 0; i < 3; i++) { const P = 2.3 + i * 0.9, n = Math.floor(t / P + i * 0.37), t0 = (n - i * 0.37) * P, h = hash(n * 3 + i); if (t0 > t - 0.4) { const R = L.rows[0], p = L.free[Math.floor(h * L.free.length)]; pop(c, { t: t0, x: p.x + R.r * 1.2, y: R.y + q.dy - R.r * 1.5, r: R.r * 2.6 * amount }, t); } }
  }
  let now2 = 0;

  const COL = [GOLD, '#FFD98A', WARM, '#F6C65B', GOLD2, IND3], bursts = [];
  function flake(c, x, y, s, spin, turn, col) { const f = Math.cos(spin); c.save(); c.translate(x, y); c.rotate(turn); c.scale(1, Math.abs(f) < 0.12 ? 0.12 : f); c.fillStyle = col; c.fillRect(-s / 2, -s * 0.32, s, s * 0.64); c.restore(); }
  function rain(c, t, many, free, cols, from) {
    const w = L.hw * 2, h = L.H + 16; for (let i = from || 0; i < L.flakes; i += from === undefined ? 1 : 3) { const on = seg(many, i / L.flakes * 0.8, i / L.flakes * 0.8 + 0.2); if (on <= 0) continue; const r = hash(i + 40.17), v = 34 + 30 * hash(i * 1.9), y = (t * v + r * h * 7) % h; let x = (hash(i * 7.7) - 0.5) * w; if (free && Math.abs(x) < free) x = (x < 0 ? -1 : 1) * (free + (w / 2 - free) * Math.abs(x) / free); c.globalAlpha = on * (1 - seg(y, h - 26, h)); flake(c, x + Math.sin(y * 0.03 + i) * 9, y, 6 + 4 * r, y * 0.075 + i, Math.sin(y * 0.03 + i) * 0.9, cols[i % cols.length]); } c.globalAlpha = 1;
  }
  function throwAll(c, t, top) {
    if (!bursts.length) return; c.save(); c.beginPath(); c.rect(0, V.wide ? 0 : top + 2, V.W, V.H); c.clip();
    for (const b of bursts) { const u = t - b.t; if (u < 0 || u > 4.2) continue; for (const d of [-1, 1]) for (let i = 0; i < 34; i++) { const g = hash(i + b.t + d), an = -Math.PI / 2 + d * (0.16 - 0.72 * g), sp = L.shot * (0.45 + 0.75 * hash(i * 2.1 + b.t + d)), k = 2.3, q = (1 - Math.exp(-k * u)) / k, x = L.cx0 + d * b.x + Math.cos(an) * sp * q + Math.sin(u * 3 + i) * 9 * Math.min(1, u), y = b.y + Math.sin(an) * sp * q + 74 * u * u / (u + 0.5); if (y > V.H + 10) continue; c.globalAlpha = 1 - seg(u, 3.2, 4.2); flake(c, x, y, 6 + 6 * g, u * (6 + 5 * g) + i, u * 1.4 * (g - 0.5) + i, COL[i % 6]); } } c.restore(); c.globalAlpha = 1;
  }
  const fire = t => { bursts.push({ x: L.cannon.x, y: L.cannon.y, t }); if (bursts.length > 4) bursts.shift(); };

  const printArt = () => { const q = L.print, has = Kit.has(TEAM); return art('wins-print' + has, q.W, q.Hh + 6, g => {
    const F = q.F, r = F * 0.55; g.fillStyle = DEPTH; box(g, 0, 6, q.W, q.Hh, r); g.fill(); g.fillStyle = GOLD; box(g, 0, 0, q.W, q.Hh, r); g.fill(); g.fillStyle = RED2; box(g, F * 0.17, F * 0.17, q.W - F * 0.34, q.Hh - F * 0.34, r * 0.8); g.fill(); g.fillStyle = RED; box(g, F * 0.17, F * 0.17, q.W - F * 0.34, q.Hh - F * 0.34 - 1.5, r * 0.8); g.fill(); g.fillStyle = GOLD; box(g, F * 0.8, F * 0.8, q.W - F * 1.6, q.Hh - F * 1.6, 2); g.fill(); g.fillStyle = '#3B3A44'; g.fillRect(F, F, q.w, q.h);
    if (has) g.drawImage(Kit.pics[TEAM].pic, 34, 0, 878, 779, F, F, q.w, q.h);
  }); };
  function print(c, C, f, t, turn, r) {
    if (r <= 0) return; const q = L.print, k = C.z, w = q.W, h = q.Hh, fl = Math.min(L.H + 8, (L.dock - C.y) / k), top = q.y + (1 - f) * (fl + 5 - q.y); c.save(); c.beginPath(); c.rect(0, C.y + L.pel * 0.3 * k, V.W, (fl - L.pel * 0.3) * k); c.clip();
    const last = bursts.length && !still ? t - bursts[bursts.length - 1].t : 9;
    c.translate(C.x, C.y); c.scale(k, k); c.rotate(turn + (still ? 0 : 0.0022 * Math.sin(t * 0.9) + (last < 3 ? 0.015 * Math.sin(last * 7) * Math.exp(-last * 1.7) : 0))); c.strokeStyle = GOLD2; c.lineWidth = 2.4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * w * 0.36, -60); c.lineTo(d * w * 0.36, lerp(-10, top + 2, r)); c.stroke(); } if (f <= 0) { c.restore(); return; } c.drawImage(printArt(), -w / 2, top, w, h + 6);
    const fast = last < 2 ? 3 : 1, F = q.F, n = q.bulbs, R = F * 0.24, im = haloArt(R * 2.7), core = coreArt(R);
    for (let i = 0; i < n.length; i++) {
      const [x, y] = n[i], far = (y > h - F ? Math.abs(x) : y < F ? w + h - Math.abs(x) : w / 2 + h - y) / (w + h), wave = last < 1.5 ? Math.max(0, 1 - Math.abs(last * 0.95 - far) * 6) : 0, on = still || wave > 0 || ((i - Math.floor(t * 3.2 * fast)) % 3 + 3) % 3 !== 0, a = R * 2.7 * (1 + wave * 1.3), b = R * (1 + wave * 0.9);
      c.globalAlpha = on ? 0.9 : 0.25; if (on) c.drawImage(im, x - a, top + y - a, a * 2, a * 2); c.globalAlpha = on ? 1 : 0.45; c.drawImage(core, x - b, top + y - b, b * 2, b * 2);
    }
    c.restore();
  }

  function setWon(c, d, t) {
    const { hw, floor } = L, R = Math.hypot(hw * 2, floor), n = 22, a = Math.PI / n, r = (still ? 0.06 : t * 0.018) + d * 0.42, k = Math.floor(r / a), f = r - k * a; c.fillStyle = GOLD; c.fillRect(-hw, 0, hw * 2, floor); c.fillStyle = '#F2C869';
    c.save(); c.beginPath(); c.rect(-hw, 0, hw * 2, floor); c.clip(); c.beginPath(); for (let i = -1; i <= n; i++) if (((i - k) % 2 + 2) % 2) { const q = Math.PI + i * a + f; c.moveTo(0, floor); c.lineTo(Math.cos(q) * R, floor + Math.sin(q) * R); c.lineTo(Math.cos(q + a) * R, floor + Math.sin(q + a) * R); c.closePath(); } c.fill(); c.restore(); boards(c, true);
  }
  const boxArt = () => { const q = L.box4; return art('wins-box', q.w, q.h, g => {
    const w = q.w, e = q.bow, r = q.rim, top = y => { g.moveTo(0, y + e); g.quadraticCurveTo(w / 2, y - e, w, y + e); }; g.fillStyle = IND2; g.beginPath(); top(r * 0.5); g.lineTo(w - w * 0.03, q.h); g.lineTo(w * 0.03, q.h); g.closePath(); g.fill(); g.save(); g.clip();
    g.fillStyle = IND3; for (let i = 0; i < 13; i += 2) { const x = w * i / 13; poly(g, [[x, 0], [x + w / 13, 0], [lerp(w * 0.03, w * 0.97, (i + 1) / 13), q.h], [lerp(w * 0.03, w * 0.97, i / 13), q.h]]); g.fill(); } if (q.emb) { g.fillStyle = IND2; g.beginPath(); g.arc(w / 2, r + q.emb * 1.34, q.emb * 1.14, Math.PI, 0); g.fill(); fan(g, w / 2, r + q.emb * 1.34, q.emb, [GOLD, IND2], 13); g.fillStyle = GOLD; g.fillRect(w / 2 - q.emb * 1.14, r + q.emb * 1.34, q.emb * 2.28, 2.4); } g.restore();
    g.fillStyle = GOLD2; g.beginPath(); top(r * 0.4); g.lineTo(w, r * 1.12 + e); g.quadraticCurveTo(w / 2, r * 1.12 - e, 0, r * 1.12 + e); g.closePath(); g.fill(); g.fillStyle = GOLD; g.beginPath(); top(0); g.lineTo(w, r * 0.82 + e); g.quadraticCurveTo(w / 2, r * 0.82 - e, 0, r * 0.82 + e); g.closePath(); g.fill();
  }); };
  function winner(c, d, t) {
    const up = go(seg(d, 0.02, 0.33), 0.03, 0.3), rise = go(seg(d, 0.28, 1), 0.012); if (up <= 0) return; const q = L.hero, b = L.box4, a = cut(HERO); c.save(); c.translate(0, (1 - up) * (V.H - b.y + b.bow + 6)); c.save(); c.translate(0, (1 - rise) * q.drop);
    if (rise <= 0) { } else if (a) c.drawImage(a, q.x - q.h * a.width / a.height / 2, q.y - q.h, q.h * a.width / a.height, q.h); else { const k = q.h / 920 * 204 / (Gurman.face.r * 2); Kit.me(c, q.x, q.top - 2 + 312 * k, 300 * k, 'hold', t, 'vest'); }
    c.restore(); c.drawImage(boxArt(), q.x - b.w / 2, b.y - b.bow, b.w, b.h); const R = b.rim * 0.2, im = haloArt(R * 3), core = coreArt(R), n = b.n;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = q.x + (u - 0.5) * b.w, y = b.y - b.bow + b.rim * 0.41 + b.bow * (1 - 4 * u * (1 - u)), on = still ? 1 : 0.62 + 0.38 * Math.sin(Math.abs(i - (n - 1) / 2) * 0.9 - t * 3.4); c.globalAlpha = on; c.drawImage(im, x - R * 3, y - R * 3, R * 6, R * 6); c.globalAlpha = 0.6 + 0.4 * on; c.drawImage(core, x - R, y - R, R * 2, R * 2); }
    c.globalAlpha = 1; c.restore();
  }

  const CO = 'chrysalis', coW = h => { if (!marks.names) return marks.w(CO, h); pen.font = `800 ${h / marks.even(CO, 1) * 0.98}px Bricolage, sans-serif`; return pen.measureText(marks.name(CO)).width; }, pen = document.createElement('canvas').getContext('2d');
  const lightBox = () => { const q = L.co; return art('wins-co', q.w, q.h + q.F * 0.45, g => {
    const F = q.F, r = F * 0.6, b = (col, m, k) => { g.fillStyle = col; box(g, m, m, q.w - m * 2, q.h - m * 2, r * k); g.fill(); }; g.fillStyle = DEPTH; box(g, 0, F * 0.45, q.w, q.h, r); g.fill(); b(GOLD, 0, 1); b(RED2, F * 0.17, 0.8); b(RED, F * 0.17 + 0.6, 0.8); b(GOLD, F * 0.82, 0.4);
    const lamp = g.createRadialGradient(q.w / 2, q.h / 2, 0, q.w / 2, q.h / 2, q.w * 0.6); lamp.addColorStop(0, '#FFFDF6'); lamp.addColorStop(1, '#FFF0CB'); b(lamp, F, 0.3); const w = coW(q.logo); marks.draw(g, CO, (q.w - w) / 2, (q.h - q.logo) / 2, q.logo);
  }, q.big); };
  function company(c, s, t) {
    const q = L.co, d = seg(s, H3, H4), gone = ease(leave(s)); if (!q || d <= 0.04 || gone >= 1) return; const [a0, a1, a2, a3] = q.when, C = cam(s), over = C.y + L.pel * C.z * 0.8, down = go(seg(d, a0, a1), 0.03), u = ease(seg(d, a2, a3)), k = lerp(q.big, 1, u), rope = lerp(q.rope0, q.rope, u), y = over + rope - (1 - down + gone) * (rope + q.h * k + 12), last = bursts.length && !still ? t - bursts[bursts.length - 1].t : 9;
    c.save(); c.beginPath(); c.rect(0, over, V.W, V.H); c.clip(); c.translate(lerp(C.x, q.x, u), over); c.rotate((still ? 0 : 0.004 * Math.sin(t * 0.8 + 2) + (last < 3 ? 0.02 * Math.sin(last * 7) * Math.exp(-last * 1.7) : 0)) - 0.06 * bell(seg(d, a2, a3 - 0.02)) + 0.025 * bell(seg(d, a3 - 0.04, a3 + 0.18))); c.translate(0, y - over); c.scale(k, k);
    c.strokeStyle = GOLD2; c.lineWidth = 2.2 / k; for (const e of [-1, 1]) { c.beginPath(); c.moveTo(e * q.w * 0.34, over - y - 40); c.lineTo(e * q.w * 0.34, 3); c.stroke(); } c.drawImage(lightBox(), -q.w / 2, 0, q.w, q.h + q.F * 0.45);
    const R = q.F * 0.21, im = haloArt(R * 2.7), core = coreArt(R); q.bulbs.forEach(([x, z], i) => { const on = still || ((i - Math.floor(t * (last < 2 ? 9 : 3))) % 3 + 3) % 3 !== 0; if (on) { c.globalAlpha = 0.85; c.drawImage(im, x - R * 2.7, z - R * 2.7, R * 5.4, R * 5.4); } c.globalAlpha = on ? 1 : 0.45; c.drawImage(core, x - R, z - R, R * 2, R * 2); }); c.restore(); c.globalAlpha = 1;
  }

  function loge(c, f, t, cheer) {
    if (!L.box || f <= 0) return; const q = L.box, x = -(1 - out(f)) * (q.w + 60), y = q.y; c.save(); c.translate(x, 0);
    c.fillStyle = '#131035'; box(c, -20, y - q.h * 1.25, q.w * 0.94 + 20, q.h * 2, 10); c.fill(); c.fillStyle = GOLD2; c.fillRect(0, y - q.h * 1.25, q.w * 0.94, 2);
    c.save(); c.beginPath(); c.rect(-20, 0, q.w + 40, y + 4); c.clip();
    [[0.2, 0, 1], [0.47, 8, 0.94], [0.74, 11, 1.04]].forEach(([u, i, k], j) => { const up = still || !cheer ? 0 : Math.abs(Math.sin(t * 4 + j)) * 5; Kit.person(c, i, q.w * u, y + q.h * 1.15 * k - up, q.h * 2.1 * k, { mode: 'winsteam', pose: cheer ? 'cheer' : 'stand' }); }); c.restore();
    c.fillStyle = IND3; c.beginPath(); c.moveTo(-10, y); c.lineTo(q.w, y); c.lineTo(q.w, y + q.h * 0.62); c.quadraticCurveTo(q.w * 0.9, y + q.h, q.w * 0.6, y + q.h); c.lineTo(-10, y + q.h); c.closePath(); c.fill();
    c.save(); c.clip(); fan(c, q.w * 0.5, y + q.h, q.h * 0.72, ['#2B2769', '#423C90'], 13); c.restore(); c.fillStyle = GOLD; c.fillRect(-10, y - 5, q.w + 18, 7); c.fillStyle = GOLD2; c.fillRect(-10, y + 9, q.w + 10, 2); c.restore();
  }
  function perch(c, s, t, clap) {
    const w = seg(s, H1, H2), b = seg(s, H2, H3), u = seg(w, 0.62, 0.9) * (1 - leave(s)); if (u <= 0) return; const q = L.seat, h0 = lerp(lerp(q[0], q[1], b), q[2], seg(s, H3, H4)), k = h0 / 300, C = cam(s), T = still ? 0.4 : t, a = Math.sin(T * 3.1), e = Math.sin(T * 3.1 + 2.2), h = still ? 0.3 : Math.sin(T * 13);
    const base = { nx: 36 + a * 8, ny: -46 - Math.max(0, a) * 9, fx: 24 + e * 8, fy: -44 - Math.max(0, e) * 9, lean: 0.03 * Math.sin(T * 1.3) }, sit = Hero.mix(Hero.pose({ ...base, aN: 0.5, eN: 0.35, aF: -0.55, eF: -0.1, head: 0.1 + 0.06 * Math.sin(T * 0.6), smile: 0.8, eye: !still && T * 0.31 % 1 < 0.035 ? 0 : 1 }), Hero.pose({ ...base, aN: 0.8 + h * 0.15, eN: 1.62, aF: 0.8 - h * 0.15, eF: 1.52, head: 0.02, smile: 1, y: -Math.abs(Math.sin(T * 6.5)) * 5 }), clap);
    const P = u < 1 ? Hero.mix(Hero.pose({ nx: 40, ny: -50, fx: -30, fy: -42, aN: 2.6, eN: 0.3, aF: 2.2, eF: 0.25, lean: 0.14, smile: 1 }), sit, smooth(seg(u, 0.62, 1))) : sit, land = still || s > H2 ? 0 : bell(seg(w, 0.88, 1)), hop = still ? 0 : bell(seg(b, 0.82, 0.97)) * 0.1;
    c.save(); c.translate(V.W + h0 * lerp(0.42, -0.364, u), C.y - 15 * C.z - 1 - bell(u) * h0 * 0.4 - hop * h0); c.rotate(-0.35 * (1 - u)); c.scale(-k * (1 + land * 0.08), k * (1 - land * 0.12)); c.translate(0, 104); Hero.draw(c, P, Stage.HOTPAL); c.restore();
  }
  function customer(c, s, t, clap) {
    if (L.seat) { perch(c, s, t, clap); return; } const R = rowAt(s); if (R.a <= 0) return; const q = L.fan1, k = q.h / 300, w = still ? 0.3 : Math.sin(t * 13), up = still ? 0 : Math.abs(Math.sin(t * 6.5)) * 7; const P = Hero.mix(Hero.pose({ aN: 0.12 + 0.03 * Math.sin(t * 2), head: -0.12, smile: 0.5, eye: !still && t * 0.31 % 1 < 0.04 ? 0 : 1 }), Hero.pose({ y: -up, aN: 0.86 + w * 0.15, eN: 1.6, aF: 0.86 - w * 0.15, eF: 1.5, head: -0.16, smile: 1, hip: 2 }), clap);
    const y = q.y + (V.short ? R.up : R.dy); if (y - q.h > V.H) return; c.save(); c.translate(q.x, y); c.scale(k * q.dir, k); Hero.draw(c, P, Stage.HOTPAL); c.restore();
  }

  const LITC = ['#CC4453', '#A83047', '#EC8478', LIGHT];
  function spot(c, C, r, a, t, k = 0, kb = 0, X = C.x) {
    if (a <= 0) return; const x = X + (still ? 0 : Math.sin(t * 0.7) * r * 0.05), y = C.y + L.H * L.spotAt * C.z, hw = L.hw * C.z; if (x + r < C.x - hw || x - r > C.x + hw) return; c.save(); c.beginPath(); c.rect(C.x - hw, C.y, hw * 2, L.H * C.z); c.clip(); c.save(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.translate(C.x, C.y); c.scale(C.z, C.z); curtain(c, k, kb, t, L.open1, LITC); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = 'rgba(255,226,170,.13)'; c.beginPath(); c.arc(x, y, r * 0.84, 0, TAU); c.fill(); c.restore(); c.restore(); c.globalAlpha = 1;
  }
  function beam(c, x0, y0, x, y, r, a) {
    if (a <= 0.004) return; const d = Math.hypot(x - x0, y - y0), g = Math.atan2(y - y0, x - x0), h = Math.asin(Math.min(0.9, r / d)), e = d, f = c.createLinearGradient(x0, y0, x, y); f.addColorStop(0, `rgba(255,236,190,${a})`); f.addColorStop(0.55, `rgba(255,236,190,${a * 0.45})`); f.addColorStop(1, 'rgba(255,236,190,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(g - h) * e, y0 + Math.sin(g - h) * e); c.lineTo(x0 + Math.cos(g + h) * e, y0 + Math.sin(g + h) * e); c.closePath(); c.fillStyle = f; c.fill(); c.restore();
  }
  const upAt = w => go(seg(w, L.up0, 0.62 + (L.up0 - 0.17) * 0.4), 0.03);
  function whenUp(C) {
    const m = L.him, k = m.k / C.z, half = L.hw, keep = half - L.open1, x = Math.abs(m.x - C.x) / C.z - 6.5 * k, R = 26.5 * k;
    const clear = () => { for (let w = L.up0; w < 0.8; w += 0.01) { const y = (m.top + (1 - upAt(w)) * m.drop - C.y) / C.z + R, [a, b] = gap(H1 + w), T = lerp(half + 2, keep, a), M = lerp(half + 2, keep * 0.86, lerp(a, b, 0.45)), B = lerp(half + 3, keep * 1.12, b);
      for (let n = -2; n < 8; n++) { const e = n * 0.2, v = (y - R * Math.sin(e)) / L.H; if (v > 0 && v < 1 && x + R * Math.cos(e) + 3 > half - (T * (1 - v) * (1 - v) + 2 * M * v * (1 - v) + B * v * v)) return false; } } return true; };
    L.up0 = 0.17; while (L.up0 < 0.36 && !clear()) L.up0 += 0.01;
  }
  function gap(s) {
    const w = past(seg(s, H1, H2), 0.66), b = seg(s, H2, H3), d = past(seg(s, H3, H4), 0.86); return s <= H2 ? [back(seg(w, 0, 0.56), 0.4), back(seg(w, 0.04, 0.66), 0.7)] : s <= H3 ? [1 - go(seg(b, 0.09, 0.78), 0), 1 - go(seg(b, 0.11, 0.87), 0)] : [back(seg(d, 0, 0.72), 0.4), back(seg(d, 0.05, 0.86), 0.7)];
  }
  function stage(c, s, t, C) {
    const w = seg(s, H1, H2), b = seg(s, H2, H3), d = seg(s, H3, H4), hit = still ? 0 : flashes.reduce((a, f) => Math.max(a, 1 - (t - f.t) / 0.16), 0), [k, kb] = gap(s); c.save(); c.translate(C.x, C.y); c.scale(C.z, C.z); wall(c, C.z);
    c.save(); c.beginPath(); c.rect(-L.hw, 0, L.hw * 2, L.H + 9); c.clip();
    if (k > 0.001 || kb > 0.001) {
      if (s < H3) { const up = s <= H2 ? upAt(w) : 1 - Math.pow(seg(past(b, 0.31), 0, 0.29), 1.25);  setThird(c, 1); screen(c, up, t, hit); speaker(c, up, s, t); }
      else { setWon(c, d, t); rain(c, t, seg(d, 0.1, 0.7), 0, [WARM, IND3, WARM, '#B9771F', '#FFE9B8']); }
    }
    curtain(c, k, kb, t, s <= H3 ? L.open1 : L.open2); if (b > 0.3 && d < 0.9) rain(c, t, seg(b, 0.3, 0.9) * (1 - seg(d, 0.4, 0.9)), 0, COL.slice(0, 5)); c.restore();
    apron(c); pelmet(c); c.restore();
  }
  function hang3(c, s, t) {
    const w = seg(s, H1, H2), b = seg(s, H2, H3), d = seg(s, H3, H4), G = L.sign, lit = u => seg(u, 0.44, 0.92);
    if (d > 0) { if (d < 0.5) hang(c, G.won, 1 - go(seg(d, 0.1, 0.5), 0), 1, t, still ? 0 : 0.03 * bell(seg(d, 0.02, 0.46))); } else if (b > 0) twist(c, G.third, G.won, b, lit(b), t); else twist(c, G.k21, G.third, w, lit(w), t);
  }
  function show(c, s, t) {
    const C = cam(s), w = seg(s, H1, H2), b = seg(s, H2, H3), d = seg(s, H3, H4), near = still ? 0 : seg(s, H4, LEN); c.fillStyle = NIGHT; c.fillRect(0, 0, V.W, V.H); c.save(); if (near > 0) { const z = lerp(1, L.end.z, near); c.translate(L.hero.x, L.hero.top + L.end.dy * near); c.scale(z, z); c.translate(-L.hero.x, -L.hero.top); } stage(c, s, t, C);
    if (w < 0.4) { const r = L.spotR * C.z / L.cam[0].z, a = 1 - seg(w, 0.02, 0.3); spot(c, C, r, a, t, ...gap(s)); people(c, s, t); beam(c, L.booth, V.H * 1.06, C.x, C.y + L.H * L.spotAt * C.z, r, 0.15 * a); } else if (w < 1) people(c, s, t);
    if (!still && b > 0.5) throwAll(c, t, C.y); if (b > 0.26 && d < 0.6) print(c, C, d > 0 ? 1 - go(seg(past(d, 0.86), 0, 0.44), 0) : go(seg(b, 0.32, 1), 0.012), t, still || d > 0 ? 0 : 0.012 * Math.sin(seg(b, 0.6, 1) * 8) * (1 - seg(b, 0.6, 1)), d > 0 ? 1 - ease(seg(d, 0.4, 0.55)) : out(seg(b, 0.26, 0.38)));
    if (d > 0) { winner(c, past(d, 0.86), t); if (d > 0.4 && L.hero.free * 2 < L.hw * 2 * C.z - 40) { c.save(); c.beginPath(); c.rect(0, C.y, V.W, V.H); c.clip(); c.translate(C.x, C.y); c.scale(C.z, C.z); rain(c, t, seg(d, 0.5, 1), L.hero.free / C.z, [WARM, GOLD, IND3, WARM, GOLD2], 1); c.restore(); } company(c, s, t); }
    loge(c, seg(w, 0.3, 1), t, b > 0.6); threeLights(c, s, t); if (s > H1) { front(c, s, t, seg(d, 0.2, 0.8), b > 0.6); customer(c, s, t, still ? 1 : Math.max(seg(b, 0.5, 0.62), s > 1 ? smooth(clamp(Math.min((t - poseT) / 0.16, (2.4 - t + poseT) / 0.25), 0, 1)) : 0)); } now2 = s; flashAll(c, t, s > 1 && s < 1.6 || d > 0.9 ? 1 : 0); flown(c, s, t, 1); hang3(c, s, t); c.restore();
  }

  const pieces = () => [times].concat([1, 2, 3, 4, 5].flatMap(n => [() => dark(n), () => lit(n)]), [1, 2, 3, 4, 5, 6, 7, 8].map(n => () => bodies(n)), [1, 2, 3, 4, 5].map(n => () => lights(n)));

  function way(c, q, t, A) {
    if (L.todo.length) L.todo.shift()(); const { W, H, VH, dpr, wide } = V, T = times(), R = ray(q), C = L.cam[0], sy = C.y + L.H * L.spotAt * C.z, rests = calm(q); if (rests > 0) { R.a += rests * 0.009 * Math.sin(t * 0.8); R.h *= 1 + rests * 0.035 * Math.sin(t * 0.8 + 1.9); } c.fillStyle = NIGHT; c.fillRect(0, 0, W, H);
    if (A && q < T.gone) {
      const sink = Math.round(sinkAt(q) * dpr) / dpr, n = seg(q, 0, 0.27), D = seg(q, 0.012, 0.065), low = lerp(-68, -88, seg(q, 0.15, 0.2)) * RAD; c.fillStyle = DUSK; c.fillRect(0, 0, W, sink + 2); c.save(); c.translate(0, sink); A(c); c.restore(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
      const out1 = smooth(wide ? seg(q, 0.06, 0.112) : V.short ? seg(q, 0.03, 0.08) : seg(q, 0.075, 0.13)); if (out1 > 0) { const x = W * 0.8, y = sink + (V.short ? 50 : VH * 0.2), r = V.short ? 16 : Math.min(30, W * 0.066), f = c.createRadialGradient(x, y, r * 1.2, x, y, r * 2.4); f.addColorStop(0, '#153A2F'); f.addColorStop(1, 'rgba(21,58,47,0)'); c.globalAlpha = out1; c.fillStyle = f; c.beginPath(); c.arc(x, y, r * 2.4, 0, TAU); c.fill(); c.globalAlpha = 1; }
      const y0 = H * (2 * n - 1), g = c.createLinearGradient(0, y0, 0, y0 + H); g.addColorStop(0, NIGHT); g.addColorStop(1, 'rgba(16,14,42,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!wide || V.short) { const y1 = V.bot - 4, y2 = y1 - VH * 0.13, k = seg(q, 0.08, 0.17), f = c.createLinearGradient(0, y2, 0, y1); f.addColorStop(0, 'rgba(16,14,42,0)'); f.addColorStop(1, `rgba(16,14,42,${k})`); c.fillStyle = f; c.fillRect(0, y2, W, H); }  c.fillStyle = NIGHT; const soft = 9, to = R.a - R.h, from = Math.min(to, low + 26 * RAD); for (let i = 0; i < soft; i++) { c.save(); sector(c, R, lerp(low, from, i / soft), lerp(low, from, (i + 1) / soft)); c.globalAlpha = D * (i + 0.5) / soft; c.fillRect(0, 0, W, H); c.restore(); } if (to > from) { c.save(); sector(c, R, from, to); c.globalAlpha = D; c.fillRect(0, 0, W, H); c.restore(); }
    }
    if (q > 0.5) {
      const dim = 1 - 0.62 * smooth(seg(q, 0.5, 0.635)) - 0.38 * smooth(seg(q, 0.68, 0.86)); stage(c, 0, t, C); if (dim > 0) { c.globalAlpha = dim; c.fillStyle = NIGHT; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } spot(c, C, L.spotR, seg(q, 0.59, 0.625), t, 0, 0, R.x + (R.y - sy) * Math.cos(R.a) / Math.sin(R.a));
    }
    let man = null; if (q < 0.82) { town(c, q, t, R); if (q <= JUMP[0]) man = roofer(c, q, t, R); } gather(c, q, t); if (q > 0.84) threeLights(c, 0, t, q);
    beam(c, R.x, R.y, R.x + Math.cos(R.a) * R.len, R.y - Math.sin(R.a) * R.len, Math.sin(R.h) * R.len, lerp(0.5, 0.15, seg(q, 0.5, 0.9)) * seg(q, 0.01, 0.075));
    const lamp = seg(q, 0, 0.05) * (1 - seg(q, 0.3, 0.42)); if (lamp > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, R.x, R.y, 46, 0.7 * lamp); c.restore(); c.globalAlpha = lamp; c.fillStyle = WARM; c.beginPath(); c.arc(R.x, R.y, 7, 0, TAU); c.fill(); c.globalAlpha = 1; }
    if (man) { const k = tells(q, t); if (k > 0.01) Kit.bubble(c, man.x, man.y - L.rider * 1.16, 'This way.', { bg: '#F4F0E6', ink: '#15130F', pop: k }); }
    if (q > 0.76) flown(c, 0, t, go(seg(q, 0.76, 0.99), 0.03), still ? 0 : 0.03 * Math.sin(seg(q, 0.82, 1) * 8) * (1 - seg(q, 0.82, 1)));
    if (q > 0.75) hang(c, L.sign.k21, go(seg(q, 0.75, 0.985), 0.03), led ? seg(q, 0.84, 0.957) : seg(q, 0.86, 0.998), t, still ? 0 : 0.025 * Math.sin(seg(q, 0.8, 1) * 9) * (1 - seg(q, 0.8, 1)));
  }

  function size(v) {
    V = v; still = v.still; led = !document.documentElement.classList.contains('swipe'); W1.beats[3].rest[1] = led ? H4 + 0.04 : LEN; const { W, H, VH, pad, wide, short } = v, B = id => W1.beats.find(b => b.id === id); L = { sign: {}, todo: pieces() };
    const top0 = short ? 10 : wide ? VH * 0.09 : Math.max(12, VH * 0.02), room = wide ? Math.min(W * 0.37, 540) : W - pad * 2, cap0 = short ? [76, 74, 74] : wide ? [VH * 0.2, VH * 0.2, VH * 0.2] : [VH * 0.158, VH * 0.124, VH * (VH < 620 ? 0.124 : 0.158)], low = {};
    [['k21', '2,100', S => [[34, 14], [S.w - 35, 14]]], ['third', '3rd', S => [[32, 14], [S.w - 13, 14]]], ['won', 'Winner', S => [[12, 14], [S.w - 34, 46]]]].forEach(([id, str, rope], i) => { const S = sign(str), cap = Math.min(cap0[i], room / S.w * 100); L.sign[id] = { str, cap, x: wide ? pad : (W - S.w * cap / 100) / 2, y: top0 + 4, rope: rope(S) }; B(id).top = top0 + 4 + cap * (i ? 1.12 : 1.2) + (short ? 7 : wide ? 12 : 9); });
    const g3 = L.sign.third, u3 = sign('3rd').w / 100, third = () => { const B3 = B('third'), foot = B3.top + (wide && !short ? 5 : 2), h1 = Math.min(g3.cap * 1.08, (foot - 7) / 1.25), w3 = u3 * g3.cap; if (marked && !wide) g3.x = (W - w3 - h1 * (EW + 0.25)) / 2;  L.em = { h1, x1: g3.x + w3 + h1 * (EW / 2 + 0.25), y1: foot - h1 * 1.25 }; }; third();
    B('wonme').top = top0 + (wide ? 4 : 1);  for (const b of W1.beats) low[b.id] = b.top + b.h; const bot = v.bot; L.cx0 = W / 2;
    if (wide) {
      const x = W * (short ? 0.735 : 0.737); L.cx0 = x; L.hw = W * (short ? 0.245 : 0.236); L.H = VH * (short ? 0.79 : 0.7); L.pel = short ? 8 : clamp(L.H * 0.032, 12, 24);
      const fit = (y, q) => ({ x, y, z: (VH * q - y) / L.H }); L.f0 = VH * (short ? 0.62 : 0.6); const t0 = VH * (short ? 0.08 : 0.12), z = (L.f0 - t0) / L.H; L.cam = [{ x, y: t0, z }, fit(VH * (short ? 0.03 : 0.055), short ? 1 : 0.95), { x, y: VH * (short ? 0.05 : 0.09), z: 1 }, fit(VH * (short ? 0.02 : 0.05), short ? 1 : 0.96)]; L.open1 = L.open2 = L.hw * 0.87;
      if (marked) { const c = L.cam[1], cap = (c.x - (L.hw + 17) * c.z - pad) / (u3 + 1.08 * (EW + 0.5)); if (cap < g3.cap) { B('third').top += (cap - g3.cap) * 1.12; g3.cap = cap; third(); } }
    } else {
      const x = W / 2, y3 = low.won + 21, hem = bot - 5, under = (y, q, z0) => { let z = z0; for (let i = 0; i < 5; i++) z = Math.max(z0, (VH * q - y - 5 - 16 * z) / L.H); return { x, y: y + 5 + 16 * z, z }; }; L.hw = W / 2 + 18; L.H = Math.min(hem - y3, L.hw * 1.66); L.pel = clamp(L.H * 0.036, 9, 22);
      L.f0 = VH * 0.592; const t0 = low.k21 + 24, z = Math.min((L.f0 - t0) / L.H, W * 0.74 / (L.hw * 2)); L.cam = [{ x, y: L.f0 - L.H * z, z }, under(low.third, 0.95, 1.1), { x, y: y3, z: 1 }, under(low.wonme + 1, 0.93, 1.14)]; L.open1 = (W / 2 - 13) / L.cam[1].z; L.open2 = (W / 2 - 13) / L.cam[3].z;
    }
    L.floor = L.H * 0.91; L.dock = bot + (short ? 14 : wide ? 6 : 12); const [c1, c2, c3, c4] = L.cam; L.c0 = c1.x;
    L.spotAt = 0.52; L.spotR = L.H * c1.z * (wide ? 0.36 : 0.4); L.em.h0 = L.spotR * 1.5; L.em.x0 = c1.x; L.em.y0 = c1.y + L.H * L.spotAt * c1.z - L.em.h0 * 0.52; L.booth = L.c0 + W * 0.06; L.far = L.f0 + (wide ? 16 : 13); L.base = L.far + 3; L.near = H - (short ? 4 : 12); L.ratio = wide ? 4.5 : 7; L.curve = wide ? VH * 0.08 : VH * 0.05; L.hy = L.f0 - (wide ? VH * 0.1 : VH * 0.09); L.cols = short ? 14 : wide ? Math.round(W / 96) : Math.max(7, Math.round(W / 50)); L.tall = wide ? L.f0 * 0.86 : L.f0 * 0.74; L.plots = short ? 12 : wide ? Math.round(W / 96) : Math.round(clamp(W / 56, 6, 11)); L.rider = short ? 34 : wide ? VH * 0.082 : VH * 0.078;
    const y0 = c2.y + L.pel * c2.z * 1.05 + (short ? 3 : wide ? VH * 0.03 : 5), rim1 = bot - (short ? 10 : wide ? 17 : 6), room1 = rim1 - y0, kMax = wide ? (short ? 1.6 : Math.min(VH * 0.0026, W * 0.0018)) : W / 390 * 1.3; let lw = wide ? L.open1 * c2.z * 2 - (short ? 8 : 40) : W - 10; let lh = Math.min(lw / (wide ? 1.5 : 1.24), room1 * (short ? 0.75 : wide ? 0.68 : 0.76)); const kAt = () => Math.min(kMax, (room1 - lh * 0.72) / (312 - RIM)); if (!wide) for (let i = 0; i < 5; i++) lh = Math.min(lh, (lw - 21 - 81 * kAt()) / 0.8954);  lw = Math.min(lw, lh * 2.1);
    const k = kAt(), ht = wide ? rim1 - (312 - RIM) * k : Math.min(rim1 - (312 - RIM) * k, y0 + lh * 0.76);  L.side = wide ? 1 : -1;
    L.him = { x: wide ? Math.min(W - 8, c2.x + lw / 2 + 12 * k) - 54 * k : 10 + 54 * k, k, top: ht, feet: ht + 312 * k, drop: H - ht + 24 }; whenUp(c2); L.ledPx = { w: lw, h: lh }; L.led = { y: (y0 - c2.y) / c2.z, w: lw / c2.z, h: lh / c2.z };
    { const C = cam(H2 + 0.05), rx = 63 * k / c2.z, ry = rx * 0.085, y = (bot + (short ? -3 : wide ? 6 : 12) - C.y) / C.z - ry; L.lift = { x: (L.him.x - c2.x) / c2.z, y, rx, ry, far: c2.y + (y + ry) * c2.z - ht + 4, floor: Math.min(L.floor, y - ry - 3) }; }
    const x1 = c2.x - lw / 2, edge = L.him.x - L.side * (27 * k + (short ? 5 : wide ? 16 : 8)) - x1, rand = short ? 6 : wide ? 16 : 14; L.zone = wide ? [rand, lh * 0.04, edge, lh * 0.96] : [edge, lh * 0.04, lw - rand, lh * 0.96];
    const F = short ? 8 : wide ? 17 : 12, py = L.pel * 1.3 + (short ? 4 : 6), maxH = L.H - py - (short ? 2 : wide ? 24 : 3) - F * 2, maxW = Math.min(W - 16, L.hw * 2 - (wide ? 70 : 20)) - F * 2, ph = Math.min(maxH, maxW * 779 / 878), pw3 = ph * 878 / 779, PW = pw3 + F * 2, PH = ph + F * 2, bulbs = [], gapB = F * 1.12, nx = Math.round((PW - F) / gapB), ny = Math.round((PH - F) / gapB); for (let i = 0; i < nx; i++) bulbs.push([-PW / 2 + F * 0.5 + (PW - F) * i / nx, F * 0.5]); for (let i = 0; i < ny; i++) bulbs.push([PW / 2 - F * 0.5, F * 0.5 + (PH - F) * i / ny]); for (let i = 0; i < nx; i++) bulbs.push([PW / 2 - F * 0.5 - (PW - F) * i / nx, PH - F * 0.5]); for (let i = 0; i < ny; i++) bulbs.push([-PW / 2 + F * 0.5, PH - F * 0.5 - (PH - F) * i / ny]);
    L.print = { y: py + Math.max(0, maxH - ph) * 0.45, F, w: pw3, h: ph, W: PW, Hh: PH, bulbs };
    const rim = bot - (short ? 5 : wide ? 26 : 15), hk = Math.min((rim - (wide ? VH * (short ? 0.03 : 0.1) : low.wonme + 16)) / 774, (wide ? L.hw * c4.z * 1.5 : W * 1.04) / 624), top4 = rim - 774 * hk, head = wide ? top4 : Math.max(top4, W * 0.39 + 14); L.end = { dy: head - top4, z: wide ? 1.09 : clamp((H - 70 - head) / (rim - 1 - top4), 0.8, 1.065) }; const bw = wide ? 624 * hk + (short ? 30 : 70) : (W + 24) / Math.min(1, L.end.z); L.hero = { x: c4.x, top: rim - 774 * hk, y: rim + 142 * hk, h: 920 * hk, drop: 774 * hk + 14, free: 312 * hk + 8 }; L.box4 = { w: bw, h: H - rim + 60, y: rim, rim: short ? 9 : wide ? 18 : 13, bow: short ? 3 : wide ? 7 : 4, emb: 0, n: Math.round(bw / (short ? 18 : wide ? 34 : 25)) };
    if (marks) { const wp = 624 * hk, right = c4.x - wp * 0.165 - (short ? 8 : wide ? 24 : 7), left = wide ? c4.x - L.open2 * c4.z + (short ? 6 : 14) : 5, F = short ? 6 : wide ? clamp(VH * 0.018, 10, 18) : clamp(W * 0.0155, 5, 12), y = c4.y + L.pel * c4.z * 1.35 + (short ? 5 : wide ? VH * 0.022 : 9), OUT = [[100, 375], [120, 360], [140, 345], [160, 335], [180, 332], [212, 300]];  let w = Math.min(right - left, wide ? VH * 0.36 : 300) + 2, logo = 30, h = 0, x = 0, room = 0;
      do { w -= 2; for (let i = 0; i < 3; i++) logo = Math.min((w - F * 2) / (coW(logo) / logo + 0.51), w * 0.62); h = Math.max(logo * 1.51, w * 0.5) + F * 2; x = left + w / 2 + (right - left - w) * 0.4; const e = (x + w / 2 - c4.x) / hk + 312; let i = 0; while (i < OUT.length - 2 && e > OUT[i + 1][0]) i++; room = rim - 778 * hk + lerp(OUT[i][1], OUT[i + 1][1], clamp((e - OUT[i][0]) / (OUT[i + 1][0] - OUT[i][0]), 0, 1)) * hk - (short ? 6 : wide ? 14 : 10) - y - F * 0.45; } while (h > room && w > 70);
      const bulbs = [], gap = F * 1.25, nx = Math.max(3, Math.round((w - F) / gap)), ny = Math.max(3, Math.round((h - F) / gap));
      for (let i = 0; i < nx; i++) bulbs.push([-w / 2 + F / 2 + (w - F) * i / nx, F / 2]); for (let i = 0; i < ny; i++) bulbs.push([w / 2 - F / 2, F / 2 + (h - F) * i / ny]); for (let i = 0; i < nx; i++) bulbs.push([w / 2 - F / 2 - (w - F) * i / nx, h - F / 2]); for (let i = 0; i < ny; i++) bulbs.push([-w / 2 + F / 2, h - F / 2 - (h - F) * i / ny]);
      const rope = y - c4.y - L.pel * c4.z * 0.8; L.co = { x, w, h, F, logo, bulbs, rope, rope0: wide ? rope : rope + 4, big: wide ? 1.3 : 1.8, when: wide ? [0.07, 0.42, 0.42, 0.7] : [0.05, 0.36, 0.35, 0.62] }; }
    const r = short ? 13 : wide ? 27 : 17, yr = c3.y + L.H + r * (short ? 1.3 : 1.7), mk = (r, y, off, k0) => { const list = [], d = r * 3.7; for (let x = off, i = 0; x < W + r * 2; x += d, i++) list.push({ x: x + (hash(i * 3.1 + k0) - 0.5) * r, k: Math.floor(hash(i * 1.37 + k0) * 6) }); return { r, y, list }; }; L.rows = [mk(r * 0.84, yr, r, 3), mk(r * 1.12, yr + r * 2.1, -r * 0.4, 9)]; L.row2 = wide ? (short ? 10 : 34) : bot + 6 - yr;  L.row3 = !wide && bot - (c3.y + L.H + 9) < r * 1.9 ? r * 8 : 0; L.row4 = wide ? (short ? 30 : 26) : H - yr + r * 4;
    const by = W - V.pad - 332; let fx = wide ? c2.x - L.hw * c2.z * (short ? 0.66 : 0.74) : W * 0.165;  if (short && fx > by && by > W * 0.455) fx = by;  L.fan1 = { x: fx, h: short ? 92 : wide ? 200 : Math.max(150, H - yr + r * 3.6), dir: 1 }; L.fan1.y = yr - r * (short ? 3.2 : wide ? 1.7 : 2.7) + L.fan1.h; const sz = clamp(W / 390, 0.84, 1.7); L.seat = wide ? null : [c2, c3, c4].map((q, i) => { const g = [L.sign.third, L.sign.won][i], y = q.y - 15 * q.z; return Math.min(110 * sz, (y - (!i && marked ? L.em.y1 + L.em.h1 + 5 : g && g.x * 2 < 90 * sz ? g.y + g.cap * 1.12 + 6 : 7)) / 0.63); });  const room3 = (wide && !short ? 104 : 52) * k + r * 1.4;  L.rows.forEach(R => R.list.forEach(p => { if (wide && Math.abs(p.x - fx) < R.r * 2) p.gap = p.stay = true; else if (Math.abs(p.x - L.him.x) < room3 || (wide && Math.abs(p.x - c2.x) < room3)) p.gap = true; }));  L.free = L.rows[0].list.filter(p => !p.gap && p.x > 0 && p.x < W); if (!L.free.length) L.free = L.rows[0].list;
   
    L.rise = H - (yr + L.row2 - r * 2.8); L.lampS = r * 1.45; L.three = (wide ? [[W * 0.365, 0.3], [W * 0.4, 0.62], [W * 0.436, 0.42]] : [[W * 0.885, 0.34], [W * 0.932, 0.62], [W * 0.976, 0.4]]).map(([x, sy], i) => ({ x, sy, y: yr + L.row2 - r * ((wide ? 1.9 : 1.05) + (i % 2) * 0.55) }));
    L.box = wide && !short ? { w: Math.min(W * 0.33, 520), y: Math.max(VH * 0.655, Math.max(low.third, low.won) + VH * 0.169 + 16), h: VH * 0.135 } : null;
    L.flakes = wide ? (short ? 60 : 110) : 70; L.shot = VH * (wide ? 1.5 : 1.75); L.cannon = { x: wide ? L.hw * 0.94 : W * 0.44, y: bot - 10 };
    Worlds.marks = Worlds.marks || {}; delete Worlds.marks.team; const Z = still ? 1 : L.end.z, to = y => L.hero.top + (still ? 0 : L.end.dy) + (y - L.hero.top) * Z; Worlds.marks.hero = { x: L.hero.x, y: to(L.hero.y), h: L.hero.h * Z }; Worlds.marks.ledge = to(rim - 1);
    seat(); flashes.length = bursts.length = 0; Kit.tone('winsteam', i => ({ skin: '#8D5B45', skin2: '#74452F', eye: NIGHT, hair: NIGHT, top: [IND2, '#4A44A0', RED, IND3, '#5A54B4'][(i >> 1) % 5], top2: IND, arm: [IND3, '#5750B0', '#B5354A', '#4640A0', '#6963C4'][(i >> 1) % 5], bottom: IND, bottom2: NIGHT, shoe: NIGHT, item: '#1B1848', shade: 'rgba(10,8,40,.22)' }));
  }

  const look = (x, y, t) => { eyeX = clamp((x - L.him.x) / (V.W * 0.35), -1, 1); eyeY = clamp((y - L.him.top - 40 * L.him.k) / (V.VH * 0.3), -1, 1); eyeT = t; };
  const shoot = (x, y, t, r) => { flashes.push({ x, y, t, r: r || (V.wide ? 130 : 92) }); if (flashes.length > 5) flashes.shift(); };
  const FACES = { [STAGE]: [[0.518, 0.442, 0.058]], [HERO]: [[0.51, 0.164, 0.233], [0.5, 0.71, 0.22]], [TEAM]: [[0.167, 0.129, 0.05], [0.325, 0.126, 0.052], [0.489, 0.151, 0.05], [0.682, 0.117, 0.05], [0.866, 0.121, 0.05], [0.5, 0.37, 0.09]],
    [CHEQUE]: [[0.333, 0.411, 0.038], [0.439, 0.46, 0.038], [0.561, 0.452, 0.038], [0.661, 0.413, 0.046]], [CARPET]: [[0.299, 0.217, 0.045], [0.408, 0.263, 0.038], [0.519, 0.272, 0.038], [0.632, 0.23, 0.042]] };
  function beside(x, y, R, s) {
    const F = [], m = R * 0.42, add = (n, x0, y0, w, h, band) => (FACES[n] || []).forEach(q => F.push({ x: x0 + q[0] * w, y: y0 + q[1] * h, r: q[2] * w + m, band })), C = L.cam[s > 2.5 ? 3 : s > 1.5 ? 2 : 1];
    if (s > 2.5) { const q = L.hero, w = q.h * 624 / 920; add(HERO, q.x - w / 2, q.y - q.h, w, q.h); }
    else if (s > 1.5) { const q = L.print; add(TEAM, C.x + (q.F - q.W / 2) * C.z, C.y + (q.y + q.F) * C.z, q.w * C.z, q.h * C.z); }
    else { const q = L.ledPx, x0 = C.x - q.w / 2, y0 = C.y + L.led.y * C.z;
      for (const n of REEL) if (Kit.has(n)) { const p = fit(n); add(n, x0 + p.x, y0 + p.y, p.w, p.h, q.w / 2 + m); }
      F.push({ x: L.him.x, y: L.him.top + 35.5 * L.him.k, r: 38 * L.him.k + m }); }
    const ok = (a, b) => a > 10 && a < V.W - 10 && b > C.y + m && b < V.bot - 6 && F.every(f => f.band ? Math.abs(a - C.x) > f.band || Math.abs(b - f.y) >= f.r : Math.hypot(a - f.x, b - f.y) >= f.r);
    for (let d = 0; d < 460; d += 10) for (let i = 0; i < (d ? 16 : 1); i++) { const a = x + Math.cos(i * Math.PI / 8) * d, b = y + Math.sin(i * Math.PI / 8) * d; if (ok(a, b)) return [a, b]; }
    return [V.W * 0.06, V.bot - 20];
  }
  function strike(t) {
    if (!still && turnN && t - turnT < 0.55) return;
    poseWas = t - poseT < 2.8 ? poseN : 0; poseT = t; const r = reel(), n = r.length; if (n < 2) { poseN = 1 + (poseN % (POSES.length - 1)); return; }
    turnN++; turnT = t; poseN = r[turnN % n] === STAGE ? 1 : [4, 2, 3][turnN % 5 % 3];
  }
  const flash = (x, y, t) => { const [a, b] = beside(x, y, V.wide ? 130 : 92, now2); shoot(a, b, t); };
  const snap = (x, y, t) => { flash(x, y, t); strike(t); look(x, y, t); };
  const party = (x, y, t) => { fire(t); flash(x, y, t); };
  let was = null;
  const W1 = {
    id: 'wins', name: 'Wins', inn: INN, len: LEN, sec: 2.1, far: 2, slow: true, bar: IND, edge: [[-0.92, NIGHT], [-0.36, '#151335'], [-0.19, IND]], img: [TUP, ...REEL, TEAM, HERO],
    beats: [{ id: 'k21', from: 0, to: 0.53, hold: H1, rest: [0.01, 0.14], sec: 1 }, { id: 'third', from: 0.53, to: 1.53, hold: H2, rest: [1.06, 1.14], sec: 1.15, far: 1.1, clear: 0.24 }, { id: 'won', from: 1.53, to: 2.47, hold: H3, rest: [2.06, 2.14], sec: 1.1, far: 1, clear: 0.24 }, { id: 'wonme', from: 2.47, to: LEN, hold: H4, rest: [3.06, LEN], sec: 1.15, far: 1.2 }],
    ahead: () => pieces().concat(['k21', 'third', 'won'].flatMap(id => [0, 1].map(on => () => signArt(L.sign[id].str, L.sign[id].cap, !!on)).concat([true, false].map(under => () => edgeArt(L.sign[id].str, L.sign[id].cap, under)))), [rays], Array.from({ length: CUTS }, (_, n) => () => cut(HERO, n + 1)), REEL.map(n => () => wide3(n)), [printArt, boxArt], [0, 1].flatMap(n => [0, 1, 2, 3, 4, 5].map(k => () => backArt(k, n, L.rows[n].r, false)))),
    dom() { if (marked) document.querySelectorAll('#wins [data-mark]').forEach(a => { a.dataset.told += ' ' + a.dataset.mark; });  document.querySelectorAll('#wins [data-wins]').forEach(b => { b.hidden = still; b.onclick = () => { if (!V) return; if (b.dataset.wins === 'flash') snap(L.cx0 + V.W * (poseN % 2 ? 0.12 : -0.12), L.him.top + 60, now); else party(L.cx0, V.bot - 40, now); }; }); },
    size, enter(c, p, t, v, A) { way(c, p * INN / (INN + H1), t, A); },
    draw(c, s, t) {
      now = t; if (!still && was !== null && was < 2.94 && s >= 2.94 && s < H4) fire(t); was = s; if (s < H1 + 0.16) turnN = 0;  if (s < H1) { way(c, (INN + s) / (INN + H1), t, null); return; }
      if (!still && Math.abs(s - H2) < 0.045 && t - poseT > 5.2 && t - eyeT > 3) { const R = L.rows[0], p = L.free[Math.floor(hash(Math.floor(t)) * L.free.length)], y = R.y + rowAt(s).dy - R.r * 2.2, x = clamp(p.x, 30, V.W - 30); shoot(x, y, t, R.r * 4); strike(t); look(x, y, t); }
      show(c, s, t);
    },
    on() { was = null; poseT = now; poseN = 0; turnN = 0; }, tap(x, y, s, t) { if (Math.abs(s - H2) < 0.3) { snap(x, y, t); return true; } if (s > 1.8) { party(x, y, t); return true; } return false; },
    move(x, y, s, t) { if (Math.abs(s - H2) < 0.3) { look(x, y, t); return true; } return s > 1.8; },
  };
  W1.beats[1].on = t => { poseT = t; poseN = 0; if (was === null || was > 1) turnN = 0; };
  Worlds.add(W1);
})();
