(() => {
  const K = window.Kit, S = window.Stage; if (!K || !S) return;
  const { TAU, clamp, lerp, smooth, out, back, bell, seg, hash } = K, INK = K.INK, PAPER = K.PAPER, PI = Math.PI;
  const marks = Worlds.marks = Worlds.marks || {}, $ = id => document.getElementById(id), rgba = 'rgba(21,12,4,';
  const RED = '#D8382C', RED2 = '#C02E23', GREEN = '#3DDC84', GREEN2 = '#31C672', INDIGO = '#26235A', INDIGO2 = '#37337A', YELLOW = '#F7C531', YELLOW2 = '#EDB11E', CREAM = '#FFFBF0';

  const ABC = {
    T: [92, 'M-6 -84C-4 -110 20 -114 42 -108C66 -101 88 -100 100 -114', 'M52 -106C53 -74 51 -38 43 -14C36 8 12 8 6 -10'],
    h: [71, 'M4 -14C20 -32 38 -68 39 -94C39 -116 20 -117 16 -94C11 -64 12 -30 11 0', 'M11 -14C16 -38 29 -51 42 -50C55 -49 54 -36 53 -24C52 -8 54 2 62 1C68 0 72 -5 76 -12'],
    a: [70, 'M51 -40C40 -55 9 -52 7 -23C5 7 38 7 50 -22L53 -47C50 -30 48 -14 51 -6C54 4 66 1 75 -12'],
    t: [48, 'M5 -12C15 -28 22 -58 24 -88C19 -56 16 -26 18 -9C20 3 33 3 44 -8', 'M3 -58C16 -62 31 -63 46 -63'],
    "'": [22, 'M15 -110C17 -98 13 -87 5 -79'],
    s: [54, 'M46 -40C40 -54 11 -55 10 -39C9 -23 47 -30 46 -12C45 6 12 7 4 -10'],
    l: [46, 'M4 -12C20 -31 38 -68 39 -94C39 -116 20 -117 16 -94C11 -66 11 -34 14 -14C17 3 35 3 50 -13'],
    f: [47, 'M0 -14C20 -32 41 -70 42 -96C42 -118 22 -118 19 -95C14 -60 17 -10 14 28C12 51 -9 51 -8 32C-7 14 24 2 52 -13'],
    o: [62, 'M36 -50C14 -54 6 -38 7 -23C8 7 51 7 52 -24C52 -38 46 -48 36 -50C40 -36 54 -32 68 -40'],
    L: [48, 'M6 -40C22 -48 39 -72 40 -94C40 -116 21 -117 17 -94C12 -66 12 -34 15 -14C18 3 36 3 51 -13'],
    k: [66, 'M3 -13C20 -31 38 -68 39 -94C39 -116 20 -117 16 -94C11 -64 12 -30 11 0', 'M12 -18C18 -42 35 -56 47 -50C59 -43 45 -25 19 -24C36 -26 41 -14 46 -5C51 4 62 0 70 -12'],
    '!': [26, 'M22 -114C20 -86 16 -58 12 -34', 'M8 -4C8 -4 8.500 -4 8.500 -3.500'],
    ' ': [27],
  };
  const ROWS = [[["That's all  foLks!", 0, 0]], [["That's all", 0, 0], ['foLks!', 108, 126]]];
  const raw = [];
  function strokes(n) {
    if (raw[n]) return raw[n]; const R = raw[n] = [];
    for (const [j, [row, x0, y0]] of ROWS[n].entries()) { let px = x0; for (const ch of row) { const g = ABC[ch]; for (const d of g.slice(1)) {
      const pts = []; let cx = 0, cy = 0; const at = (x, y) => pts.push([px + x - y * 0.2, y0 + y]);
      for (const m of d.matchAll(/([MCL])([^MCL]+)/g)) { const n = (m[2].match(/-?\d*\.?\d+/g) || []).map(Number);  if (m[1] === 'C') { const [a, b, e, f, x, y] = n, X = cx, Y = cy; for (let i = 1; i <= 14; i++) { const t = i / 14, u = 1 - t; at(u * u * u * X + 3 * u * u * t * a + 3 * u * t * t * e + t * t * t * x, u * u * u * Y + 3 * u * u * t * b + 3 * u * t * t * f + t * t * t * y); } cx = x; cy = y; } else { cx = n[0]; cy = n[1]; at(cx, cy); } }
      pts.row = j; R.push(pts); } px += g[0]; } }
    return R;
  }
  let ink = null;
  function setInk(x, floorY, w, hMax, rows, tilt, sag) {
    const src = strokes(rows), co = Math.cos(tilt), si = Math.sin(tilt), T = src.map(r => r.map(([a, b]) => [a * co - b * si, a * si + b * co])), all = T.flat();
    const x0 = Math.min(...all.map(p => p[0])) - 12, x1 = Math.max(...all.map(p => p[0])) + 12, y0 = Math.min(...all.map(p => p[1])) - 12, y1 = Math.max(...all.map(p => p[1])) + 12;
    const k = Math.min(w / (x1 - x0), (hMax - sag) / (y1 - y0)), W = k * (x1 - x0), h = k * (y1 - y0) + sag, ox = x + (w - W) / 2 - x0 * k, top = floorY - h, oy = top - y0 * k, dip = X => sag * (1 - Math.pow((X - ox - (x0 + x1) / 2 * k) / (W / 2), 2));
    let len = 0, was = null; const runs = T.map((r, i0) => { const pts = r.map(([a, b]) => [a * k + ox, b * k + oy + dip(a * k + ox)]); if (was) len += Math.hypot(pts[0][0] - was[0], pts[0][1] - was[1]) * 0.45; const from = len; pts.forEach((p, i) => { if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); p[2] = len; }); was = pts[pts.length - 1]; return { pts, from, to: len, row: src[i0].row }; });
    const ground = (X, j) => { const b = ROWS[rows][j][2], a = ((X - ox) / k + b * si) / co; return (a * si + b * co) * k + oy + dip(X); };
    ink = { runs, len, k, x: ox + x0 * k, y: top, w: W, h, ground, key: [w, hMax, x, floorY, rows].map(Math.round).join() };
  }
  function trace(c, d) {
    let tip = null; c.beginPath();
    for (const r of ink.runs) {
      if (r.from >= d && tip) { const n = r.pts[0], u = clamp(1 - (r.from - d) / Math.max(1, Math.hypot(n[0] - tip[0], n[1] - tip[1]) * 0.45), 0, 1); return [lerp(tip[0], n[0], u), lerp(tip[1], n[1], u) - 5 * bell(u)]; }
      c.moveTo(r.pts[0][0], r.pts[0][1]); tip = r.pts[0];
      for (let i = 1; i < r.pts.length; i++) { const p = r.pts[i], q = r.pts[i - 1]; if (p[2] <= d) { c.lineTo(p[0], p[1]); tip = p; } else { const u = clamp((d - q[2]) / (p[2] - q[2] || 1), 0, 1); tip = [lerp(q[0], p[0], u), lerp(q[1], p[1], u)]; c.lineTo(tip[0], tip[1]); return tip; } }
    }
    return tip;
  }
  function writing(c, u) {
    if (u <= 0) return;
    const paint = g => { g.lineCap = g.lineJoin = 'round'; trace(g, u * ink.len); g.strokeStyle = CREAM; g.lineWidth = 25 * ink.k; g.stroke(); g.strokeStyle = INK; g.lineWidth = 12.5 * ink.k; g.stroke(); };
    if (u < 1) return paint(c);
    const m = 14; K.stamp(c, 'end|ink' + ink.key, ink.x - m, ink.y - m, ink.w + m * 2, ink.h + m * 2, g => { g.translate(m - ink.x, m - ink.y); paint(g); });
  }

  const DEEP = '#8E1D15', ROSE = '#EE6B5E', COAL = '#1B1715', BONE = '#F7F1E3', SIDE = '#D8C9A9', FOREST = '#0C1F16', GOLD = '#E9B44C', GOLD2 = '#B87B22', GOLD3 = '#FFD98A', WARM = '#FFF9EA', WINE = '#A3283F', PINK = '#F0568C', PINK2 = '#C93A6D', DARK = '#2B2930', SKYB = '#35B6E6';
  const poly = K.poly, fill = (g, col) => { g.fillStyle = col; g.fill(); }, line = (g, w, col) => { g.lineWidth = w; g.strokeStyle = col; g.stroke(); }, path = (g, f) => { g.beginPath(); f(g); };
  const rr = (x, y, w, h, r) => g => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }, disc = (x, y, r) => g => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
  const inked = (g, f, col, lw) => { g.lineJoin = g.lineCap = 'round'; g.save(); g.translate(lw * 0.45, lw * 0.6); path(g, f); fill(g, INK); line(g, lw, INK); g.restore(); path(g, f); fill(g, col); line(g, lw, INK); };
  const dots = (g, x, y, w, h, cell, col, size) => { g.beginPath(); let j = 0; for (let yy = y; yy < y + h + cell; yy += cell * 0.5, j++) for (let xx = x + (j & 1 ? cell * 0.5 : 0); xx < x + w + cell; xx += cell) { const r = clamp(size((xx - x) / w, (yy - y) / h), 0, 1) * cell * 0.5; if (r > 0.12) { g.moveTo(xx + r, yy); g.arc(xx, yy, r, 0, TAU); } } fill(g, col); };
  const bow = (cx, cy, rx, ry, a, b) => { const n = Math.max(6, Math.ceil(Math.abs(b - a) / 7)), r = []; for (let i = 0; i <= n; i++) { const t = lerp(a, b, i / n) * PI / 180; r.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return r; };
  const THIRD = [[...bow(32, 32, 19, 19, 205, 450), ...bow(32, 68, 21, 19, -90, 152)], [[85, 42], [85, 87]], [[85, 62], [88, 53], [94, 46], [103, 43], [111, 44]], bow(159, 65, 21, 22, 0, 360), [[180, 13], [180, 87]]];
  let BULBS = null; const bulbs = () => { if (BULBS) return BULBS; BULBS = []; for (const p of THIRD) { let len = 0; const at = [0]; for (let i = 1; i < p.length; i++) at.push(len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const shut = len > 60 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 1, n = Math.max(1, Math.round(len / 16)); for (let k = 0; k <= (shut ? n - 1 : n); k++) { const d = len * k / n; let i = 1; while (i < p.length - 1 && at[i] < d) i++; const f = (d - at[i - 1]) / (at[i] - at[i - 1] || 1), b = [lerp(p[i - 1][0], p[i][0], f), lerp(p[i - 1][1], p[i][1], f)]; if (!BULBS.some(q => Math.hypot(q[0] - b[0], q[1] - b[1]) < 11)) BULBS.push(b); } } return BULBS; };
  function scoot(g, body = '#FFFFFF', hat = '#F5A524') {
    g.lineCap = g.lineJoin = 'round'; for (const x of [-12, 13]) { path(g, disc(x, -5, 5)); fill(g, FOREST); path(g, disc(x, -5, 2)); fill(g, '#FFFFFF'); }
    path(g, q => { q.moveTo(-18, -9); q.quadraticCurveTo(-18, -15, -11, -15); q.lineTo(-2, -15); q.lineTo(0, -8); q.lineTo(7, -8); q.lineTo(9.5, -21); q.lineTo(12.5, -21); q.lineTo(14.5, -8); q.lineTo(10, -5); q.lineTo(-6, -5); q.quadraticCurveTo(-10, -10, -18, -9); q.closePath(); }); fill(g, body);
    path(g, q => { q.moveTo(10.5, -21); q.lineTo(9, -24.5); q.lineTo(6.5, -24.5); }); line(g, 1.8, FOREST);
    path(g, q => { q.moveTo(-6, -16.5); q.lineTo(1.5, -14.5); q.lineTo(2.5, -8.5); }); line(g, 4.2, '#24443A'); path(g, q => { q.moveTo(-6.5, -17); q.lineTo(-5.5, -25); }); line(g, 7.2, FOREST); path(g, q => { q.moveTo(-5, -25.5); q.lineTo(0, -21); q.lineTo(6, -23.5); }); line(g, 3, FOREST);
    path(g, disc(-3.6, -31.6, 4.6)); fill(g, '#A8653A'); path(g, q => { q.arc(-4, -32.6, 5.5, PI * 0.95, TAU * 1.02); q.closePath(); }); fill(g, hat);
  }
  const THINGS = [
    { at: 'c2arr', in: 'chapter2', say: 'ARR at Chapter2,|no outside money.', name: '₹46.5L ARR at Chapter2, no outside money.', w: 92, h: 40, edge: 2.6, thick: 2.4, side: DEEP, f(g) {
      const s = [...'₹46.5L'], z = 27, w = s.map(ch => K.width(g, ch, z, { track: 0 }) * 0.95); let x = -w.reduce((a, b) => a + b, 0) / 2; s.forEach((ch, i) => { g.save(); g.translate(x + w[i] / 2, 12); g.rotate((hash(i * 7 + 6) - 0.5) * 0.09); g.scale(1, 1.25); K.type(g, ch, 0, 0, z, { col: RED, align: 'center', track: 0 }); g.restore(); x += w[i]; });
    } },
    { at: 'c2vid', in: 'chapter2', say: '3x the videos,|each for 60% less.', name: '3x the videos, each for 60% less.', w: 44, h: 70, edge: 2.4, thick: 2, side: SIDE, f(g) {
      path(g, rr(-22, -35, 44, 70, 8)); fill(g, COAL); path(g, rr(-18.5, -31, 37, 62, 4.6)); fill(g, RED); g.save(); g.clip(); path(g, disc(0, 4, 25)); fill(g, '#C22F24'); g.restore();
      path(g, rr(-6, -32.4, 12, 3.4, 1.7)); fill(g, COAL); K.type(g, '3x', 0, 0.5, 28, { col: BONE, align: 'center', track: -0.02 });
      poly(g, [[-5, 7.4], [7, 14.2], [-5, 21]]); g.lineJoin = 'round'; line(g, 2.4, BONE); fill(g, BONE); g.fillStyle = ROSE; g.fillRect(-13, 25.5, 26, 1.8); g.fillStyle = BONE; g.fillRect(-13, 25.5, 11, 1.8);
    } },
    { at: 'c2x2', in: 'chapter2', say: '2x qualified pipeline,|from AI outreach.', name: '2x qualified pipeline, from AI outreach.', w: 68, h: 66, edge: 2.4, thick: 2, side: SIDE, f(g) {
      poly(g, [[-34, -3], [0, -27], [34, -3]]); fill(g, DEEP); path(g, rr(-26, -33, 52, 58, 3)); fill(g, BONE); path(g, rr(-21, -28.5, 42, 6.4, 3.2)); fill(g, COAL); for (const x of [-16.5, -12.5, -8.5]) { path(g, disc(x, -25.3, 1.1)); fill(g, '#8C847A'); }
      K.type(g, '2x', 0, 3.6, 27, { col: RED, align: 'center', track: -0.03 });
      poly(g, [[-34, -4], [-5, 13.4], [0, 15], [5, 13.4], [34, -4], [34, 33], [-34, 33]]); fill(g, RED); g.lineJoin = 'round'; path(g, q => { q.moveTo(-34, -4); q.lineTo(-5, 13.4); q.quadraticCurveTo(0, 16.4, 5, 13.4); q.lineTo(34, -4); }); line(g, 1.8, DEEP); path(g, q => { q.moveTo(-33, 32); q.lineTo(-8, 15.4); q.moveTo(33, 32); q.lineTo(8, 15.4); }); line(g, 1.4, DEEP);
    } },
    { at: 'c2grow', in: 'chapter2', say: '822% more followers,|from about 2k to 18k.', name: '822% more followers, from about 2k to 18k.', w: 68, h: 74, edge: 1.7, col: '#FFFFFF', thick: 2.2, side: SIDE, f(g) {
      const half = (s, col) => { path(g, q => { q.moveTo(0, -37); q.bezierCurveTo(s * 11, -37, s * 11.5, -19, s * 4.4, -17.4); q.lineTo(s * 4.4, -14.6); q.lineTo(s * 13, -13); q.lineTo(s * 31, -16.4); q.quadraticCurveTo(s * 34.4, -13, s * 33, -7.4); q.lineTo(s * 18.6, -3); q.lineTo(s * 26.6, 18.4); q.lineTo(s * 11.6, 18.4); q.lineTo(s * 12.4, 34); q.quadraticCurveTo(s * 7.4, 37, s * 2.4, 34.6); q.lineTo(0, 19); q.closePath(); }); fill(g, col); };
      half(-1, '#FBF6EA'); half(1, '#E9DDC4'); path(g, q => { q.moveTo(0, -36); q.lineTo(0, 18); }); line(g, 0.7, '#CDBD9B'); K.type(g, '822%', 0, 12.6, 16.5, { col: RED, align: 'center', track: -0.03 });
      path(g, disc(-4, -28, 1.2)); fill(g, COAL); path(g, disc(4, -28, 1.2)); fill(g, COAL); path(g, q => { q.moveTo(-3.4, -23.6); q.quadraticCurveTo(0, -21, 3.4, -23.6); }); g.lineCap = 'round'; line(g, 1.2, COAL);
    } },
    { at: 'krep', in: 'ather', say: "My own 62 slides on|Ather’s next customers.", name: "The Ather report: my own 62 slides on Ather's next customers.", w: 58, h: 76, edge: 2.2, thick: 0, f(g) {
      for (let i = 5; i >= 1; i--) { g.fillStyle = i % 2 ? '#FFFFFF' : '#CFE3D6'; g.fillRect(-27 + i * 0.95, -37 + i, 51, 68); }
      g.save(); g.beginPath(); g.rect(-27, -37, 51, 68); g.clip(); g.fillStyle = GREEN; g.fillRect(-27, -37, 51, 68); g.fillStyle = '#62E59C'; for (const [x, y, w] of [[-27, 9, 10], [-14, 3, 9], [6, 0, 11], [18, 7, 9]]) g.fillRect(x, y, w, 40); g.fillStyle = '#28B565'; g.fillRect(-27, 24, 51, 9); g.fillStyle = 'rgba(12,31,22,.13)'; g.fillRect(-27, -37, 3.2, 68); g.restore();
      g.save(); g.translate(-21, 0); g.scale(0.94, 1); K.type(g, 'Ather', 0, -21.4, 14.6, { col: FOREST, body: true }); K.type(g, 'report', 0, -7.6, 14.6, { col: FOREST, body: true }); g.restore(); g.save(); g.translate(-1, 24.2); g.scale(0.74, 0.74); scoot(g); g.restore();
    } },
    { at: 'third', in: 'wins', say: '3rd of 2,100, Reliance|The Ultimate Pitch.', name: '3rd of 2,100, Reliance The Ultimate Pitch.', w: 74, h: 42, edge: 3.2, col: INDIGO, thick: 1.8, side: '#151238', f(g) {
      g.scale(0.345, 0.345); g.translate(-104, -52); g.lineJoin = g.lineCap = 'round'; const run = (w, col, dy = 0) => { for (const p of THIRD) { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1] + dy) : g.moveTo(q[0], q[1] + dy)); line(g, w, col); } }; run(29, GOLD2, 6); run(29, GOLD3); run(20.5, WINE); for (const b of bulbs()) { path(g, disc(b[0], b[1], 8)); fill(g, 'rgba(255,205,110,.55)'); path(g, disc(b[0], b[1], 5.2)); fill(g, WARM); }
    } },
    { at: 'won', in: 'wins', say: "One Day Challenge,|Masters’ Union.", name: "Winner, One Day Challenge, Masters' Union.", w: 66, h: 60, edge: 2.4, thick: 2, side: SIDE, f(g) {
      const plate = d => q => { q.moveTo(-24 + d, 13); q.lineTo(-24 + d, -13 + d); q.quadraticCurveTo(-24 + d, -19 + d, -18 + d, -19 + d); q.lineTo(-13, -19 + d); q.lineTo(-13, -23 + d); q.quadraticCurveTo(-13 + d * 0.4, -29 + d, -7 + d * 0.4, -29 + d); q.lineTo(14 - d, -29 + d); q.quadraticCurveTo(20 - d, -29 + d, 20 - d, -23 + d); q.lineTo(20 - d, -14 + d * 0.4); q.lineTo(23, -14 + d * 0.4); q.quadraticCurveTo(28 - d, -14 + d * 0.4, 28 - d, -8 + d * 0.4); q.lineTo(28 - d, 13); q.closePath(); };
      path(g, plate(0)); fill(g, GOLD); path(g, plate(3)); fill(g, GOLD3); g.save(); g.clip(); poly(g, [[-26, 6], [4, -34], [14, -34], [-22, 14]]); fill(g, '#FFEDBE'); poly(g, [[-8, 14], [26, -30], [30, -30], [-3, 14]]); fill(g, '#FFEDBE'); g.restore();
      poly(g, [[-30, 11], [30, 11], [32, 16], [-32, 16]]); fill(g, GOLD3); g.fillStyle = GOLD; g.fillRect(-32, 15, 64, 15); g.fillStyle = GOLD2; g.fillRect(-32, 28, 64, 2.4); K.type(g, 'Winner', 0, 26.4, 14.8, { col: INK, align: 'center', track: -0.01 });
    } },
    { at: 'b1', in: 'ai-builds', say: 'Stories into comics,|comicworld.me.', name: 'Comic: stories into comics, comicworld.me.', w: 80, h: 62, edge: 2.2, col: '#FFFFFF', f(g) {
      const star = q => { const n = 13; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - 0.25, k = i & 1 ? 0.72 + 0.05 * hash(i + 3) : 0.93 + 0.14 * hash(i * 3 + 1); q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 38 * k, Math.sin(a) * 29 * k); } q.closePath(); };
      inked(g, star, PINK, 2.4); g.save(); path(g, star); g.clip(); dots(g, -40, -30, 80, 62, 5.4, '#FF9CBD', (u, v) => 0.95 - v * 1.35); dots(g, -40, -30, 80, 62, 5.4, PINK2, (u, v) => v * 1.3 - 0.62); g.restore(); path(g, star); line(g, 2.4, INK);
      g.save(); g.rotate(-0.1); g.font = K.face(20.5); g.textAlign = 'center'; g.lineJoin = 'round'; for (let d = 3; d >= 0; d--) { g.strokeStyle = INK; g.lineWidth = 5; g.strokeText('Comic', d * 0.5, 7 + d * 0.8); } g.fillStyle = YELLOW; g.fillText('Comic', 0, 7); g.textAlign = 'left'; g.restore();
    } },
    { at: 'b2', in: 'ai-builds', say: 'Drills for attention|and memory.', name: 'Mind Gym: drills for attention and memory.', w: 78, h: 68, edge: 2.2, col: '#FFFFFF', f(g) {
      inked(g, rr(-37, -32, 74, 63, 8), INK, 2); path(g, rr(-34.4, -29.4, 68.8, 57.8, 6)); fill(g, DARK); g.save(); g.scale(0.95, 1); K.type(g, 'Mind Gym', 0, -14.4, 14.4, { col: '#FFFFFF', align: 'center', body: true }); g.restore();
      [5, 2, 8, 1, 9, 4].forEach((n, i) => { const x = -31.5 + (i % 3) * 21.4, y = -8.6 + Math.floor(i / 3) * 18.6; path(g, rr(x, y + 1.8, 20, 15.8, 3)); fill(g, '#CBBFA6'); path(g, rr(x, y, 20, 15.2, 3)); fill(g, n === 1 ? PINK : '#FFFFFF'); K.type(g, String(n), x + 10, y + 12.9, 15, { col: INK, align: 'center' }); });
    } },
    { at: 'b3', in: 'ai-builds', say: 'It can phone you|about my work.', name: 'AI agent: it can phone you about my work.', w: 76, h: 66, edge: 2.2, col: '#FFFFFF', f(g) {
      const body = q => { q.moveTo(-15, -13); q.lineTo(15, -13); q.bezierCurveTo(23, -11, 24, 6, 34, 20); q.quadraticCurveTo(37, 30, 29, 30); q.lineTo(-29, 30); q.quadraticCurveTo(-37, 30, -34, 20); q.bezierCurveTo(-24, 6, -23, -11, -15, -13); q.closePath(); };
      for (const s of [-1, 1]) inked(g, rr(s * 12 - 3.5, -18, 7, 9, 1.5), DARK, 1.6); inked(g, body, DARK, 2); g.save(); path(g, body); g.clip(); dots(g, 2, -14, 36, 28, 4.4, '#57525E', (u, v) => 0.95 - u * 0.6 - v * 0.7); g.restore();
      const hs = q => { q.moveTo(-34, -13); q.bezierCurveTo(-38, -26, -31, -32, -20, -32); q.lineTo(20, -32); q.bezierCurveTo(31, -32, 38, -26, 34, -13); q.bezierCurveTo(31, -9, 20, -9, 17.5, -13); q.bezierCurveTo(16, -19, 14, -21.5, 9, -21.5); q.lineTo(-9, -21.5); q.bezierCurveTo(-14, -21.5, -16, -19, -17.5, -13); q.bezierCurveTo(-20, -9, -31, -9, -34, -13); q.closePath(); };
      inked(g, hs, DARK, 2); path(g, q => { q.moveTo(-30, -21); q.quadraticCurveTo(-28, -28, -19, -28.4); q.lineTo(2, -28.4); }); line(g, 2, '#FFFFFF');
      inked(g, disc(0, -0.5, 11.6), YELLOW, 1.8); g.beginPath(); for (let i = 0; i < 8; i++) { const a = -2.1 + i * 0.6; disc(Math.cos(a) * 7.8, -0.5 + Math.sin(a) * 7.8, 1.6)(g); } fill(g, INK); path(g, disc(0, -0.5, 3.8)); fill(g, '#FFFFFF');
      K.type(g, 'AI agent', 0, 25.2, 14.4, { col: '#FFFFFF', align: 'center', body: true });
    } },
    { at: 'b4', in: 'ai-builds', say: 'A loan desk that answers|in about 15 seconds.', name: 'A loan desk that answers in about 15 seconds.', w: 64, h: 76, edge: 2.2, col: '#FFFFFF', f(g) {
      inked(g, rr(-5.5, -38, 11, 8, 2), YELLOW, 1.8); inked(g, rr(-3, -31, 6, 7, 1), '#C9CDD2', 1.6); g.save(); g.translate(0, 6); g.rotate(0.66); inked(g, rr(-3, -38, 6, 7, 1.5), YELLOW, 1.6); g.restore();
      inked(g, disc(0, 6, 30), INDIGO2, 2.2); inked(g, disc(0, 6, 24.6), '#8FDDF7', 1.6); g.save(); path(g, disc(0, 6, 23.8)); g.clip(); dots(g, -25, -19, 50, 50, 4.6, SKYB, (u, v) => v * 1.5 - 0.5); path(g, q => { q.moveTo(0, 6); q.arc(0, 6, 24, -PI / 2, 0); q.closePath(); }); fill(g, '#FFFFFF'); g.restore();
      g.beginPath(); for (let i = 0; i < 12; i++) { if (i > 3 && i < 9) continue; const a = i / 12 * TAU; g.moveTo(Math.sin(a) * 22.4, 6 - Math.cos(a) * 22.4); g.lineTo(Math.sin(a) * (i % 3 ? 20.2 : 18.6), 6 - Math.cos(a) * (i % 3 ? 20.2 : 18.6)); } g.lineCap = 'round'; line(g, 1.5, INK);
      g.font = K.face(23.5); g.textAlign = 'center'; g.lineJoin = 'round'; for (let d = 2; d >= 0; d--) { g.strokeStyle = INK; g.lineWidth = 5; g.strokeText('15', d * 0.5, 11.6 + d * 0.8); } g.fillStyle = PINK; g.fillText('15', 0, 11.6); g.textAlign = 'left'; K.type(g, 'sec', 0, 25, 14.4, { col: INK, align: 'center', body: true });
    } },
  ];
  const PADDING = 7;
  function made(T, kind, z) {
    const w = (T.w + PADDING * 2) * z, h = (T.h + PADDING * 2) * z;
    return K.art('end|' + T.at + kind + z.toFixed(2), w, h, g => {
      const pw = g.canvas.width, ph = g.canvas.height, s = pw / (T.w + PADDING * 2), sheet = f => { const a = document.createElement('canvas'); a.width = pw; a.height = ph; f(a.getContext('2d')); return a; };
      const pic = sheet(q => { q.scale(s, s); q.translate(T.w / 2 + PADDING, T.h / 2 + PADDING); T.f(q); }), flat = col => sheet(q => { q.drawImage(pic, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, pw, ph); });
      const ring = (im, dy) => { for (let i = 0; i < 26; i++) g.drawImage(im, Math.cos(i / 26 * TAU) * T.edge * s + dy * 0.4 * s, Math.sin(i / 26 * TAU) * T.edge * s + dy * s); };
      g.setTransform(1, 0, 0, 1, 0, 0); if (kind === 'shade') { const a = flat(INK); ring(a, 0); if (T.thick) ring(a, T.thick); return; }
      if (T.thick) { const a = flat(T.side); for (let d = T.thick; d > 0; d -= 0.6) ring(a, d); } const e = flat(kind === 'back' ? '#EFE5CF' : T.col || CREAM); ring(e, 0); if (kind === 'back') g.drawImage(e, 0, 0); else g.drawImage(pic, 0, 0);
    }, 1.45);
  }

  const TOP = -47, SILL = 78.6, HOLE = 58.8, ARMS = 85;
  const TALL = { c2arr: [-0.76, 0.12], c2x2: [-0.82, 0.35], c2grow: [-0.58, 0.56], c2vid: [-0.86, 0.8], krep: [-0.33, 0.1], third: [0.04, 0.05], won: [0.41, 0.11], b1: [0.8, 0.16], b2: [0.7, 0.38], b3: [0.82, 0.585], b4: [0.86, 0.79] };
  const WIDE = { c2arr: [-0.62, 0.14], c2x2: [-0.88, 0.42], c2grow: [-0.55, 0.52], c2vid: [-0.86, 0.82], krep: [-0.3, 0.1], third: [0.28, 0.08], won: [0.6, 0.14], b1: [0.88, 0.3], b2: [0.6, 0.46], b3: [0.86, 0.6], b4: [0.84, 0.86] };
  const SQUAT = { c2arr: [-0.62, 0.13], c2x2: [-0.88, 0.3], c2grow: [-0.6, 0.74], c2vid: [-0.85, 1], krep: [-0.33, 0.2], third: [0.29, 0.12], won: [0.61, 0.18], b1: [0.88, 0.15], b2: [0.62, 0.65], b3: [0.88, 0.58], b4: [0.88, 1.04] };
  const PAIR = { b2: [0.44, 0.4], b3: [0.81, 0.4], b4: [0.85, 0.7] };
  let L = null, beat = null, homes = [], cards = [];
  function size(v) {
    beat = this.beats[0]; const { W, VH, H, pad, wide, short } = v, el = beat.el, note = el && el.querySelector('.note'), dock = $('dock'), g = S.ctx;
    const pb = dock ? parseFloat(getComputedStyle(dock).paddingBottom) || 16 : 16, tab = !wide && W >= 600, full = clamp((VH - 560) / 104, 0, 1), dh = short ? 48 : tab ? 66 : wide ? 58 : Math.round(lerp(50, 58, full)), bookY = VH - pb - dh, beside = W - pad - (short ? W < 620 ? 296 : 388 : 532) - (short ? 16 : 30) , own = wide && !short && beside - tagged(v) < row(FOR, 25.8, 44).len / FOR.length * 2.7 ; if (dock) dock.style.setProperty('--eh', dh + 'px');
    if (!wide && !tab && full < 1) beat.top = Math.round(lerp(12, 20, full));  const th = v.still ? (tab ? 92 : wide ? 62 : Math.round(lerp(50, 62, full))) : tab ? 62 : wide ? (short ? 46 : own ? 48 : 60) : Math.round(lerp(36, 45, full)), ty = bookY + (wide && !own ? (dh - th) / 2 : -Math.round(lerp(8, 12, full)) - th), VV = own ? ty + 34 : VH;
    const job = el && el.querySelector('.job'); let cx = W / 2, low = beat.top + 90, colW = W - pad * 2, k, z, x0 = 4, x1 = W - 4, top, floor, squat = false, name = 0, man = short ? 46 : clamp(VH * 0.085, 54, 84); const free = Math.min(W, VH) > 620 ? 9 : W >= 375 && VH >= 640 ? 4 : 0; x0 += free; x1 -= free;
    if (wide) { colW = Math.min(W * 0.36, 540, W / 2 - pad - 14); cx = pad + colW + (W - pad - colW) * 0.5; }
    if (el) {
      const his = wide ? 'Gurman' : 'Gurman Singh', ns = K.fit(g, his, wide || tab ? colW : Math.min(colW, VH * lerp(0.545, 0.572, full)), wide ? VV * 0.2 : tab ? clamp(112 - (640 - VH) * 0.6, 60, 112)  : 112) - 0.5, css = (n, px) => el.style.setProperty(n, px + 'px'); css('--ns', ns);
      if (job) { css('--js', K.fit(g, job.textContent, Math.max(K.width(g, his, ns), wide ? Math.min(colW, short ? 250 : 350) : 0), Math.min(46, ns * (wide ? 0.44 : 0.48)), { track: -0.02 })); css('--jt', Math.round(wide ? ns * 0.13 : ns * 0.11)); }
      const small = el.querySelector('.end-links'); if (wide) beat.top = short ? Math.max(8, Math.round((ty - 6 - el.offsetHeight + 11) * 0.5))  : own ? Math.max(14, Math.round((ty - 6 - el.offsetHeight) * 0.5)) : Math.max(56, Math.round((VH - el.offsetHeight) * 0.4)); low = beat.top + (wide ? note ? note.offsetTop + note.offsetHeight : 90 : small ? small.offsetTop + small.offsetHeight - 3 : 90);
    }
    if (wide) {
      floor = (own ? ty : bookY) - (short ? 0 : 8 + VH * 0.012); let w = Math.min((W - cx) * 2 - 16, 860), from = cx - w / 2 - (short ? 13 : 0); if (short && note) { g.font = '400 ' + (parseFloat(getComputedStyle(note).fontSize) || 14) + 'px Sans'; const a = el.querySelectorAll('.end-links a'), r = Math.max(note.offsetHeight ? pad + g.measureText(note.textContent).width : 0, a.length ? a[a.length - 1].getBoundingClientRect().right : 0) + 8; if (from < r) { from = r; w = Math.min(w, W - 6 - from); } } const write = tilt => setInk(from, floor, w, VV * (short ? 0.25 : 0.205), 0, tilt, VV * 0.035), under = () => short ? sky(W - pad - 18, 24) - (bookY - 46) : 0; write(0); if (under() > 0) { write(-0.055); floor -= Math.max(0, under()); write(-0.055); }
      top = VV * (short ? 0.1 : 0.115); k = Math.min((ink.y + ink.h * 0.12 - top) / (ARMS - TOP), (W - cx) * 0.62 / HOLE); z = clamp(ink.y / 420, 0.845, 1.75); { const h = el && el.querySelector('.line'), q = document.createRange(); let w = 0; if (h) for (const e of [h.firstChild, h.querySelector('span')]) if (e) { if (e.nodeType === 3) q.selectNode(e); else q.selectNodeContents(e); w = Math.max(w, q.getBoundingClientRect().width); } if (own && job) { q.selectNodeContents(job); w = Math.max(w, q.getBoundingClientRect().width); }  name = pad + (w || colW); x0 = name + (short ? 6 : 20); } low = short ? 2 : 6;
    } else {
      man = clamp(VH * 0.098, 52, 84); floor = ty - Math.round(lerp(1, 4, full)); z = clamp(Math.min(W / 390, (floor - low) / 440), 0.845, 1.6); const most = W * 0.305 / 54, need = 62 * z + (wide || tab ? 8 : lerp(4, 8, full)), try1 = n => { const own = n ? 0 : man * 0.52, w = Math.min(W - 12 - own, n || tab ? W : VH * lerp(0.528, 0.572, full));  setInk(Math.min((W - w) / 2, W - 6 - own - w), floor, w, 999, n, n ? -0.05 : 0, n ? 0 : W * 0.045); return (ink.y + (n ? 0 : ink.h * 0.1) - low - need) / (ARMS - TOP); };
      k = try1(1); if (k < most * 0.94) k = try1(0); const left = Math.max(0, (k - most) * (ARMS - TOP)); k = Math.min(k, most); top = low + need + left * 0.5;
      if (tab && k * (SILL - TOP) < 190) { squat = true; const w = Math.min(W - 12 - man * 1.2, (floor - low) * clamp(1.3 - (250 - floor + low) * 0.01, 1, 1.3)); setInk((W - w) / 2, floor, w, 999, 0, 0, w * 0.045); top = low + 16; k = Math.min(most, (ink.y + ink.h * 0.1 - top) / (ARMS - TOP)); }
    }
    const face = top - TOP * k, sill = face + SILL * k, r3 = HOLE * k, cy = sill - r3, thin = squat ? Math.min(1, (cy - r3 - low) / (33.5 * k)) : 1;  let r2 = r3 + 14.5 * k * thin, r1 = r2 + 13 * k * thin, r0 = wide ? clamp(cx - name - 12, r1 + 6 * k, r1 + 14 * k) : clamp(cy - low - 7, r1 + 6 * k * thin, r1 + 14 * k); const D = [0, 0, 0, 0];
    if (!wide) {
      const edge = ty + th / 2 - cy, half = W / 2 + 4, e = clamp((half * half + edge * edge - r0 * r0) / (2 * (r0 + edge)), 0, W * 0.6); D[0] = e; D[1] = e * 0.6; D[2] = e * 0.28; r0 += D[0]; r1 += D[1]; r2 += D[2];
    }
    const finger = document.documentElement.classList.contains('swipe'); L = { W, H, VH, wide, short, rowed: own, squat, finger, calm: finger ? 1 : CALM,  cx, cy, bx: wide ? W / 2 : cx, name: null, k, z, top, face, sill, low, R: [r0, r1, r2, r3], D, ty, th, far: Math.hypot(W / 2, Math.max(cy, H - cy)) * 1.16 + 20, bookY, bookR: W - pad, pad, man, run: 0, big: 1.5, fs: short ? 14.5 : wide || squat ? clamp(k * 5.2, 15.5, 26) : clamp(W / 25, 14.5, 26), area: { x0, x1, y0: low + 6 + free, y1: floor - ink.h * 0.3 - free } };
    { const last = ink.runs.slice(-2).flatMap(q => q.pts.map(m => m[0])); L.man0 = wide ? { x: L.bookR - man * 0.45, y: own ? ty + 3 : bookY } : { x: Math.min(W - 6 + Math.max(...last) + 12 * ink.k, 2 * Math.max(...last) + 24 * ink.k + man * 1.2) / 2, y: ty + 3 }; } L.man = clamp(L.man0.y - sky(L.man0.x, man * 0.3) - 11, 40, man);
    const step = ink.w / 14; L.ink = Array.from({ length: 14 }, (_, i) => ({ x0: ink.x + i * step - 3, x1: ink.x + (i + 1) * step + 3, y0: 1e4, y1: 1e5 })); for (const q of ink.runs) for (const m of q.pts) for (const o of L.ink) if (m[0] > o.x0 - 8 * ink.k && m[0] < o.x1 + 8 * ink.k) o.y0 = Math.min(o.y0, m[1] - 13 * ink.k - 5 - free * 0.4); L.ink = L.ink.filter(o => o.y0 < 1e4); if (!wide) L.ink.push({ x0: L.man0.x - man * 0.34, x1: squat ? L.man0.x + man * 0.34 : W, y0: L.man0.y - man * 1.12 - 5, y1: 1e5 });
    marks.rocket = { h: L.man * (wide ? 1.65 : 1.1) * 0.95, x: wide ? W / 2 : cx, y: cy };  L.run = clamp(ink.k * 116 + 5, L.man * 0.7, L.man); plan();
    L.keep = [{ x: cx, y: face - k, rx: 31 * k + 7, ry: 48 * k + 5 }, { x0: cx - 48 * k, x1: cx + 48 * k, y0: face + 48 * k, y1: sill }, { x0: cx - 68 * k, x1: cx + 68 * k, y0: face + 63 * k, y1: face + ARMS * k + 2 }];
    L.wave = { x0: cx + 28 * k, x1: cx + 71 * k, y0: face - 2 * k, y1: face + 86 * k };
    belt(v, wide && !own ? beside : W); L.says = (L.finger || !wide || short) && his().fits; settle(); L.hint = wide && !short && !L.finger && el ? hint() : null; cards = []; if (st.says || st.sel >= 0 && st.by === 'tour') st.tour = Math.max(-1, st.tour - 1);  st.sel = -1; st.says = false; place();
  }

  const FOR = ['epsilon', 'publicis', 'ather', 'ceat', 'slyds', 'happay', 'clickpost', 'ambee', 'stancebeam', 'tyresnmore', 'childrensplace', 'gymboree'], LABEL = 'Worked for:', CREAM2 = '#F3EAD6';
  const inTwo = v => v.short || !v.wide && v.W < 600, tagged = v => { const two = inTwo(v), fs = two ? 15.5 : 25; return v.pad + Math.max(...(two ? LABEL.split(' ') : [LABEL]).map(s => K.width(S.ctx, s, fs))) + fs * 0.72; };
  const row = (ids, h, gap, top = 1e4) => { let x = 0; const at = ids.map(id => { const z = Math.min(top, Logos.even(id, h)), w = Logos.w(id, z), o = { id, a: x, x: x + gap / 2, w, z }; x += w + gap; o.b = x; return o; }); return { at, len: x }; };
  let tape = null;
  function belt(v, x1) {
    const { pad, wide, short } = v, th = L.th, two = inTwo(v), fs = two ? 15.5 : 25, words = two ? LABEL.split(' ') : [LABEL], x0 = tagged(v);
    let lh = Math.max(18, th * 0.43), rows; if (S.still) for (let n = 6; n; n--) { const room = x1 - x0 - (two ? 8 : 24), of = h => [row(FOR.slice(0, n), h, h * 1.05, th * 0.45), row(FOR.slice(n, n * 2), h, h * 1.05, th * 0.45)], one = of(10); lh = Math.min(th * 0.3, 10 * room / Math.max(one[0].len, one[1].len)); rows = of(lh); if (lh > (n > 5 ? 6.8 : 9.5)) break; }   else rows = [row(FOR, lh, lh * 1.7)];
    if (!S.still && wide && x1 < v.W) { const room = x1 - x0, cut = r => r.at.some(o => o.x - 12 < room && o.x + o.w + 15 > room); for (let i = 1; i < 16 && cut(rows[0]); i++) { const near = [1.7 + i * 0.05, 1.7 - i * 0.05].map(g => row(FOR, lh, lh * g)).find(r => !cut(r)); if (near) rows = [near]; } }
    const len = Math.ceil(rows[0].len * S.dpr) / S.dpr; tape = { x0, x1, lh, rows, len, speed: wide ? 60 : 40, fs, words, two, pad };
  }
  function strapped(h) {
    const { rows, len } = tape; return K.art('end|tape' + [Math.round(h), Math.round(len), Logos.names].join(), len + 2, h, g => { rows[0].at.forEach((o, i) => {
      g.fillStyle = i % 2 ? CREAM2 : CREAM; g.fillRect(o.a, 0, o.b - o.a + 3, h); g.fillStyle = SIDE; g.fillRect(o.a, h - 1.6, o.b - o.a + 3, 1.6); g.fillStyle = rgba + '.13)'; g.fillRect(o.a, 0, 1.1, h - 1.6);
      Logos.draw(g, o.id, o.x, (h - 1.6 - o.z) / 2, o.z, INK); }); });
  }
  function belted(c, q, t) {
    const B = tape, h = L.th, f = L.wide ? seg(q, 0.5, 0.96) : 1, y = L.ty + tapeDown(q), end = lerp(B.x1, B.x0 - 8, S.still ? 1 : f); if (end >= B.x1 - 1 || y > L.H) return;
    c.save(); c.fillStyle = rgba + '.2)'; c.fillRect(end + 2, y + 4, B.x1 - end, h); c.beginPath(); c.rect(end, y, B.x1 - end, h); c.clip();
    if (S.still) { c.fillStyle = CREAM; c.fillRect(end, y, B.x1 - end, h); c.fillStyle = SIDE; c.fillRect(end, y + h - 1.6, B.x1 - end, 1.6); B.rows.forEach((r, j) => { const left = B.x0 + (B.x1 - B.x0 - r.len) / 2; r.at.forEach(o => Logos.draw(c, o.id, left + o.x, y + h * (j ? 0.72 : 0.27) - o.z / 2, o.z, INK)); }); }
    else { const a = strapped(h); let x = end + 8 - ((st.ran % B.len) + B.len) % B.len - B.len; for (; x < B.x1; x += B.len) if (x + B.len + 2 > end) c.drawImage(a, x, y, B.len + 2, h); }
    c.restore(); if (L.wide && !L.rowed) slit(c, B.x1, y, h); label(c, y, h, L.wide ? out(seg(q, 0.42, 0.62)) : 1);
  }
  function label(c, y, h, f) {
    const B = tape, x = L.wide && !L.rowed ? B.pad - B.fs * 0.72 : -8, w = B.x0 - x, o = L.wide ? 5 : 4; c.save(); c.translate(L.wide ? (f - 1) * (B.x0 + 30) : 0, 0); const tag = d => poly(c, [[x, y - o + 1 + d], [x + w, y - o - 1 + d], [x + w - 1, y + h + o - 1 + d], [x, y + h + o + 1 + d]]);
    c.fillStyle = rgba + '.22)'; c.save(); c.translate(3, 0); tag(4); c.fill(); c.restore(); c.fillStyle = '#C9961A'; tag(2); c.fill(); c.fillStyle = YELLOW; tag(0); c.fill();
    const m = y + h / 2; B.words.forEach((s, i) => K.type(c, s, B.pad, m + B.fs * (B.two ? (i ? 0.86 : -0.14) : 0.34), B.fs, { col: INK })); c.restore();
  }
  function slit(c, x, y, h) {
    c.fillStyle = PAPER; c.fillRect(x, y - 2, 6, h + 12); c.fillStyle = rgba + '.2)'; c.fillRect(x - 5, y, 5, h - 1.6); c.strokeStyle = '#3A342B'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x, y + h + 6); c.stroke();
  }
  const tapeDown = q => L.wide ? 0 : st.slack + (S.still ? 0 : (1 - out(seg(q, 0.5, 0.92))) * (L.H - L.ty + 14));
  function foot(c, q) { if (L.wide) return; const y = L.ty + L.th / 2 + tapeDown(q); if (y < L.H) { c.fillStyle = PAPER; c.fillRect(0, y, L.W, L.H - y); } }
  function slacken(t, dt) {
    if (L.wide) { st.slack = 0; return; } if (S.still || t - st.slT > 0.2 || t < st.slT) { const d = $('dock'); st.slT = t; st.slTo = d ? clamp(d.getBoundingClientRect().bottom - S.cv.getBoundingClientRect().top - L.VH, 0, Math.max(0, L.H - L.VH)) : 0; if (st.slack === null || S.still) st.slack = st.slTo; } st.slack += (st.slTo - st.slack) * (1 - Math.exp(-dt * 14));
  }

  function part(b, times, area, gap) {
    const A = area || L.area;
    for (let n = 0; n < times; n++) {
      for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
        const p = b[i], q = b[j], m = p.m + q.m; if (!m) continue; const dx = q.x - p.x, dy = q.y - p.y, ox = p.w + q.w + gap - Math.abs(dx), oy = p.h + q.h + gap - Math.abs(dy); if (ox <= 0 || oy <= 0) continue;
        if (ox < oy) { const s = (dx < 0 ? -1 : 1) * ox * 0.5 / m; p.x -= s * p.m; q.x += s * q.m; } else { const s = (dy < 0 ? -1 : 1) * oy * 0.5 / m; p.y -= s * p.m; q.y += s * q.m; }
      }
      for (const p of b) if (p.m) { for (const o of L.keep) shove(p, o); const e = p.w + (p.e || 0); p.x = clamp(p.x, A.x0 + e, A.x1 - e); p.y = clamp(p.y, A.y0 + p.h, Math.max(A.y0 + p.h, letters(p.x - p.w, p.x + p.w) - p.h)); }
    }
    return b;
  }
  const letters = (a, b) => L.ink.reduce((y, o) => o.x1 > a && o.x0 < b ? Math.min(y, o.y0) : y, L.area.y1);
  function touches(p, o) {
    if (o.rx) { const x = clamp(o.x, p.x - p.w, p.x + p.w), y = clamp(o.y, p.y - p.h, p.y + p.h); return Math.hypot((x - o.x) / o.rx, (y - o.y) / o.ry) < 1; }
    return p.x + p.w > o.x0 && p.x - p.w < o.x1 && p.y + p.h > o.y0 && p.y - p.h < o.y1;
  }
  function shove(p, o) {
    if (!touches(p, o)) return; let l, r, up;
    if (o.rx) { const y = clamp(o.y, p.y - p.h, p.y + p.h), ex = o.rx * Math.sqrt(Math.max(0, 1 - Math.pow((y - o.y) / o.ry, 2))), x = clamp(o.x, p.x - p.w, p.x + p.w), ey = o.ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - o.x) / o.rx, 2))); l = o.x - ex - p.w; r = o.x + ex + p.w; up = o.y - ey - p.h; }
    else { l = o.x0 - p.w; r = o.x1 + p.w; up = o.y0 - p.h; }
    const a = Math.abs(p.x - l), b = Math.abs(p.x - r), d = p.y - up; if (d < Math.min(a, b) && d < 60 && up >= L.area.y0 + p.h) p.y = up; else p.x = a < b ? l : r;
  }
  const LEAST = { c2arr: 0.84, c2x2: 0.86, c2grow: 0.88, third: 0.8, b1: 0.84, c2vid: 0.92, krep: 0.92, won: 0.92, b2: 0.92, b3: 0.92, b4: 0.84 };
  const half = (T, z) => ({ w: (T.w + 5) * z / 2, h: (T.h + 5) * z / 2 });
  function settle() {
    const A = L.area, flank = L.wide || L.squat, P = L.squat ? SQUAT : flank ? WIDE : TALL, span = L.sill - L.low, hit = (p, q, e) => p.w + q.w - e > Math.abs(p.x - q.x) && p.h + q.h - e > Math.abs(p.y - q.y); let b, z = L.z, best = null; const roomy = Math.min(L.W, L.VH) > 620, phone = !L.wide && !roomy; L.free = roomy ? (L.wide ? 1.8 : 1.3) : !phone && L.z < 0.87 && L.W < 375 ? 0.6 : Math.min(1, L.z); L.own = phone ? 0.35 : 1;
    const sizes = []; for (let q = L.z; q > 0.846 && sizes.length < 9; q *= 0.955) sizes.push([q, 0]); sizes.push([0.845, 0], [0.845, 0.4], [0.845, 0.7], [0.845, 1]); if (L.W < 350 || L.short && L.W < 720) sizes.push([0.845, 1.6]);
    search: for (const apart of phone ? [12, 9, 6, 3] : [L.wide ? 2 : 13])  for (const [size, small] of sizes) for (const [down, left, side] of [[0, 0], [0.07, 0], [0.14, 0], [0, 1], [0.07, 1], [0.14, 1]].concat(flank ? [] : [[0, 0, 1], [0, 1, 1]])) {
      z = size; const gap = phone ? apart + 1 : (5 + 2.4 * z) * (roomy ? 1.55 : 1), LOW = { b1: 1, b2: 0.6, b3: 0.3 }, DOWN = { c2arr: 0.17, c2x2: 0.1, c2grow: 0.07, c2vid: 0.05 };
      b = THINGS.map(T => { const [u, w0] = side && PAIR[T.at] || P[T.at], w = w0 + down * (LOW[T.at] || 0) + left * (DOWN[T.at] || 0), q = lerp(1, LEAST[T.at] || 1, small); const o = half(T, z * q); return Object.assign(o, { x: flank ? L.cx + u * (u < 0 ? L.cx - A.x0 : A.x1 - L.cx) : L.cx + u * L.W / 2, y: flank ? lerp(A.y0, L.sill, w) : L.low + w * span, m: 1, q, e: phone && T.w < T.h ? o.h * 0.13 : 0 }); });
      part(b, 220, null, gap); let bad = 0; b.forEach((p, i) => { for (const o of L.keep) if (touches({ x: p.x, y: p.y, w: p.w - 1.5, h: p.h - 1.5 }, o)) bad += 6; for (let j = i + 1; j < b.length; j++) if (hit(p, b[j], -apart)) bad += Math.min(p.w + b[j].w - Math.abs(p.x - b[j].x), p.h + b[j].h - Math.abs(p.y - b[j].y)) + apart; });
      if (!best || apart < best.apart || bad < best.bad - 0.5) best = { bad, b, z, apart }; if (!bad) break search;
    }
    b = best.b; z = best.z; L.bad = best.bad; L.apart = best.apart; if (phone) L.free *= clamp(best.apart / 9, 0.6, 1);
    L.z = z; homes = b.map((p, i) => ({ x: p.x, y: p.y, w: p.w, h: p.h, q: p.q, tilt: (hash(i * 3 + 5) - 0.5) * 0.16, late: touches(p, L.wave), ox: 0, oy: 0, oz: 1, ax: 0, ay: 0, az: 1, go: 0, gv: 0, lean: 0, turn: 0, say: 0, s: i })); let n = 0; for (const p of homes) if (p.late) p.n = n++;
  }

  function hole(c, i, a, turn, dy = 0) {
    const n = 60, at = j => { const th = j / n * TAU, r = a * 1.0014 * (1 + 0.008 * Math.sin(3 * th + i * 2.1 + turn) + 0.005 * Math.sin(5 * th - i * 3.3 - turn * 1.4)); return [L.cx + Math.cos(th) * r, L.cy + Math.sin(th) * r + dy]; }; let p = at(0), q = at(1); c.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); for (let j = 1; j <= n; j++) { p = q; q = at(j + 1); c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath();
  }
  const SHEET = [
    { col: RED, dim: '#A92319', cut: '#FFFFFF' }, { col: GREEN, dim: '#24A55B', cut: '#F08073' }, { col: INDIGO, dim: '#17153C', cut: '#A6F5C8' }, { col: YELLOW, dim: '#C9961A', cut: '#5B55A8' },
  ];
  const deep = { x: 0, y: 0 };
  function rings(c, a, t, turn) {
    const u = L.k, o = Math.max(3, 2.6 * u), e = Math.max(1.4, 0.95 * u);
    for (let i = 0; i < 4; i++) {
      if (a[i] < 1) return; const Q = SHEET[i], tw = (i % 2 ? 1 : -1) * (t * [0.03, 0.045, 0.035, 0.05][i] + turn * 1.6);
      const lies = j => j > 3 ? 0 : L.D[j] * Math.min(1, a[j] / L.R[j]), own = lies(i), inner = i < 3 ? lies(i + 1) : 0; c.save(); c.translate(deep.x * (i - 3), deep.y * (i - 3) + own); c.beginPath(); hole(c, i, a[i], tw); c.fillStyle = Q.cut; c.fill(); c.clip(); c.beginPath(); hole(c, i, a[i], tw, -e); c.fillStyle = Q.dim; c.fill(); c.clip(); c.beginPath(); hole(c, i, a[i], tw, o); c.fillStyle = Q.col; c.fill();
      const r = a[i], wideBand = L.R[i] - (i < 3 ? L.R[i + 1] : 0), band = wideBand - (i < 3 ? L.D[i] - L.D[i + 1] : 0), mid = r - wideBand * 0.5; c.translate(L.cx, L.cy + (inner - own) / 2);
      if (i === 0) { c.beginPath(); const n = 34, q = band * 0.24; for (let j = 0; j < n; j++) { const th = j / n * TAU + tw, X = Math.cos(th), Y = Math.sin(th), m = j % 2 ? 0.55 : 1; c.moveTo(X * (mid - q * m), Y * (mid - q * m)); c.lineTo(X * mid - Y * q * 0.8 * m, Y * mid + X * q * 0.8 * m); c.lineTo(X * (mid + q * m), Y * (mid + q * m)); c.lineTo(X * mid + Y * q * 0.8 * m, Y * mid - X * q * 0.8 * m); c.closePath(); } c.fillStyle = RED2; c.fill(); }
      if (i === 1) {
        c.strokeStyle = '#A9F6CA'; c.lineWidth = Math.max(1.4, u * 0.8); c.setLineDash([5 * u, 5 * u]); c.lineDashOffset = -tw * mid; c.beginPath(); c.arc(0, 0, Math.max(0.1, mid - band * 0.06), 0, TAU); c.stroke(); c.setLineDash([]);
        if (r > L.R[1] * 0.75) { const s = band * 0.021, w = 46 * s, h = 44 * s; for (let j = 0; j < 5; j++) { c.save(); c.rotate(j / 5 * TAU + t * 0.16 + (j % 2) * 0.2 + turn * 2); c.translate(0, -(mid - band * 0.4)); c.drawImage(K.art('end|sc' + j % 3, w, h, g => { g.translate(w / 2, h - 1); g.scale(s, s); scoot(g, ['#FFFFFF', INDIGO, RED][j % 3], [RED, YELLOW, '#FFFFFF'][j % 3]); }), -w / 2, -h, w, h); c.restore(); } }
      }
      if (i === 2) { const n = 30, on = Math.floor(t * 2.6), s = band * 0.13; for (let pass = 0; pass < 3; pass++) { c.beginPath(); for (let j = 0; j < n; j++) { const l = ((j - on) % 5 + 5) % 5; if ((l === 0 ? 0 : l === 1 ? 1 : 2) !== pass) continue; const th = j / n * TAU + tw, X = Math.cos(th) * mid, Y = Math.sin(th) * mid; c.moveTo(X + s, Y); c.arc(X, Y, s, 0, TAU); } c.fillStyle = [WARM, GOLD, '#4A448F'][pass]; c.fill(); } }
      if (i === 3) { const B = L.R[3] * 1.06, z = Math.max(0.2, r / L.R[3]); c.rotate(tw * 0.6); c.scale(z, z); c.drawImage(K.art('end|dots', B * 2, B * 2, g => { g.translate(B, B); g.beginPath(); for (let q = 0; q < 6; q++) { const R = L.R[3] * (1.01 - q * 0.062), n = 60, s = L.R[3] * 0.03 * (1 - q * 0.155); for (let j = 0; j < n; j++) { const th = (j + (q % 2) / 2) / n * TAU, X = Math.cos(th) * R, Y = Math.sin(th) * R; g.moveTo(X + s, Y); g.arc(X, Y, s, 0, TAU); } } fill(g, YELLOW2); }), -B, -B, B * 2, B * 2); }
      c.restore();
    }
  }

  const st = { zoom: 1, placed: 1, t0: null, age: -1, kept: 0, look: null, flash: -99, real: false, shown: false, hx: 0, hy: 0, lt: 0, man: 'land', manT: -9, trick: 0, thud: false, nod: -99, y: null, yT: -9, sel: -1, says: false, words: 0, old: -1, late: false, down: -9, hot: -1, selT: -9, pop: 0, held: false, puff: null, at: '', aim: -99, tapT: -99, tour: -1, next: 0, mineT: -9, jump: -9, ran: 0, slack: null, slT: -99, slTo: 0, gx: 0, gy: 0, vx: 0, vy: 0, back: -99, snap: -99, due: 0, one: false, seen: '' };
  const READY = 0.86, age = t => S.still ? 99 : st.t0 === null ? st.age : t - st.t0;
  const NONE = 'rgba(0,0,0,0)', BARE = Object.assign({}, Gurman.FITS.tee, { top: NONE, top2: NONE }), WAVE = 1.5;
  const FORE = Object.assign({}, BARE, { kind: 'kurta', edge: NONE, scarf: [NONE, NONE, NONE] });
  const T0 = 0.45, RUN = 2.1, BACK = 0.54, OUT = 0.2, AWAY = 0.3, LEAP = 0.72, DOWN = T0 + RUN + LEAP, SHOT = DOWN + 1.05;
  const minds = t => !S.still && !!st.look && t - st.look.t < 3 && !(st.look.finger && st.by === 'tap' && st.sel >= 0);
  function gaze(t, u) {
    if (minds(t)) return [st.look.x, st.look.y, 1]; if (st.says) return [L.cx, L.face, 0];
    if (st.sel >= 0) { const p = spot(st.sel); return [p.x, p.y, 1]; } if (S.still && st.look && t - st.look.t < 2.6) return [st.look.x, st.look.y, 1];
    if (u > T0 && u < T0 + RUN) { const p = hang(u); return [p[0], p[1] + 30, 0.9]; } if (u >= T0 + RUN && u < SHOT + 0.3) return [L.man0.x - 20, L.man0.y - L.man * 0.6, 0.8];
    const n = Math.floor(t / 3.4), q = t - n * 3.4; if (u > SHOT + 1 && q < 1.5 && homes.length) { const p = homes[Math.floor(hash(n) * homes.length)]; return [p.x, p.y, 0.8]; } return null;
  }
  function turnHead(t, u) {
    const g = gaze(t, u), to = d => S.still ? clamp(d / (L.k * 85), -1, 1) : d / Math.hypot(d, L.k * 90), tx = g ? to(g[0] - L.cx) * g[2] : 0.12 * Math.sin(t * 0.6), ty = g ? to(g[1] - L.face) * g[2] : 0, dt = clamp(t - st.lt, 0, 0.1); st.lt = t; if (S.still) { st.hx = st.gx = tx; st.hy = st.gy = ty; return; }
    const k = 1 - Math.exp(-dt * 18), e = Math.exp(-dt * 9); st.gx += (tx - st.gx) * k; st.gy += (ty - st.gy) * k; for (const [h, v, g] of [['hx', 'vx', st.gx], ['hy', 'vy', st.gy]]) { const d = st[h] - g, j = (st[v] + 9 * d) * dt; st[h] = g + (d + j) * e; st[v] = (st[v] - 9 * j) * e; }
  }
  function stance(t, wide, wave, lay) {
    const b = 0.016 * Math.sin(t * 2.1), w = Math.sin(t * 8.6), x = st.hx, head = S.still ? { look: clamp(0.1 + x * 0.66, -0.5, 0.5), ex: x, ey: st.hy } : { look: 0.1 * (1 - Math.abs(x)) + 0.94 * x, nod: 0.8 * st.hy, ex: clamp(1.25 * st.gx - 0.6 * x, -1, 1), ey: st.gy };
    return Gurman.at('idle', t, { bust: true, hip: 0, turn: (S.still ? 0.075 : 0.055) * x + 0.012 * Math.sin(t * 0.9), lean: 0.012 * Math.sin(t * 1.1) + (S.still ? 0 : 0.009 * x), ...head, smile: 0.9, brow: 0.35 * wave + 0.55 * bell(seg(t - st.back, DROP + 0.1, DROP + 1.3)),
      aL: lerp(0.5, 0.9, wide) + b, eL: lerp(-2.2, -2.5 - b, lay), hL: 'flat', aR: lerp(0.55, lerp(0.9 - b, 0.96, wave) + 0.3 * bell(wave), wide), eR: lerp(-2.52 + b, -3.93 + 0.16 * w, wave), fR: 0.78 * bell(seg(wave, 0.16, 1)), wR: wave > 0.45 ? TAU + 0.12 + 0.16 * Math.sin(t * 8.6 - 0.9) : 0, hR: wave > 0.45 ? 'open' : 'flat' });
  }
  const sheets = {};
  function sheet(name, f) {
    const { cx, k, face } = L, d = S.dpr, x = Math.floor((cx - 86 * k) * d) / d, y = Math.floor((face - 58 * k) * d) / d, w = Math.ceil(172 * k * d), h = Math.ceil(172 * k * d); let a = sheets[name]; if (!a) { a = sheets[name] = document.createElement('canvas'); a.g = a.getContext('2d'); }
    if (a.width !== w || a.height !== h) { a.width = w; a.height = h; } const g = a.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(d, 0, 0, d, -x * d, -y * d); f(g); return c => c.drawImage(a, x, y, w / d, h / d);
  }
  const sunk = up => (1 - up * (1.18 - 0.18 * up)) * (SILL - TOP + 12) * L.k;
  const DROP = 0.42;
  function him(c, t, up, grip, a3) {
    if (up <= 0) return; const { cx, cy, k, W, H, face } = L, u = S.still ? -1 : age(t), real = st.real && K.has('me-head.webp'), r = a3 - 0.6;
    if (S.still || lt(t)) turnHead(t, u); const land = u >= 0 && !S.still ? Math.exp(-6 * u) * Math.sin(13 * u) : 0, gone = S.still || real ? 9 : Math.max(0, t - st.back), rise = sunk(up) - land * 4.5 * k + (gone < 2 ? sunk(back(seg(gone, DROP, DROP + 0.5), 1.2)) : 0), Y = face - Gurman.face.y * k + rise, wave = S.still ? 0 : 1 - smooth(seg(u, WAVE, WAVE + 0.4)), q = real ? null : stance(t, smooth(seg(grip *= smooth(seg(gone, DROP + 0.36, DROP + 0.88)), 0, 0.6)), wave, smooth(seg(grip, 0.3, 1)));
    const window_ = () => { c.beginPath(); c.moveTo(-60, -60); c.lineTo(W + 60, -60); c.lineTo(W + 60, cy); c.lineTo(cx + r, cy); c.arc(cx, cy, Math.max(0.1, r), 0, PI); c.lineTo(-60, cy); c.closePath(); };
    const man = real || gone < DROP ? null : sheet('man', g => K.me(g, cx, Y, 300 * k, q, t, 'tee')); c.save(); window_(); c.clip(); if (real) photo(c, t, rise); else if (man) man(c); else { const f = gone / DROP; photo(c, t, sunk(1 - f * f * (1.7 * f - 0.7))); } c.restore();
    if (real || grip <= 0) return;
    const arms = (inn, f) => { const e = Math.max(0.1, r - inn); c.save(); c.beginPath(); c.rect(-W, -H, W * 3, H * 3); c.moveTo(cx + e, cy); c.arc(cx, cy, e, 0, TAU); c.clip('evenodd'); if (grip < 1) { c.beginPath(); c.arc(cx, cy, r + out(seg(grip, 0, 0.26)) * 90 * k, 0, TAU); c.clip(); } f(); c.restore(); };
    const bone = s => { const a = s < 0 ? q.aL : q.aR, e = s < 0 ? q.eL : q.eR, n = 45 * (1 - 0.36 * smooth((-e - 2.05) / 0.55)), x = cx + s * 35.4 * k, y = Y - 214.6 * k, ex = x + s * Math.sin(a) * n * k, ey = y + Math.cos(a) * n * k; return [x, y, ex, ey, ex + s * Math.sin(a + e) * 58 * k, ey + Math.cos(a + e) * 58 * k]; }, A = bone(-1), B = bone(1);
    arms(-0.6, () => { c.strokeStyle = rgba + '.26)'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 13 * k; c.beginPath(); for (const p of [A, B]) { c.moveTo(p[0], p[1] + 4 * k); c.lineTo(p[2], p[3] + 4 * k); c.lineTo(p[4], p[5] + 4 * k); } c.stroke(); });
    const bare = sheet('arms', g => K.me(g, cx, Y, 300 * k, q, t, BARE)); arms(2, () => bare(c));
    arms(4.5, () => {
      const m = c.getTransform(); c.translate(cx, Y); c.scale(k, k); c.rotate(q.lean); c.scale(q.sx, q.sy); c.beginPath();
      for (const i of [-1, 1]) { const a = i < 0 ? q.aL : q.aR, e = i < 0 ? q.eL : q.eR, n = 45 * (1 - 0.36 * smooth((-e - 2.05) / 0.55)), dx = i * Math.sin(a), dy = Math.cos(a), x = i * 35.4, y = -214.6, x1 = x + dx * n * 0.645, y1 = y + dy * n * 0.645; c.moveTo(x + dy * 10.85, y - dx * 10.85); c.lineTo(x1 + dy * 10.3, y1 - dx * 10.3); c.lineTo(x1 - dy * 10.3, y1 + dx * 10.3); c.lineTo(x - dy * 10.85, y + dx * 10.85); c.closePath(); c.moveTo(x + 10.85, y); c.arc(x, y, 10.85, 0, TAU); }
      c.setTransform(m); c.clip(); man(c);
    });
    if (wave > 0 && wave < 0.95 && grip > 0.3) {
      const a = q.aR, n = 45 * (1 - 0.36 * smooth((-q.eR - 2.05) / 0.55)), l = 43 * (1 - 0.55 * q.fR), dx = Math.sin(a + q.eR), dy = Math.cos(a + q.eR), h = Math.max(2.8, l * Math.max(1 - smooth(seg(wave, 0, 0.3)), smooth(seg(wave, 0.7, 0.95)))), x = 35.4 + Math.sin(a) * n, y = -214.6 + Math.cos(a) * n, x0 = x + dx * h, y0 = y + dy * h, x1 = x + dx * (l + 2), y1 = y + dy * (l + 2);
      const fore = sheet('fore', g => K.me(g, cx, Y, 300 * k, q, t, FORE)); c.save(); const m = c.getTransform(); c.translate(cx, Y); c.scale(k, k); c.rotate(q.lean); c.scale(q.sx, q.sy); c.beginPath(); c.moveTo(x0 + dy * 7.6, y0 - dx * 7.6); c.lineTo(x1 + dy * 6, y1 - dx * 6); c.lineTo(x1 - dy * 6, y1 + dx * 6); c.lineTo(x0 - dy * 7.6, y0 + dx * 7.6); c.closePath(); c.setTransform(m); c.clip(); fore(c); c.restore();
    }
  }
  const lt = t => t !== st.lt;
  const FACE = { x: 356, y: 233, w: 725, h: 640 }, has = () => K.has('me-head.webp');
  function photo(c, t, rise) {
    const s = 0.1985 * L.k, m = 5, w = FACE.w * s + m * 2, h = FACE.h * s + m * 2, a = K.art('end|me' + Math.round(s * 1e4), w, h, g => {
      const im = K.pics['me-head.webp'].pic, pw = g.canvas.width, ph = g.canvas.height, d = pw / w, q = document.createElement('canvas'); q.width = pw; q.height = ph; const p = q.getContext('2d'); p.drawImage(im, m * d, m * d, FACE.w * s * d, FACE.h * s * d); p.globalCompositeOperation = 'source-in'; p.fillStyle = CREAM; p.fillRect(0, 0, pw, ph);
      g.setTransform(1, 0, 0, 1, 0, 0); const e = clamp(L.k * 1.15, 2, 4.5) * d; for (let i = 0; i < 32; i++) g.drawImage(q, Math.cos(i / 32 * TAU) * e, Math.sin(i / 32 * TAU) * e); g.drawImage(im, m * d, m * d, FACE.w * s * d, FACE.h * s * d);
    }); if (!c) return; const x = L.cx, y = L.sill + 4 * L.k; c.save(); c.translate(x, y + rise); c.rotate(0.010 * Math.sin(t * 1.1)); const z = 1 + 0.004 * Math.sin(t * 2.1); c.scale(z, z); c.translate(-x, -y); c.drawImage(a, x - FACE.x * s - m, L.face - 2 * L.k - FACE.y * s - m, w, h); c.restore();
  }
  function flash(c, t) {
    const f = t - st.flash; if (S.still || f < 0 || f > 0.55) return; c.globalAlpha = f < 0.05 ? f / 0.05 : f < 0.1 ? 1 : Math.pow(1 - (f - 0.1) / 0.45, 1.6); c.fillStyle = '#FFFEFA'; c.fillRect(0, 0, L.W, L.H); c.globalAlpha = 1;
  }

  function floor(t) {
    if (!L.wide || L.rowed) return st.y = L.man0.y + (st.slack || 0); if (S.still || st.y === null || t - st.yT > 0.3 || t < st.yT) { st.yT = t; const b = $('book'), d = $('dock'); st.y = L.bookY; if (b && b.offsetHeight && document.documentElement.dataset.w === 'contact' && d.classList.contains('on')) { const y = d.getBoundingClientRect().top + b.offsetTop - S.cv.getBoundingClientRect().top; if (y < L.bookY + 160) st.y = Math.min(y, L.H); } } return st.y;
  }
  function pen(c, x, y, a, h, rim) {
    c.save(); c.translate(x, y); c.rotate(a); const w = h * 0.2, tip = () => poly(c, [[-w * 0.2, 0], [w * 0.2, 0], [w * 0.42, -h * 0.2], [-w * 0.42, -h * 0.2]]), body = () => K.box(c, -w / 2, -h * 1.12, w, h * 0.94, w * 0.22);
    if (rim) { c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = CREAM; c.lineWidth = Math.max(3.4, w * 0.36); for (const f of [tip, body]) { f(); c.fill(); c.stroke(); } } else { c.fillStyle = INK; tip(); c.fill(); body(); c.fill(); c.fillStyle = YELLOW; c.fillRect(-w / 2, -h * 0.82, w, h * 0.34); } c.restore();
  }
  const NIB = { beginPath() {}, moveTo() {}, lineTo() {} }, LONG = 1.12, STEPS = 80;
  function plan() {
    const R = ink.runs, n = R.length, j = R.findIndex(r => r.row), end = R[n - 3].to, key = ink.at = [[0, 0]], first = j > 0 ? R[j - 1].to : end, all = j > 0 ? first + end - R[j].from : end, a = j > 0 ? (RUN - BACK) * first / all : RUN;
    if (j > 0) key.push([a, first], [a + BACK, R[j].from]); key.push([RUN, end], [RUN + LEAP * 0.62, R[n - 2].from], [RUN + LEAP * 0.93, R[n - 2].to], [RUN + LEAP, R[n - 1].from], [RUN + LEAP + 0.05, ink.len]);
    ink.ways = (j > 0 ? [[0, a, 0], [a + BACK, RUN, 1]] : [[0, RUN, 0]]).map(([t0, t1, row]) => {
      const h = L.run, X = [], B = [], P = [0]; for (let i = 0; i <= STEPS; i++) X.push(trace(NIB, along(lerp(t0, t1, i / STEPS)))[0]); const go = (X[STEPS] - X[0]) / STEPS, at = i => i < 0 ? X[0] + (row ? go * i : 0) : i > STEPS ? X[STEPS] + go * (i - STEPS) : X[i];
      for (let i = 0; i <= STEPS; i++) { let q = 0, m = 0; for (let g = -11; g <= 11; g++) { const w = 1 + Math.cos(g / 12 * PI); q += w * at(i + g); m += w; } const x = Math.max(q / m + h * 0.74, X[i] + h * 0.42); B.push(i ? Math.max(B[i - 1], x) : x); }
      const v = (B[STEPS] - B[0]) / (t1 - t0), step = Math.max(h * 0.44, v / 7.2); for (let i = 1; i <= STEPS; i++) P.push(P[i - 1] + (B[i] - B[i - 1]) / step * PI); return { t0, t1, row, B, P, v, step };
    });
  }
  const along = e => { const k = ink.at; let i = 1; while (i < k.length - 1 && k[i][0] < e) i++; return lerp(k[i - 1][1], k[i][1], seg(e, k[i - 1][0], k[i][0])); };
  const wrote = u => along(u - T0) / ink.len;
  function hang(u) { return trace(NIB, clamp(wrote(u), 0, 1) * ink.len) || ink.runs[0].pts[0]; }
  const RIM = { c: null, e: 0, mute: false, save() { this.c.save(); }, restore() { this.mute = false; this.c.restore(); }, translate(x, y) { this.c.translate(x, y); }, rotate(a) { this.c.rotate(a); }, scale(x, y) { this.c.scale(x, y); }, beginPath() { this.c.beginPath(); }, closePath() { this.c.closePath(); }, moveTo(x, y) { this.c.moveTo(x, y); }, lineTo(x, y) { this.c.lineTo(x, y); }, quadraticCurveTo(a, b, x, y) { this.c.quadraticCurveTo(a, b, x, y); }, arc(...a) { this.c.arc(...a); }, ellipse(...a) { this.c.ellipse(...a); }, clip() { this.mute = true; }, stroke() { this.c.stroke(); }, fill(p) { if (this.mute) return; this.c.lineWidth = this.e * 2; if (p) { this.c.fill(p); this.c.stroke(p); } else { this.c.fill(); this.c.stroke(); } }, set lineWidth(w) { this.c.lineWidth = w + this.e * 2; }, set strokeStyle(v) {}, set fillStyle(v) {}, set lineCap(v) { this.c.lineCap = v; }, set lineJoin(v) { this.c.lineJoin = v; } };
  function folk(c, x, y, h, q, dir, under) {
    const s = h / 300, d = Math.abs(dir) < 0.12 ? (dir < 0 ? -0.12 : 0.12) : dir; if (under) under(true);
    c.save(); c.translate(x, y); c.scale(s * d, s); RIM.c = c; RIM.e = Math.max(1.7, h * 0.036) / s; c.fillStyle = c.strokeStyle = CREAM; c.save(); Hero.draw(RIM, q, S.HOTPAL); c.restore(); RIM.mute = false; c.restore();
    if (under) under(false); c.save(); c.translate(x, y); c.scale(s * d, s); Hero.draw(c, q, S.HOTPAL); c.restore();
  }
  const MOVES = Object.assign({}, Hero.moves, { point: { d: 1.7, f: u => Hero.mix(Hero.pose({}), Hero.pose({ aN: 2.1, eN: 0.1 + 0.12 * Math.sin(u * 22), aF: -0.5, eF: 0.9, lean: -0.05, hip: 3, head: -0.16, smile: 1 }), smooth(seg(Math.min(u, 1 - u), 0, 0.16))) } });
  const act = (move, t) => { const M = MOVES[move] || MOVES.idle; return M.d && t >= M.d ? MOVES.idle.f(0, t) : M.f(M.d ? clamp(t / M.d, 0, 1) : 0, t); };
  const shoulder = q => [86 * Math.sin(q.lean), q.hip - 118 - 86 * Math.cos(q.lean) + q.y];
  function bend(q, n, e, x, y) {
    const s = shoulder(q), X = x - s[0], Y = y - s[1], co = Math.cos(q.lean), si = Math.sin(q.lean), b = 2 * Math.acos(clamp(Math.hypot(X, Y) / 98, 0.05, 1)); q[n] = Math.atan2(X * co + Y * si, Y * co - X * si) - b / 2; q[e] = b;
  }
  function grab(q, X, Y, up) {
    const s = shoulder(q), D = Math.hypot(X - s[0], Y - s[1]) || 1, r = clamp(Math.max(58, D - 310), 14, 90), G = up ? [s[0] + 30, s[1] + 54] : [s[0] + (X - s[0]) / D * r, s[1] + (Y - s[1]) / D * r], d = Math.hypot(X - G[0], Y - G[1]) || 1;
    bend(q, 'aN', 'eN', G[0], G[1]); bend(q, 'aF', 'eF', G[0] + (X - G[0]) / d * 24, G[1] + (Y - G[1]) / d * 24); return G;
  }
  function hold(m) {
    const s = m.h / 300, G = grab(m.q, (m.tip[0] - m.x) / (s * m.dir), (m.tip[1] - m.y) / s, m.up), x = m.x + G[0] * s * m.dir, y = m.y + G[1] * s; return [Math.atan2(x - m.tip[0], m.tip[1] - y), x, y];
  }
  function crew(c, m) { if (!m) return; const a = hold(m)[0]; folk(c, m.x, m.y, m.h, m.q, m.dir, rim => pen(c, m.tip[0], m.tip[1], a, m.h * LONG, rim)); }
  function onWay(w, e) {
    if (e > w.t1) { const g = e - w.t1, d = w.v * g + Math.max(0, L.W + L.run * 0.6 - w.B[STEPS] - w.v * OUT) * Math.pow(g / OUT, 2), x = w.B[STEPS] + d; return { x, y: ink.ground(x, w.row), p: w.P[STEPS] + d / w.step * PI, k: 1.15 }; }
    if (e < w.t0) { const g = w.t0 - e, T = BACK - OUT - 0.03, d = w.v * g + Math.max(0, w.B[0] + L.run * 0.6 - w.v * T) * Math.pow(g / T, 2), x = w.B[0] - d; return { x, y: ink.ground(x, w.row), p: -d / w.step * PI, k: 1.15 }; }
    const i = (e - w.t0) / (w.t1 - w.t0) * STEPS, a = Math.min(STEPS - 1, Math.floor(i)), g = l => lerp(l[a], l[a + 1], i - a), x = g(w.B); return { x, y: ink.ground(x, w.row), p: g(w.P), k: clamp((w.B[a + 1] - w.B[a]) * STEPS / (w.t1 - w.t0) / w.v, 0, 1.3) };
  }
  function state(u) {
    const e = u - T0, h = L.run, W1 = ink.ways[0], W2 = ink.ways[ink.ways.length - 1], R = ink.runs;
    const run = (w, e, tip) => { const o = onWay(w, clamp(e, 0, 9)), a = Math.cos(o.p), b = Math.sin(o.p), k = Math.min(1, o.k * 1.25); return { x: o.x, y: o.y, h, dir: 1, tip, q: Hero.pose({ nx: 8 + 36 * a * k, ny: -34 * Math.max(0, -b) * k, fx: 2 - 36 * a * k, fy: -34 * Math.max(0, b) * k, y: -9 * Math.abs(a) * k, hip: 5 + 5 * (1 - k), lean: 0.05 + 0.3 * Math.min(1.1, o.k), head: -0.14, smile: 1 }) }; };
    const drag = (w, e, t) => { const p = trace(NIB, along(t)), o = onWay(w, e), b = onWay(w, t); return run(w, e, [p[0] + o.x - b.x, p[1] + o.y - b.y - h * 0.16 * smooth(seg(Math.abs(e - t), 0, 0.07))]); };
    if (e <= 0) { const m = run(W1, 0, R[0].pts[0]), k = smooth(seg(e, -0.3, -0.08)) * (1 - seg(e, -0.05, 0)); m.q.hip += 20 * k; m.q.lean -= 0.22 * k; m.q.nx = 20; m.q.fx = -16; return m; }
    if (e <= W1.t1) return run(W1, e, trace(NIB, along(e))); if (e < W2.t0) return e < W1.t1 + OUT ? drag(W1, e, W1.t1) : drag(W2, e, W2.t0); if (e <= RUN) return run(W2, e, trace(NIB, along(e)));
    if (e < RUN + AWAY) return e < RUN + OUT ? drag(W2, e, RUN) : null;
    const H = L.man, n = R.length, top = R[n - 2].pts[0], y1 = L.floor || L.man0.y, y0 = Math.min(y1 - H * 0.2, top[1] + H * 1.4), x0 = top[0] + H * 0.26, g = clamp((e - RUN - AWAY) / (LEAP - AWAY), 0, 1), g0 = (LEAP * 0.62 - AWAY) / (LEAP - AWAY), fall = g => y0 + Math.pow((g - 0.3) / 0.7, 2) * (y1 - y0);
    const x = g < g0 ? lerp(L.W + H * 0.6, x0, out(g / g0)) : lerp(x0, L.man0.x, smooth(seg(g, g0, 1))), y = fall(g);
    return { x, y, h: H, dir: -1, up: 1, tip: g < g0 ? [top[0] + x - x0, top[1] + y - fall(g0)] : trace(NIB, along(e)), q: Hero.mix(Hero.pose({ hip: 6, nx: 22, fx: -18, smile: 1, lean: -0.04, head: -0.2 }), Hero.pose({ hip: 0, nx: 32, ny: -30, fx: -20, fy: -54, smile: 1, lean: 0.12, head: -0.24 }), 1 - smooth(seg(g, 0.7, 1))) };
  }
  function camera(c, x, y, h, lift, t, z, from, f) {
    const s = h / 300, X = lerp(40, 84, lift), Y = lerp(-150, -262, lift), q = Hero.pose({ aN: lerp(0.3, 1.36, lift), eN: lerp(0.5, 0.95, lift), aF: lerp(-0.1, 1.3, lift), eF: lerp(0.4, 1, lift), smile: 0.6, hip: 3 + 2 * Math.sin(t * 2.4), lean: 0.05 * lift }); folk(c, x, y, h, from ? Hero.mix(from, q, f) : q, -1); if (z < 0.05) return;
    c.save(); c.translate(x, y); c.scale(-s, s); c.translate(X, Y); c.scale(z, z); c.fillStyle = INK; K.box(c, -30, -22, 58, 44, 8); c.fill(); c.fillRect(-16, -32, 24, 14); c.fillStyle = CREAM; c.beginPath(); c.arc(28, 1, 15, 0, TAU); c.fill(); c.fillStyle = SKYB; c.beginPath(); c.arc(29, 1, 9, 0, TAU); c.fill(); c.fillStyle = YELLOW; c.fillRect(-26, -16, 10, 6); c.restore();
  }
  const sky = (x, w) => { let y = 0; for (const q of ink.runs) for (const m of q.pts) if (Math.abs(m[0] - x) < w) y = Math.max(y, m[1]); return y; };
  function star(c, x, y, r, n, inner, turn) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * PI + turn, q = r * (i % 2 ? inner : 1 - 0.18 * hash(i * 3 + n)); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
  function customer(c, t, come) {
    if (come <= 0) return; const h = L.man, u = age(t), x = L.man0.x, y = L.floor = floor(t), b = u - DOWN;
    if (b < 0) {
      const m = state(u); if (!m || come >= 1) return void crew(c, m); const f = out(come), X = m.x, Y = m.y - m.h * 0.5, z = lerp(0.4, 1, f);
      c.save(); c.translate(lerp(L.cx + st.pan, X, f), lerp(L.cy, Y, f) - bell(come) * L.VH * 0.1 * smooth(seg(Math.abs(X - L.cx) / L.R[0], 0.3, 0.6)));  c.rotate((f - 1) * 5.6); c.scale(z, z); c.translate(-X, -Y); crew(c, m); c.restore(); return;
    }
    if (come < 1 && !S.still) { const f = smooth(come); return folk(c, lerp(L.cx + st.pan, x, f), lerp(L.cy + h * 0.2, y, f) - bell(come) * h * 1.5, h * lerp(0.25, 1, f), act('flip', (1 - come) * 0.85), 1); }
    if (!st.thud && !S.still) { st.thud = true; const q = L.wide && !L.rowed && $('book'); if (q && u < 60) { q.classList.remove('bump'); void q.offsetWidth; q.classList.add('bump'); setTimeout(() => q.classList.remove('bump'), 500); } }
    const LET = 0.08, landing = b => Hero.pose({ hip: 6 + 36 * bell(seg(b, 0, 0.26)), nx: 22, fx: -18, smile: 1, lean: -0.04 + 0.12 * bell(seg(b, 0, 0.26)), head: -0.2, sx: 1 + 0.09 * bell(seg(b, 0, 0.2)), sy: 1 - 0.1 * bell(seg(b, 0, 0.2)) }), R = ink.runs, dot = R[R.length - 1].pts[0];
    if (!S.still && b < 1.1 && b >= LET) {
      const [a, X, Y] = hold({ x, y, h, dir: -1, up: 1, q: landing(LET), tip: dot }), P = h * LONG, e = b - LET, a1 = a + e * 11, px = dot[0] + Math.sin(a) * P * 0.55 + e * 4.2 * h, py = dot[1] - Math.cos(a) * P * 0.55 - e * 1.5 * h + e * e * 13 * h;
      if (px < L.W + P && py < L.H + P) for (const rim of [true, false]) pen(c, px - Math.sin(a1) * P * 0.55, py + Math.cos(a1) * P * 0.55, a1, P, rim);
    }
    if (!S.still && b < 0.36) {
      const q = landing(b); st.man = 'wave'; st.manT = t; const m = { x, y, h, dir: -1, up: 1, q, tip: dot }; if (b < LET) return void crew(c, m); hold(m); return folk(c, x, y, h, Hero.mix(q, Hero.pose({ aN: 0.3, eN: 0.5, aF: -0.1, eF: 0.4, smile: 0.6, hip: 3 }), smooth(seg(b, LET, 0.36))), -1);
    }
    const p = t - st.snap; if (!S.still && p > -0.95 && p < 0.7) {
      const lift = smooth(seg(p, -0.63, -0.3)) * (1 - smooth(seg(p, 0.4, 0.7))), z = smooth(seg(p, -0.69, -0.55)) * (1 - smooth(seg(p, 0.55, 0.7))); if (p > 0 && p < 0.3) { c.fillStyle = '#FFFFFF'; star(c, x - h * 0.34, y - h * 0.86, h * 0.75 * bell(p / 0.3 * 0.7 + 0.3), 9, 0.4, 0.2); c.fill(); } if (p < -0.63) return void camera(c, x, y, h, lift, t, z, act(st.man, t - st.manT), smooth(seg(p, -0.95, -0.66))); camera(c, x, y, h, lift, t, z); st.man = y - h * 1.5 < sky(x, h * 0.45) ? 'wave' : 'tada'; st.manT = t; return;
    }
    const M = MOVES[st.man], since = t - st.manT; if (!S.still && since > (M && M.d || 0) + 2.6) { st.man = ['wave', 'look', 'wave', 'wrist'][st.trick++ % 4]; st.manT = t; }
    folk(c, x, y, h, S.still ? act('wave', 0.6) : act(st.man, since), -1);
  }

  function missile(c, x, y, h, a) {
    if (marks.missile) return marks.missile(c, x, y, h, a); c.save(); c.translate(x, y); c.rotate(a); c.scale(h / 100, h / 100);
    for (const s of [-1, 1]) { poly(c, [[s * 12, 18], [s * 30, 46], [s * 12, 40]]); fill(c, '#A92319'); } path(c, q => { q.moveTo(0, -52); q.bezierCurveTo(16, -36, 17, -10, 15, 42); q.lineTo(-15, 42); q.bezierCurveTo(-17, -10, -16, -36, 0, -52); q.closePath(); }); fill(c, CREAM); c.save(); c.clip(); c.fillStyle = RED; c.fillRect(-30, -56, 60, 30); c.fillRect(-30, 30, 60, 6); c.fillStyle = 'rgba(21,12,4,.12)'; c.fillRect(4, -60, 30, 110); c.restore(); path(c, disc(0, -8, 7)); fill(c, INDIGO); c.restore();
  }
  const Q = { climb: 0.2, tear: [0.2, 0.68], holes: [[0.26, 0.76], [0.33, 0.84], [0.4, 0.92], [0.47, 1]], him: [0.5, 0.9], grip: [0.885, 1], man: [0.43, 0.84], fly: [0.26, 0.03, 0.42] };
  const rise = q => 1 + 0.95 * Math.pow(clamp(q / 0.42, 0, 1), 1.15), near = q => 1 + 0.42 * (1 - seg(q, Q.climb, 1));
  const pan = q => (L.bx - L.cx) * (1 - smooth(seg(q, 0.36, 0.75)));
  function climbAt(u) {
    const p = marks.ship && marks.ship.x > 0 ? marks.ship : { x: L.W / 2 + L.k * 30, y: L.VH * 0.7 }, x = Math.min(p.x, L.W + L.man * 0.4), e = u * (0.6 + 0.4 * u), qx = x + (x - L.bx) * 0.08, qy = lerp(p.y, L.cy, 0.64), f = 1 - e;
    return [f * f * x + 2 * f * e * qx + e * e * L.bx, f * f * p.y + 2 * f * e * qy + e * e * L.cy];
  }
  function torn(c, r, grow, turn) { const n = 44; for (let j = 0; j < n; j++) { const th = (j + 0.5 * hash(j * 5)) / n * TAU + turn, q = r * (1 + (j % 2 ? -0.05 : 0.04) + 0.09 * (hash(j * 3 + 1) - 0.5)) + grow, x = L.bx + Math.cos(th) * q, y = L.cy + Math.sin(th) * q; if (j) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); }
  const FLAPS = [0.25, 1.1, 1.75, 2.6, 3.3, 4.05, 4.75, 5.55];
  function night(c, q, t, A) {
    const { W, H, VH, bx: cx, cy } = L, man = L.man * (L.wide ? 1.65 : 1.1), z = rise(q); c.save(); c.translate(W / 2, 0); c.scale(z, z); c.translate(-W / 2, 0); marks.taken = true;  A(c); marks.taken = false; c.restore();
    const u = seg(q, 0, Q.climb), S0 = Math.min(W, VH); if (q < Q.climb + 0.14) {
      const [gx, gy] = climbAt(u), far = Math.max(W * 0.5, S0 * 0.62) * 1.5; c.fillStyle = 'rgba(122,142,255,' + 0.15 * (1 - smooth(seg(q, Q.climb + 0.02, Q.climb + 0.13))) + ')'; for (const g of [1, 0.66, 0.36]) { c.beginPath(); c.arc(gx, gy, Math.max(0.1, far * g * Math.pow(u, 0.8) * (1 + 0.02 * Math.sin(q * 190 + g * 9))), 0, TAU); c.fill(); }
      for (let j = 0; j < 14; j++) { const b = j / 14, age = q / Q.climb - b; if (age <= 0.03) continue; const f = z / rise(b * Q.climb), [x0, y0] = climbAt(b), r = man * (L.wide ? 0.3 : 0.44) * smooth(age / 0.35) * (1 - smooth(seg(age, 0.45, 1.3))) * (0.7 + 0.6 * hash(j)) * f; if (r < 0.5) continue; c.fillStyle = j % 3 ? '#E8E0D0' : '#CFC4DC'; c.beginPath(); c.arc(W / 2 + (x0 - W / 2) * f + (hash(j * 3) - 0.5) * r, y0 * f + (hash(j * 7) - 0.5) * r, r, 0, TAU); c.fill(); }
      const gone = smooth(seg(q, Q.climb, Q.climb + 0.06));  if (gone < 1) { const n = Math.min(u, 0.96), [x, y] = climbAt(u), [xa, ya] = climbAt(n), [x1, y1] = climbAt(n + 0.04), a = Math.atan2(x1 - xa, ya - y1 || 1), h0 = marks.rider && marks.ship && marks.ship.h || man * 0.95, h = (1 - gone) * (L.wide ? lerp(h0, Math.max(h0 * 1.15, man * 2.1), u * u) : lerp(h0, Math.max(h0 * 1.15, man * 3), Math.pow(u, 1.25))), w = h * 0.1, e = h * (0.66 + 0.12 * Math.sin(q * 240));
        c.save(); c.translate(x, y); c.rotate(a); for (const [col, g] of [[YELLOW, 1], [CREAM, 0.55]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-w * g, h * 0.36); c.quadraticCurveTo(-w * 1.9 * g, h * 0.36 + e * 0.5 * g, 0, h * 0.36 + e * g); c.quadraticCurveTo(w * 1.9 * g, h * 0.36 + e * 0.5 * g, w * g, h * 0.36); c.closePath(); c.fill(); } c.restore(); missile(c, x, y, h, a); if (marks.rider) marks.rider(c, x, y, h, a);  }
    }
    if (q > Q.climb - 0.01) { const b = seg(q, Q.climb - 0.01, Q.climb + 0.13); c.fillStyle = CREAM; star(c, cx, cy, S0 * 0.5 * out(b), 13, 0.62, 0.1); c.fill(); c.fillStyle = YELLOW; star(c, cx, cy, S0 * 0.38 * out(b), 13, 0.6, 0.22); c.fill(); }
  }
  function scraps(c, q) {
    const u = seg(q, Q.climb, 0.86); if (u <= 0 || u >= 1) return; const R = Math.max(L.W, L.VH) * 0.85, cols = [RED, GREEN, INDIGO, YELLOW, CREAM, PINK];
    for (let i = 0; i < 26; i++) { const th = i / 26 * TAU + hash(i) * 0.5, d = R * (0.35 + 0.75 * hash(i * 7 + 2)) * out(u), x = L.bx + Math.cos(th) * d, y = L.cy + Math.sin(th) * d * 0.9 + u * u * L.VH * 0.45, s = L.man * (0.1 + 0.13 * hash(i * 3)) * (1 - 0.4 * u), a = u * (4 + 6 * hash(i * 9)) * (i % 2 ? 1 : -1), f = Math.cos(u * 14 + i); c.save(); c.translate(x, y); c.rotate(a); c.scale(1, f || 0.05); c.fillStyle = cols[i % 6]; poly(c, i % 3 ? [[-s, -s * 0.7], [s * 0.8, -s], [s, s * 0.8], [-s * 0.7, s]] : [[-s, s * 0.8], [0, -s], [s, s * 0.7]]); c.fill(); c.restore(); }
  }

  function name(c, q) {
    if (S.still || q >= IN / ALL / L.calm || q < 0.24) return; const h = beat.el && beat.el.querySelector('.line'); if (!L.name) L.name = h ? K.spots(h, /\S/gu) : []; const N = L.name, sx = L.bx, sy = L.cy;
    N.forEach((p, i) => {
      const a = 0.25 + i * 0.012, f = seg(q, a, a + 0.36); if (f <= 0) return; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; if (f >= 1) { c.font = p.f; c.fillStyle = p.col; c.fillText(p.s, p.x, p.y); return; }
      const e = back(f, 1.05), far = 1 - f, X = p.x + p.w / 2, Y = p.y - p.z * 0.33, dx = X - sx, dy = Y - sy, s = L.wide ? (p.y > N[0].y + 9 ? -1 : 1) : -clamp(dx / L.W * 2, -1, 1) , w0 = L.wide ? 0.19 : 0.13, x = sx + dx * e - dy * bell(f) * w0 * s, y = sy + dy * e + dx * bell(f) * w0 * s, z = lerp(0.22, 1, smooth(f * 1.2)), r = far * far * 2.9 * s, m = 9, w = p.w + m * 2, tall = p.z * 1.3 + m * 2, up = far * 30;
      const cut = (key, col, rim) => K.art('end|abc' + p.s + Math.round(p.z * 4) + key, w, tall, g => { g.font = p.f; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = col; if (rim) { g.lineWidth = rim * 2; g.strokeText(p.s, m, m + p.z); } g.fillText(p.s, m, m + p.z); }), rim = clamp(p.z * 0.045, 2.4, 6);
      const put = (im, ox, oy, al) => { c.save(); c.globalAlpha = al; c.translate(x + ox, y + oy); c.rotate(r); c.scale(z, z); c.drawImage(im, -p.w / 2 - m, -(p.z - p.z * 0.33) - m, w, tall); c.restore(); }; put(cut('s', INK, rim), up * 0.35, up, 0.2 * Math.min(1, far * 5)); put(cut('r', CREAM, rim), 0, 0, Math.min(1, far * 6)); put(cut('i', INK), 0, 0, 1);
    });
  }

  function flight(i, q, u) {
    const p = homes[i], a = Q.fly[0] + i * Q.fly[1], f = seg(q, a, a + Q.fly[2]); if (!p.late || S.still) return f;
    return Math.min(f, clamp((u - WAVE + 0.1 - p.n * 0.17) / 0.8, 0, 1));
  }
  function spot(i) { return { x: homes[i].x + homes[i].ox, y: homes[i].y + homes[i].oy }; }
  function air(i, t, still) {
    const p = homes[i], d = L.free, wind = Math.sin(t * 0.8 - p.x / L.W * 2.4), bob = lerp(Math.sin(t * 1.45 - p.y / L.VH * 2.6 + p.x / L.W * 1.2), Math.sin(t * (1.25 + 0.45 * hash(i)) + i * 2.3), L.own), sway = lerp(Math.sin(t * 0.95 - p.y / L.VH * 2.2), Math.sin(t * (0.8 + 0.35 * hash(i + 9)) + i * 1.7), L.own);
    let x = p.x + p.ox - deep.x * 3.4 * still + (sway * 1.9 + wind * 2) * d * still, y = p.y + p.oy - deep.y * 3.4 * still + (bob * 3.5 + Math.sin(t * 0.4) * 1.2) * d * still, r = p.tilt * Math.min(1, still + (S.still ? 1 : 0)) + (0.06 * sway + 0.045 * wind) * still;
    if (st.puff) { const e = t - st.puff.t, dx = p.x - st.puff.x, dy = p.y - st.puff.y, m = Math.hypot(dx, dy) || 1, k = e < 0 || e > 2.6 ? 0 : still * 9 * (st.puff.k ? 0.55 * L.k / 2.2 : Math.exp(-m / 95)) * Math.exp(-e * 1.9) * Math.sin(e * 6.5); x += dx / m * k; y += dy / m * k; r += k * 0.02 * (dx < 0 ? -1 : 1); }
    return { x, y, r, bob };
  }
  function pose(i, t, f, z, face) {
    const T = THINGS[i], p = homes[i], s = L.z * lerp(p.q, 1, face), far = 1 - f, still = S.still ? 0 : 1 - face;
    let { x, y, r, bob } = air(i, t, still), yaw = 0;
    if (f < 1) { const e = back(f, 1.1), dx = x - L.cx, dy = y - L.cy; x = L.cx + dx * e - dy * bell(f) * 0.24 * (i % 2 ? 1 : -1); y = L.cy + dy * e + dx * bell(f) * 0.24 * (i % 2 ? 1 : -1); z *= lerp(0.25, 1, smooth(f * 1.25)); r += far * far * (i % 2 ? 2.6 : -2.6); yaw = far * far * TAU * 1.5; }
    if (L.wide && st.zoom > 1 && p.y > L.VH * 0.2) x = Math.max(x, L.cx + (L.area.x0 - 10 - L.cx) / st.zoom + (T.w + PADDING * 2) * s * z / 2);
    r += p.lean; yaw += p.turn;
    const co = Math.cos(yaw); return { i, T, x, y, r, z, s, w: (T.w + PADDING * 2) * s, h: (T.h + PADDING * 2) * s, k: Math.abs(co) < 0.06 ? 0.06 : co, kind: co < 0 ? 'back' : 'face', lift: ((5 + bob * 1.6 * still) * L.z + far * 26) * (1 + face * 1.1) };
  }
  function shade(c, m, a) { if (a < 0.02) return; c.save(); c.translate(m.x + m.lift * 0.35, m.y + m.lift); c.rotate(m.r); c.scale(m.k * m.z, m.z); c.globalAlpha = 0.2 * a; c.drawImage(made(m.T, 'shade', L.z), -m.w / 2, -m.h / 2, m.w, m.h); c.restore(); }
  function paper(c, m) { c.save(); c.translate(m.x, m.y); c.rotate(m.r); c.scale(m.k * m.z, m.z); c.drawImage(made(m.T, m.kind, L.z), -m.w / 2, -m.h / 2, m.w, m.h); c.restore(); }

  const grown = u => smooth(seg(u, 0.45, 1)), gapAt = u => 10 * Math.min(1, u / 0.25, (1 - u) / 0.3);
  function reach(T, s, r) { const w = (T.w / 2 + T.edge + 1) * s, h = (T.h / 2 + T.edge + (T.thick || 0) + 1) * s, a = Math.abs(Math.cos(r)), b = Math.abs(Math.sin(r)); return { w: w * a + h * b, h: w * b + h * a }; }
  function onHim(x, y, b, gap, sink = 0) { const o = L.keep[0]; return touches({ x, y, w: b.w, h: b.h }, { x: o.x, y: o.y + sink, rx: o.rx + gap, ry: o.ry + gap }); }
  function away(x, y, b, gap) {
    if (!onHim(x, y, b, gap)) return [x, y]; const o = L.keep[0], at = f => [o.x + (x - o.x) * f, o.y + (y - o.y) * f]; let lo = 1, hi = 2; while (hi < 64 && onHim(...at(hi), b, gap)) hi *= 2; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (onHim(...at(m), b, gap)) lo = m; else hi = m; } return at(hi);
  }
  function way(i, q) {
    const T = THINGS[i], p = homes[i], o = L.keep[0], A = L.area, n = 30, s = q.side, turn = (x, y) => { const a = Math.atan2((x - o.x) * s, o.y - y); return a < -PI / 2 ? a + TAU : a; }, a0 = turn(p.x, p.y), a1 = turn(q.x, q.y), r0 = Math.hypot(p.x - o.x, p.y - o.y), r1 = Math.hypot(q.x - o.x, q.y - o.y);
    const B = [], R = [[p.x, p.y]], far = [0]; let P = []; for (let j = 0; j <= n; j++) { const u = j / n, a = lerp(a0, a1, u), r = lerp(r0, r1, u); P.push([o.x + Math.sin(a) * r * s, o.y - Math.cos(a) * r]); B.push(reach(T, L.z * lerp(p.q, 1, smooth(u)) * lerp(1, q.z, grown(u)), 0.1)); } P[0] = [p.x, p.y]; P[n] = [q.x, q.y];
    for (let k = 0; k < 40; k++) P = P.map((m, j) => { if (!j || j === n) return m; const l = P[j - 1], e = P[j + 1]; return away(clamp((l[0] + m[0] * 2 + e[0]) / 4, A.x0 + B[j].w, A.x1 - B[j].w), (l[1] + m[1] * 2 + e[1]) / 4, B[j], gapAt(j / n)); });
    for (let j = 1; j <= n; j++) far.push(far[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1])); for (let j = 1, m = 1; j <= n; j++) { const d = far[n] * j / n; while (m < n && far[m] < d) m++; const f = (d - far[m - 1]) / (far[m] - far[m - 1] || 1); R.push([lerp(P[m - 1][0], P[m][0], f), lerp(P[m - 1][1], P[m][1], f)]); } q.way = R; q.pace = lerp(11, 8.8, seg(far[n] / L.k, 40, 150)); return q;
  }
  const riding = (W, u) => { const v = u * (W.length - 1), j = clamp(Math.floor(v), 0, W.length - 2); return [lerp(W[j][0], W[j + 1][0], v - j), lerp(W[j][1], W[j + 1][1], v - j)]; };
  function card(i) {
    if (cards[i]) return cards[i]; const T = THINGS[i], A = L.area, y0 = L.face + 48 * L.k, left = Math.max(8, A.x0), right = Math.min(L.W - 8, A.x1), own = homes[i].x < L.cx || !L.wide && THINGS[i].at === 'third'  ? -1 : 1; let best = null;
    for (const side of [own, -own]) for (const [part, air] of [[1, 0.48], [0.93, 0.48], [0.87, 0.48], [0.8, 0.48], [0.8, 0.26]]) {
      const fs = L.fs * part, pv = fs * air, dear = (1 - part) * 70 + (0.48 - air) * 40 + (side === own ? 0 : 9), ln = T.say.split('|'), lh = fs * 1.2, sw = Math.max(...ln.map(s => K.width(S.ctx, s, fs, { body: true }))) + fs * 2.55, sh = ln.length * lh + pv * 2;
      for (let z = L.big, n = 0; n < 15; n++, z *= 0.95) {
        const w = (T.w + 5) * L.z * z / 2, h = (T.h + 5) * L.z * z / 2, all = w * 2 + sw - 5; if (all > right - left) continue;
        for (let x0 = clamp(L.cx - all / 2, left, right - all), m = 0; x0 >= left - 0.01 && x0 + all <= right + 0.01 && m < 30; x0 += side * 6, m++) {
          const cost = m * 0.5 - z * 26 + dear; if (best && cost >= best.cost) break; const deepest = L.face + 88 * L.k, x = side < 0 ? x0 + w : x0 + all - w, x1 = side < 0 ? x0 + all - sw / 2 : x0 + sw / 2, sy = Math.min(letters(x1 - sw / 2, x1 + sw / 2) - 3, deepest) - sh / 2; if (sy - sh / 2 < y0) continue;
          const o = { x, y: Math.min(letters(x - w, x + w) - 3, deepest, sy + sh / 2 + 4) - h, w, h }; if (onHim(o.x, o.y, reach(T, L.z * z, 0), 1)) continue;
          const top = Math.min(o.y - h, sy - sh / 2), end = Math.max(o.y + h, sy + sh / 2); best = { side, cost, x: o.x, y: o.y, z, box: { x: x0 + all / 2, y: (top + end) / 2, w: all / 2, h: (end - top) / 2 }, two: [o, { x: x1, y: sy, w: sw / 2, h: sh / 2 }], ln, fs, pv, sw, sh, sx: x1, sy }; break;
        }
      }
    }
    if (!best) for (let z = 1.35; !best; z -= 0.05) {
      const w = (T.w + 5) * L.z * z / 2, h = (T.h + 5) * L.z * z / 2, x = clamp(homes[i].x, left + w, right - w), y = clamp(homes[i].y, A.y0 + h, Math.max(A.y0 + h, letters(x - w, x + w) - 2 - h)), o = { x, y, w, h }; if (z > homes[i].q && onHim(x, y, reach(T, L.z * z, 0.12), 0)) continue;
      best = { side: own, x, y, z, box: o, two: [o], ln: [], sw: 0, sh: 0, sx: x, sy: y };
    }
    return way(i, cards[i] = best);
  }
  const tells = () => (L.finger ? 'Tap' : 'Click') + ' one to|see it again.';
  function his() {
    if (L.his) return L.his; const s = tells(), g = S.ctx, y0 = L.face + 48 * L.k; let q = null;
    for (const [one, part, air] of [[0, 1, 0.5], [0, 0.93, 0.48], [0, 0.87, 0.48], [1, 1, 0.48], [1, 0.93, 0.48], [1, 0.87, 0.4], [0, 0.8, 0.48], [1, 0.8, 0.4], [0, 0.8, 0.26], [0, 0.72, 0.2]])  { const ln = one ? [s.replace('|', ' ')] : s.split('|'), fs = L.fs * part, w = Math.max(...ln.map(s => K.width(g, s, fs, { body: true }))) / 2 + fs * 0.85, h = fs * 1.2 * ln.length / 2 + fs * air, y = Math.min(letters(L.cx - w, L.cx + w) - 4, L.face + 88 * L.k) - h; q = { s, ln, fs, pv: fs * air, x: L.cx, y, w, h, tail: clamp(y - h - y0, 5, fs * 0.72), fits: y - h >= y0 + 5 }; if (q.fits) break; }
    return L.his = q;
  }
  const onHis = (x, y) => (st.says || mine()) && Math.abs(x - his().x) < his().w + 10 && Math.abs(y - his().y) < his().h + 12, mine = () => S.clock - st.mineT < 1.2;
  function these() { if (S.still) return; st.jump = S.clock; if (st.says) st.selT = S.clock; }
  function said(c, k) {
    if (k <= 0) return; const q = his(), { w, h, fs, tail } = q, e = back(k, 1.3), b = fs * 0.42, form = (dx, dy) => poly(c, [[-w + dx, -h + 1 + dy], [-b + dx, -h + 0.4 + dy], [dx + fs * 0.06, -h - tail + dy], [b + dx, -h - 0.4 + dy], [w + dx, -h - 1 + dy], [w - 1.5 + dx, h + dy], [-w + 1 + dx, h - 1 + dy]]); c.save(); c.translate(q.x, q.y - h - tail); c.scale(e, e); c.translate(0, h + tail);
    c.save(); c.beginPath(); c.rect(-w - 20, -h + 2, w * 2 + 40, h * 2 + 30); c.clip(); c.fillStyle = rgba + '.25)'; form(2, 5); c.fill(); c.restore(); c.fillStyle = CREAM; form(0, 0); c.fill(); q.ln.forEach((s, j) => K.type(c, s, 0, -h + q.pv + fs * 1.2 * (j + 0.79), fs, { col: INK, body: true, align: 'center' })); c.restore();
  }
  function hint() {
    const i = THINGS.findIndex(T => T.at === 'c2vid'), p = homes[i], ln = tells().split('|'), fs = clamp(L.W / 88, 15, 20), lh = fs * 1.24, w = Math.max(...ln.map(s => K.width(S.ctx, s, fs, { body: true }))), tip = p.y + p.h + 13 , y = tip + clamp(L.VH * 0.045, 24, 44) + fs * 0.4, foot = y + lh * 2; if (foot > L.ty - 14) return null;
    const over = (a, b) => b > y - 10 && a < foot + 10, up = beat.el.getBoundingClientRect().top - beat.top , q = document.createRange(); let left = L.pad, right = L.W; for (const e of beat.el.querySelectorAll('.job,.note,.end-links a')) { q.selectNodeContents(e); const r = (e.tagName === 'A' ? e : q).getBoundingClientRect(); if (r.width && over(r.top - up, r.bottom - up)) left = Math.max(left, r.right + 30); } for (const r of ink.runs) for (const m of r.pts) if (over(m[1], m[1])) right = Math.min(right, m[0] - 13 * ink.k - 16);
    for (const o of homes) if (o !== p && over(o.y - o.h - 8, o.y + o.h + 8) && o.x > p.x) right = Math.min(right, o.x - o.w - 14); if (right - left < w || Math.abs(clamp(p.x, left + w / 2, right - w / 2) - p.x) > w * 1.2) return null; return { i, ln, fs, lh, tip, x: clamp(p.x - fs * 0.8, left + w / 2, right - w / 2), y, foot, w };
  }
  function hinted(c, q, u) {
    const h = L.hint, a = h ? seg(u, 1.1, 1.5) * seg(q, 0.93, 0.985) : 0; if (a <= 0) return; const p = homes[h.i], f = smooth(seg(u, 1.5, 2)) * (1 - clamp(p.go * 3, 0, 1)); c.save(); c.globalAlpha = a; h.ln.forEach((s, j) => K.type(c, s, h.x, h.y + h.lh * (j + 0.78), h.fs, { col: INK, body: true, align: 'center' }));
    if (f > 0) { const x1 = p.x + p.ax - p.w * 0.1, y1 = h.tip + p.ay, x0 = Math.min(h.x + h.w * 0.16, x1 - h.fs * 0.5), y0 = h.y - h.fs * 0.3, bx = x1 + h.fs * 0.2, by = lerp(y0, y1, 0.22), at = k => [(1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * bx + k * k * x1, (1 - k) * (1 - k) * y0 + 2 * k * (1 - k) * by + k * k * y1]; c.strokeStyle = INK; c.lineWidth = h.fs * 0.15; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let k = 0; k <= 16; k++) c[k ? 'lineTo' : 'moveTo'](...at(k / 16 * f)); c.stroke();
      const e = smooth(seg(f, 0.8, 1)); if (e > 0) { const [x, y] = at(f), b = at(f - 0.12), r = Math.atan2(y - b[1], x - b[0]), l = h.fs * 0.58 * e; c.beginPath(); c.moveTo(x - Math.cos(r - 0.62) * l, y - Math.sin(r - 0.62) * l); c.lineTo(x, y); c.lineTo(x - Math.cos(r + 0.62) * l, y - Math.sin(r + 0.62) * l); c.stroke(); } } c.restore();
  }
  function strip(c, m, k) {
    const q = card(m.i), d = -q.side; if (k <= 0 || !q.ln.length) return; const fs = q.fs, lh = fs * 1.2, w = q.sw / 2, h = q.sh / 2, px = fs * 0.8, e = back(k, 1.2), a = -0.014; c.save(); c.translate(m.x + d * (q.two[0].w * m.k * m.z / q.z - 5), q.sy + m.y - q.y);  c.rotate(a + (1 - k) * 0.16 * d); c.scale(e, 0.5 + 0.5 * e); c.translate(w * d, 0);
    c.fillStyle = rgba + '.25)'; poly(c, [[-w + 2, -h + 6], [w + 3, -h + 4], [w + 1, h + 6], [-w + 3, h + 5]]); c.fill(); c.fillStyle = CREAM; poly(c, [[-w, -h + 1], [w, -h - 1], [w - 1.5, h], [-w + 1, h - 1]]); c.fill();
    q.ln.forEach((s, j) => K.type(c, s, -w + px + (d > 0 ? 4 : 0), -h + q.pv + lh * (j + 0.79), fs, { col: INK, body: true })); const x = w - fs * 0.85 - (d > 0 ? 0 : 4), y = h - q.pv - lh * 0.42, u = fs / 15; c.strokeStyle = INK; c.lineWidth = 2.3 * u; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 2.5 * u, y - 4.6 * u); c.lineTo(x + 2.3 * u, y); c.lineTo(x - 2.5 * u, y + 4.6 * u); c.stroke(); c.restore();
  }
  function aside(t, dt) {
    if (S.still && st.sel < 0 && L.says !== st.says) { st.says = L.says; L.room = null; }  const on = st.sel >= 0 || st.says, k = S.still ? 1 : 1 - Math.exp(-dt * 9);
    if (on && !L.room) {
      const q = st.sel < 0 ? { two: [his()] } : card(st.sel), B = homes.map((p, i) => ({ x: p.x, y: p.y, w: p.w * 0.84, h: p.h * 0.84, m: i === st.sel ? 0 : 1 })); if (st.sel >= 0) B[st.sel].w = B[st.sel].h = 0; q.two.forEach(o => B.push({ x: o.x, y: o.y, w: o.w, h: o.h, m: 0 })); part(B, 160, null, 8);
      L.room = homes.map((p, i) => { if (i === st.sel) return { x: p.x, y: p.y, z: 1 }; const b = B[i], t = { x: b.x, y: b.y, w: p.w * 0.76, h: p.h * 0.76 }; return { x: b.x, y: b.y, z: L.keep.some(o => touches(t, o)) || q.two.some(o => Math.abs(o.x - t.x) < o.w + t.w && Math.abs(o.y - t.y) < o.h + t.h) ? 0 : Math.hypot(b.x - p.x, b.y - p.y) > 3 ? 0.84 : 1 }; });
      const R = L.room; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (i !== st.sel && j !== st.sel && R[i].z && R[j].z) { const p = homes[i], q = homes[j], f = Math.max(Math.abs(R[i].x - R[j].x) / (p.w * R[i].z + q.w * R[j].z), Math.abs(R[i].y - R[j].y) / (p.h * R[i].z + q.h * R[j].z)); if (f < 0.99) { R[i].z *= Math.max(0.74, f); R[j].z *= Math.max(0.74, f); } }
    }
    st.words = S.still ? (st.says ? 1 : 0) : clamp(st.words + dt * (st.says ? homes.some(p => p.go > 0.4) ? 0 : 6.5 : -9), 0, 1);  st.pop = 0; homes.forEach((p, i) => {
      const me = i === st.sel, o = on ? L.room[i] : p, z = (on ? o.z : 1) * (i === st.hot && !me ? 1.16 : 1) * (me ? 1 : 1 + 0.42 * bell(seg(t - st.jump - i * 0.045, 0, 0.36))); p.ax += (o.x - p.x - p.ax) * k; p.ay += (o.y - p.y - p.ay) * k; p.az += (z - p.az) * k;
      p.say = S.still ? (me ? 1 : 0) : clamp(p.say + dt * (me && p.go > 0.8 ? 5 : me ? 0 : -8), 0, 1); const to = me || p.say > 0.35 ? 1 : 0;
      if (S.still) { p.go = to; p.gv = 0; }
      if (p.go !== to) { const w = card(i).pace; for (let n = Math.ceil(dt / 0.006), h = dt / n; n > 0; n--) { p.gv += (w * w * (to - p.go) - 1.6 * w * p.gv) * h; p.go += p.gv * h; } if (Math.abs(to - p.go) < 0.001 && Math.abs(p.gv) < 0.03) { p.go = to; p.gv = 0; } }
      p.lean = p.turn = 0; if (!p.go) { p.ox = p.ax; p.oy = p.ay; p.oz = p.az; return; } const q = card(i), g = clamp(p.go, 0, 1), e = 1 - smooth(g), m = riding(q.way, p.go); p.oz = lerp(p.az, q.z, grown(g)) * (1 - 0.1 * bell(seg(g, 0, 0.16))) * (1 + Math.max(0, p.go - 1) * 4) * (me && st.by === 'tap' ? 1 + 0.08 * bell(seg(t - st.tapT, 0, 0.3)) : 1);
      if (!S.still) { const v = clamp(p.gv / 4.6, -1, 1) * clamp(Math.min(p.go * 7, (1.04 - p.go) * 10), 0, 1); p.lean = q.side * v * 0.3; p.turn = Math.abs(v) * 0.85; }
      const b = reach(THINGS[i], L.z * lerp(p.q, 1, smooth(g)) * p.oz, Math.abs(p.lean) + Math.abs(p.tilt) * e); b.w *= lerp(1, Math.cos(p.turn), 0.7); const [x, y] = away(m[0] + p.ax * e, m[1] + p.ay * e, b, gapAt(g) * 0.5 - 7 * (1 - seg(g, 0, 0.16))); p.b = b; p.ox = x - p.x; p.oy = y - p.y; st.pop = Math.max(st.pop, g);
    });
  }
  function pick(i, by) {
    const t = S.still ? 3 : S.clock; if (st.sel === i) return; if (by) { st.selT = t; if (!st.late) st.old = st.sel; } st.sel = i; st.by = by || ''; if (by === 'tour' && st.says) st.mineT = t; st.says = false; L.room = null; if (by && !S.still) st.late = true; else place(); const say = $('hi-say'); if (say) say.textContent = i >= 0 && by !== 'tour' ? THINGS[i].name : ''; if (S.journey) S.journey.redraw();
  }
  function leave(i) {
    const T = THINGS[i], el = document.querySelector(`[data-b="${T.at}"]`) || document.querySelector(`#${T.in} .beat`); pick(-1); if (el && S.journey) S.journey.to(el.dataset.b, true);
  }

  let pads = [];
  function dom() {
    const box = beat && beat.el || document.querySelector('[data-b="end"]'); if (!box) return; const say = document.createElement('p'); say.className = 'sr'; say.id = 'hi-say'; say.setAttribute('role', 'status'); const go = box.querySelector('.go');
    pads = THINGS.map((T, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hi'; b.setAttribute('aria-label', T.name.replace(/[.]$/, '') + '. Go back to it');
      const over = e => { if (e.pointerType !== 'mouse') return; const at = e.clientX + ' ' + e.clientY, moved = at !== st.at; st.at = at; st.hot = i; if (moved) { st.aim = S.clock; if (st.sel === i) st.held = true; } };  b.addEventListener('pointerenter', over); b.addEventListener('pointermove', over); b.addEventListener('pointerleave', () => { if (st.hot === i) st.hot = -1; if (st.by !== 'key') st.held = false; });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { pick(i, 'key'); st.by = 'key'; st.held = true; } }); b.addEventListener('blur', () => { st.held = false; if (st.sel === i && st.by === 'key') pick(-1); });
      b.addEventListener('click', e => { if (e.detail && st.says) { const r = S.cv.getBoundingClientRect(); if (onHis(e.clientX - r.left, e.clientY - r.top)) return these(); } const on = e.detail && (S.journey && S.journey.tapped && e.clientX > S.W * 2 / 3 || mine()); if (i === (st.late ? st.old : st.sel) && !on) leave(i); else { pick(i, 'tap'); st.by = 'tap'; st.selT = st.tapT = S.clock; } }); box.insertBefore(b, go); return b;
    }); box.insertBefore(say, go); place();
    const eye = (e, finger) => { const at = e.clientX + ' ' + e.clientY; if (S.still || (finger ? st.t0 === null : at === st.seen)) return; st.seen = at; const r = S.cv.getBoundingClientRect(); st.look = { x: e.clientX - r.left, y: e.clientY - r.top, t: S.clock, finger }; };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') eye(e); }, { capture: true, passive: true }); for (const n of ['touchstart', 'touchmove']) addEventListener(n, e => { if (e.touches.length) eye(e.touches[0], true); }, { capture: true, passive: true }); document.documentElement.addEventListener('mouseleave', () => { st.look = null; });
    addEventListener('pointerdown', () => { st.down = S.clock; }, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { st.down = Math.min(st.down, S.clock - 0.45); }, true);
    const wa = box.querySelector('.wa'); if (wa) { if (!Logos.names) wa.insertAdjacentHTML('afterbegin', Logos.svg('whatsapp')); wa.addEventListener('pointerdown', passOn); wa.addEventListener('click', passOn, true); passOn(); }
  }
  function passOn() { const a = document.querySelector('#contact .wa'); if (a) a.href = 'https://wa.me/?text=' + encodeURIComponent("Have a look at Gurman Singh's portfolio. He does growth and marketing with AI: " + location.origin + location.pathname); }
  const follow = t => { if (st.late ? t - st.selT > 1 / 3 && t - st.down > 0.6 : st.next && Math.abs(st.zoom - st.placed) > 0.008) place(); };
  function place() {
    st.late = false; st.old = -1; if (!pads.length || !L) return; const X = L.pad, Y = beat.top, z = st.placed = st.next ? st.zoom : 1; pads.forEach((b, i) => { const p = homes[i], q = st.sel === i ? card(i).box : p, w = Math.max(22, q.w), h = Math.max(22, q.h); Object.assign(b.style, { left: Math.round(L.cx + (q.x - L.cx) * z - w - X) + 'px', top: Math.round(L.cy + (q.y - L.cy) * z - h - Y) + 'px', width: Math.round(w * 2) + 'px', height: Math.round(h * 2) + 'px', zIndex: st.sel === i ? 2 : 1 }); });
  }

  const TOUR = [0, 6, 2, 9, 3, 8, 1, 7, 4, 10, 5], telling = s => 1.9 + 0.032 * s.length, STAY = 6;
  function onward() { const from = st.tour, R = L.says ? [-1].concat(TOUR) : TOUR, next = () => R[st.tour = (st.tour + 1) % R.length]; let i = next(); if (i >= 0 && i === st.sel) i = next(); pick(i, 'tour'); if (st.tour < from && st.shown && !st.due && !st.real) st.due = 1;  if (i < 0) { st.says = true; st.selT = S.clock; L.room = null; } }

  let was = 0;
  function depth(t, dt) {
    if (S.still) { deep.x = deep.y = 0; return; } const m = st.look && t - st.look.t < 3 ? st.look : null, d = L.k * 0.42, tx = m ? clamp((m.x - L.cx) / L.W * 1.6, -1, 1) * d : Math.sin(t * 0.43) * d * 0.6, ty = m ? clamp((m.y - L.cy) / L.VH * 1.6, -1, 1) * d : Math.cos(t * 0.31) * d * 0.45, k = 1 - Math.exp(-dt * 3.2); deep.x += (tx - deep.x) * k; deep.y += (ty - deep.y) * k;
  }
  function paint(c, q, t, A) {
    const { W, H } = L, dt = clamp(t - was, 0, 0.1); was = t; const near1 = S.still ? 1 : q;  q = S.still ? 1 : Math.min(1, q / L.calm); if (st.t0 !== null && !S.still) { if (q < READY && t - st.t0 > 0.3) st.t0 += Math.min(dt, t - st.t0 - 0.3); st.age = t - st.t0; } const u = age(t);
    const off = !L.wide && q < 0.93; if (off !== st.off) { st.off = off; const e = beat.el && beat.el.querySelector('.end-links'); if (e) e.classList.toggle('away', off); }  if ((st.sel >= 0 || st.says) && q < 0.95) { pick(-1); st.says = false; st.next = 0; } if (!st.next && q > 0.975 && st.t0 !== null) st.next = t + (L.says ? 0.1 : 0.4); 
    if (q < 0.45 && st.t0 === null) { st.kept = 0; st.age = -1; st.real = st.shown = st.thud = st.one = false; st.due = 0; st.tour = -1; st.next = 0; st.says = false; if (st.sel >= 0) st.sel = -1; }
    const g = seg(q, Q.tear[0], Q.tear[1]), rn = L.far * Math.pow(g, L.wide ? 0.62 : 0.78), dark = g < 1, zoom = st.zoom = near(near1), kick = u >= 0 && !S.still ? Math.exp(-5.5 * u) * Math.sin(14 * u) * 0.018 : 0;
    const a = Q.holes.map(([p, e], i) => { const f = seg(q, p, e); return L.R[i] * f * (1.32 - 0.32 * f) * (1 + kick * (i + 1) / 4); }); a.forEach((r, i) => { a[i] = Math.min(r, (i ? a[i - 1] : dark ? rn / zoom : 1e9) * 0.92); });
    const side = st.pan = pan(q), see = () => { if (zoom === 1) return; c.translate(L.cx + side, L.cy); c.scale(zoom, zoom); c.translate(-L.cx, -L.cy); };
    if (dark && A) night(c, q, t, A);
    c.save(); if (dark) { if (rn > 1) { c.beginPath(); torn(c, rn, 5, 0.1); c.fillStyle = '#E3D6BC'; c.fill(); for (const th of FLAPS) { const e = 0.17, w = rn * (1.3 + 0.12 * Math.sin(th * 7)); c.fillStyle = '#37325F'; poly(c, [[L.bx + Math.cos(th - e) * rn * 0.98, L.cy + Math.sin(th - e) * rn * 0.98], [L.bx + Math.cos(th + 0.05) * w, L.cy + Math.sin(th + 0.05) * w], [L.bx + Math.cos(th + e) * rn * 0.98, L.cy + Math.sin(th + e) * rn * 0.98]]); c.fill(); } } c.beginPath(); torn(c, Math.max(0.1, rn), 0, 0.1); c.clip(); }
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H); see(); rings(c, a, t, (1 - q) * (1 - q)); c.restore();
    scraps(c, q); aside(t, dt); follow(t); depth(t, dt); c.save(); see(); hinted(c, q, u);
    const up = seg(q, Q.him[0], Q.him[1]), sink = sunk(up), behind = [], front = [];
    for (let i = 0; i < homes.length; i++) {
      const p = homes[i], g = clamp(p.go, 0, 1), f = lerp(flight(i, q, u), 1, smooth(seg(g, 0, 0.35))); if (f <= 0 || p.oz < 0.03) continue; const m = pose(i, t, f, p.oz, smooth(g));
      if (!g) { shade(c, m, 1); paper(c, m); continue; } m.near = smooth(seg(g, 0.6, 0.95)); const l = onHim(m.x, m.y, p.b, -3, sink) ? behind : front; if (i === st.sel) l.push(m); else l.unshift(m);
    }
    for (const m of front) shade(c, m, 1 - m.near);  for (const m of behind) { shade(c, m, 1); paper(c, m); }
    c.restore(); name(c, q);  c.save(); see(); him(c, t, up, seg(q, Q.grip[0], Q.grip[1]), a[3]); c.restore(); slacken(t, dt); if (st.t0 !== null && !S.still) st.ran += dt * tape.speed * clamp((t - st.t0 - 4) / 0.7, 0, 1);  foot(c, q);
    let w = 1; if (!S.still) { st.kept = clamp(wrote(u), 0, 1); w = st.kept * seg(q, READY - 0.11, READY - 0.005);  } writing(c, w);
    customer(c, t, S.still ? 1 : seg(q, Q.man[0], Q.man[1])); belted(c, q, t);
    if (st.words) { c.save(); see(); said(c, smooth(st.words)); c.restore(); }
    if (front.length) { c.save(); see(); for (const m of front) { strip(c, m, smooth(homes[m.i].say)); shade(c, m, m.near); paper(c, m); } c.restore(); }
    flash(c, t); if (S.still || st.t0 === null) return;
    if (u > 0.9 && has() && !L.warm) { L.warm = true; photo(null, t, 0); }
    const held = st.held && (st.by === 'key' || t - st.aim < STAY), aiming = st.hot >= 0 && st.hot !== st.sel && t - st.aim < 2.5;
    if (q > 0.96 && has()) {
      const shot = () => { st.real = true; st.due = 0; st.flash = t; if (st.one) { st.one = false; st.puff = { x: L.cx, y: L.cy, t, k: 2.4 }; } }, calm = !minds(t) && !held && !aiming && (st.one || st.sel >= 0 && st.by === 'tour');
      if (!st.shown) { if (u > SHOT - 0.95) { st.shown = true; if (minds(t) && !st.look.finger) st.due = 1; else { st.one = true; st.due = 2; st.snap = t + 0.95; } } }  else if (st.real) { if (t - st.flash > (minds(t) && st.look.t > st.flash ? 2.2 : 5)) { st.real = false; st.back = t; } }
      else if (st.due === 1) { if (calm && t - st.selT > 1.2) { st.due = 2; st.snap = t + 0.95; } } else if (st.due === 2) { if (!calm) st.snap = Math.max(st.snap, t + 0.25); else if (t >= st.snap) shot(); }
    }
    if (!held && !aiming && st.next && (st.sel >= 0 ? t - st.selT > (st.by === 'tour' ? telling(THINGS[st.sel].say) + (st.flash > st.selT ? 0.35 : 0) : STAY) : st.says ? t - st.selT > telling(his().s) + 0.5  : t > st.next)) onward();
    if (st.real && t - st.flash > 0.95 && t - st.nod > 7) { st.nod = t; if (u > SHOT + 0.8) { st.man = 'point'; st.manT = t; } }
  }
  const headAt = (x, y) => { const f = L.keep[0]; return Math.hypot((x - f.x) / (f.rx * 1.25), (y - f.y - L.k * 14) / (f.ry * 1.35)) < 1; }, manAt = (x, y) => Math.abs(x - L.man0.x) < Math.max(24, L.man * 0.45) && y > (st.y || L.bookY) - L.man * 1.2;

  marks.end = () => ({ L, ink, homes, air, box: i => half(THINGS[i], L.z), card, cards: THINGS.length, open: st.says ? 'his' : st.sel, tape: () => tape });
  const IN = 1.05, HOLD = 0.3, ALL = IN + HOLD, CALM = (ALL - 0.11) / ALL;
  Worlds.add({
    id: 'contact', name: 'Say hello', keeps: true, inn: IN, len: 0.6, sec: 1.9, far: 2, bar: PAPER, edge: [[-0.3, PAPER]], img: ['me-head.webp'],
    beats: [{ id: 'end', from: 0, to: 0.6, hold: HOLD, rest: [HOLD - 0.11, HOLD + 0.03],
      on(t) { if (S.still) st.real = true; else if (st.real) st.flash = Math.max(st.flash, t - 3); if (st.due === 2) st.due = 1; st.t0 = t - Math.max(0, st.age); if (st.thud) { st.man = 'wave'; st.manT = t; } },
      off() { st.t0 = null; st.says = false; if (st.sel >= 0) pick(-1); } }],
    size, dom, on() { passOn(); },
    enter(c, p, t, v, A) { paint(c, p * IN / ALL, t, A); },
    draw(c, s, t) { paint(c, Math.min(1, (IN + s) / ALL), t, null); },
    tap(x, y, s, t) {
      if (onHis(x, y) || L.hint && Math.abs(x - L.hint.x) < L.hint.w / 2 + 12 && y > L.hint.y - 8 && y < L.hint.foot + 10) { these(); return true; }
      if (st.sel >= 0 && st.by !== 'tour') { if (S.still || t - st.selT > 0.5) { pick(-1); st.next = t + 0.9; } return true; }
      if (manAt(x, y) && (st.thud || S.still)) { st.man = ['flip', 'spin', 'dance', 'heel', 'stomp'][st.trick++ % 5]; st.manT = t; return true; }
      if (headAt(x, y) && has() && (S.still || t - Math.max(st.flash, st.back + 0.3) > 0.6)) { st.real = !st.real; st.shown = true; st.one = false; st.due = 0; if (st.real) st.flash = S.still ? -99 : t; else st.back = S.still ? -99 : t; return true; }
      st.look = { x, y, t }; if (!S.still) st.puff = { x, y, t }; return true;
    },
    key(k, s, t) { if (k !== 'Escape' || st.sel < 0 || st.by === 'tour') return false; pick(-1); st.next = t + 0.9; return true; },
    move(x, y, s, t) { if (S.still) st.look = { x, y, t };  return headAt(x, y) || (st.thud && manAt(x, y)); },
    ahead() { return THINGS.flatMap((T, i) => ['face', 'back', 'shade'].map(k => () => made(T, k, L.z)).concat(() => card(i))); },
  });
})();
