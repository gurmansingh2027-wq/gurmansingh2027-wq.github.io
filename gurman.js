(() => {
  const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const SKIN = '#D79B6B', SKIN2 = '#BF8152', SHADE = '#C88B5B', NOSTRIL = '#A0653F', HAIR = '#17120F', HAIR2 = '#2C241E', LIP = '#B8685A', MOUTH = '#5A1F1C', IRIS = '#2A1710', WHITE = '#F3E7D8', STEEL = '#D3D8DC', STEEL2 = '#878E95';
  const BLACK = { t: '#2A272E', m: '#221F26', d: '#121015', l: '#47434C', p: '#0E0C10' };
  const FITS = {
    tee: { turban: BLACK, kind: 'tee', top: '#26232A', top2: '#17151A', leg: '#3A4356', leg2: '#2C3444', cuff: '#59647B', shoe: '#F3EEE3', sole: '#CFC8B8' },
    kurta: { turban: { t: '#C7303C', m: '#B52A36', d: '#8E1B28', l: '#DB5059', p: '#120F10' }, kind: 'kurta', top: '#221F21', top2: '#141213', edge: '#3B3538', leg: '#17151A', leg2: '#0F0D10', shoe: '#7A4A2C', sole: '#4B2D1B', scarf: ['#E9DDC2', '#C7303C', '#2B3A55'] },
    ride: { turban: { t: '#8E8C86', m: '#807E78', d: '#66645F', l: '#A5A39C', p: '#1B191C' }, kind: 'jacket', top: '#5D6470', top2: '#4A505B', tee: '#2B2A2F', leg: '#CDB487', leg2: '#B49A6C', shoe: '#F7F3EA', sole: '#D4CDBE' },
    suit: { turban: { t: '#EFECE6', m: '#E1DCD3', d: '#BDB8AF', l: '#FFFFFF', p: '#1B191C' }, kind: 'suit', top: '#2B3452', top2: '#1E253D', leg: '#2B3452', leg2: '#1E253D', shoe: '#17120F', sole: '#0B0908', shirt: '#F4F1EA', shirt2: '#D9D4CA', tie: '#8E9BC4', tie2: '#7684B0' },
    vest: { turban: BLACK, kind: 'vest', top: '#EDB6BC', top2: '#D79AA2', vest: '#201D22', vestd: '#141216', vest2: '#38343B', leg: '#2A3042', leg2: '#1F2433', shoe: '#17120F', sole: '#0B0908' },
    formal: { turban: BLACK, kind: 'suit', top: '#2A282E', top2: '#1A181D', leg: '#2A282E', leg2: '#1A181D', shoe: '#17120F', sole: '#0B0908', shirt: '#F7F4EE', shirt2: '#DCD8CF', satin: '#0F0D11' },
  };
  const KINDS = { kind: 'tee', edge: '#3B3538', tee: '#2B2A2F', vestd: '#141216', shirt2: '#D9D4CA', tie2: '#7684B0', scarf: ['#E9DDC2', '#C7303C', '#2B3A55'], leg: '#3A4356', leg2: '#2C3444', shoe: '#F3EEE3', sole: '#CFC8B8' };
  const BASE = { y: 0, lean: 0, sx: 1, sy: 1, turn: 0, look: 0.12, ex: 0, ey: 0, blink: 0, brow: 0, smile: 0.55, talk: 0, aL: 0.2, eL: -0.1, aR: 0.18, eR: -0.1, hL: 'rest', hR: 'rest', wL: 0, wR: 0, fL: 0, fR: 0, hip: 0, bend: 0, fold: 0, nod: 0, legs: 0, step: 1, side: 0, back: false, bust: false, prop: null };
  const pose = o => Object.assign({}, BASE, o);

  let warp = null;
  function thru(c, p, shut) {
    if (warp) p = p.map(warp); const n = p.length, T = [];
    for (let i = 0; i < n; i++) {
      const b = p[i], a = i || shut ? p[(i + n - 1) % n] : null, d = i < n - 1 || shut ? p[(i + 1) % n] : null; if (b[2] || !a || !d) { T.push(null); continue; }
      const x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = d[0] - b[0], y2 = d[1] - b[1], l1 = Math.hypot(x1, y1) || 1, l2 = Math.hypot(x2, y2) || 1, x = x1 / l1 * l2 + x2 / l2 * l1, y = y1 / l1 * l2 + y2 / l2 * l1, m = Math.hypot(x, y) || 1; T.push([x / m, y / m]);
    }
    c.moveTo(p[0][0], p[0][1]);
    for (let i = 0, e = shut ? n : n - 1; i < e; i++) {
      const b = p[i], d = p[(i + 1) % n], x = d[0] - b[0], y = d[1] - b[1], m = Math.hypot(x, y) || 1, u = x / m, v = y / m, t = T[i], w = T[(i + 1) % n], q = m * 0.35;
      const back = s => { const k = 2 * (s[0] * u + s[1] * v); return [k * u - s[0], k * v - s[1]]; }, o = t || (w ? back(w) : [u, v]), z = w || (t ? back(t) : [u, v]);
      c.bezierCurveTo(b[0] + o[0] * q, b[1] + o[1] * q, d[0] - z[0] * q, d[1] - z[1] * q, d[0], d[1]);
    }
    if (shut) c.closePath();
  }
  const fill = (c, col, p) => { c.beginPath(); thru(c, p, true); c.fillStyle = col; c.fill(); };
  function brush(c, col, p, w0, w1, w2) {
    const n = p.length, A = [], B = [];
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], d = p[Math.min(n - 1, i + 1)], x = d[0] - a[0], y = d[1] - a[1], m = Math.hypot(x, y) || 1, u = i / (n - 1), w = (u < 0.5 ? lerp(w0, w1, u * 2) : lerp(w1, w2, u * 2 - 1)) / 2, k = i === 0 || i === n - 1 ? 1 : 0;
      A.push([p[i][0] + y / m * w, p[i][1] - x / m * w, k]); B.unshift([p[i][0] - y / m * w, p[i][1] + x / m * w, k]);
    }
    fill(c, col, A.concat(B));
  }

  const HS = 0.44, YAW = 0.56;
  const NAPE = [[-45.5, 6, 1], [-44.6, 28], [-40, 44], [-34, 56], [-30.4, 70], [-29, 90, 1], [29, 90, 1], [30, 70], [33.4, 56], [39.4, 44], [43.6, 28], [44, 6, 1]];
  const FACE = [[-20, -40, 1], [0, -42], [20, -40, 1], [42, -20], [42.6, -10], [42.6, -2], [44.4, 7], [45.4, 16], [45, 34], [41, 52], [30, 66], [12, 74], [-12, 74], [-31, 66], [-42, 52], [-46.5, 34], [-46.4, 16], [-45, 7], [-43, -2], [-43, -10], [-42, -20]];
  const LIT = [[-19, -36, 1], [0, -37], [13, -35.5], [21, -26], [26, -13], [30.5, -2], [34.5, 9], [34, 20], [31.5, 31], [33.5, 43], [31, 54], [20, 66], [-10, 70], [-32, 60], [-41, 46], [-43, 30], [-43, 16], [-39.5, 4], [-35, -8], [-31, -17], [-25, -27]];
  const BEARD = [[39, 4, 1], [45, 16], [46.4, 30], [45.8, 43], [42.8, 55], [37, 66], [28.4, 75], [16, 81.4], [0, 83.8], [-16, 81.4], [-28.8, 75], [-38, 66], [-44.2, 55], [-47.2, 43], [-47.8, 30], [-46.4, 16], [-41, 3, 1],
    [-42.6, 15], [-41.6, 28], [-38.4, 38.4], [-33.2, 45.4], [-27, 49.6], [-20.6, 52.4], [-14.4, 53.4], [-9.6, 51.6], [-7.8, 47.6], [-9.6, 43, 1], [9.6, 43, 1], [7.8, 47.6], [9.6, 51.6], [14.4, 53.4], [20, 52.4], [26.4, 49.6], [32.4, 45.4], [37.4, 38.4], [40.4, 28], [41.2, 15]];
  const NOSE = [[2.2, -15, 1], [4.4, -2], [6.8, 9], [10.8, 15.2], [14.8, 19.2], [13.4, 23.2], [8, 24], [0, 25.6], [-7.5, 24.4], [-12.6, 23], [-10, 21.6], [-4, 22.4], [2, 21.8], [5, 17], [3.8, 8]];
  const OUT = [[[-45.6, 39.4, 1], [-54.4, 28], [-60.5, 11], [-62, -8], [-60.5, -27], [-55.5, -44.5], [-46.5, -60], [-34, -73], [-19, -82.5], [-3, -86.5], [12, -86], [27, -81.6, 1]],
    [[-25.6, 45, 1], [-43, 42.4], [-57.4, 25], [-63.4, -3], [-61.9, -26], [-55.6, -45], [-45, -60.5], [-31, -73], [-15, -82], [2, -86.2], [20, -83], [42, -69.4, 1]],
    [[-53.6, -7.5, 1], [-55, -10], [-56.6, -16], [-58, -25], [-58.4, -36], [-55, -49], [-49, -60.5], [-39, -71.5], [-27, -79.8], [-14, -85], [-3, -86.8], [9, -87, 1]]];
  const OUR = [[[39.4, -69.8], [50.5, -55], [57.3, -37], [59.6, -18], [58.6, 0], [55, 17], [49.6, 30.4], [43.6, 39.4, 1]],
    [[50, -61], [55, -49], [57, -36], [56.8, -25], [55.4, -17], [54.6, -12], [53.8, -9.4], [53, -7.5, 1]],
    [[25, -81.6], [41, -69], [53.4, -50], [60.4, -27], [61.8, -5], [57.4, 21], [43.4, 42], [23.6, 45, 1]]];
  const INL = [[-17.5, -36.5, 1], [-25, -29.5], [-30.5, -22], [-34.5, -14], [-37.5, -5], [-41, 4.5], [-44.5, 14], [-46.5, 24]], INR = [[16, -37], [24, -28.6], [29.6, -19.8], [33, -10.6], [35.8, -1.6], [39.2, 7], [42.8, 16.4], [44.6, 26]];
  const FANS = [[[3, -57], [17, -52.6], [28, -42], [36, -29], [41, -13], [44.6, 4], [46.4, 25]], [[-4, -52], [9, -59], [20, -56.6], [31, -49], [41, -36.5], [48, -20], [51.4, -1], [50, 22]], [[5, -65.5], [23, -62.4], [34, -55], [44, -42.5], [51, -26], [55.4, -7], [54.5, 14]], [[12, -72.6], [30, -69.4], [41, -61], [50, -47.5], [56, -30], [60, -10], [60, 10]]];
  const CALM = [[[-53, 24], [-58, -6], [-49, -38], [-31, -63], [-7, -79]], [[-50, 22], [-51, -4], [-43, -29], [-26, -53], [4, -76]], [[-46, 14], [-43, -8], [-33, -28], [-15, -48], [10, -69]]];
  const key = (a, L) => L === 0 ? a[0] : a[0].map((p, i) => { const z = a[L > 0 ? 1 : 2][i], k = Math.abs(L); return [lerp(p[0], z[0], k), lerp(p[1], z[1], k), p[2]]; });

  function nape(c, q) {
    const L = clamp(q.look, -1, 1), S = Math.sin(L * YAW), C = Math.cos(L * YAW), X = x => x * C + 44 * Math.sqrt(Math.max(0, 1 - x * x / 2916)) * S;
    fill(c, SHADE, NAPE.map(p => [lerp(p[0], X(p[0] * 0.98), p[0] * L < 0 ? smooth((74 - p[1]) / 22) : 0), p[1], p[2]]));
  }
  function head(c, q, F, collar) {
    const T = F.turban, L = clamp(q.look, -1, 1), th = L * YAW, S = Math.sin(th), C = Math.cos(th), sm = clamp(q.smile, 0, 1), tk = clamp(q.talk, 0, 1);
    const nod = clamp(q.nod || 0, -1, 1), tip = nod ? p => [p[0], p[1] + nod * (4 + 11 * Math.max(0, 1 - p[0] * p[0] / 3844 - p[1] * p[1] / (p[1] < 0 ? 7396 : 14400))), p[2]] : null; warp = tip;
    const Z = x => 44 * Math.sqrt(Math.max(0, 1 - x * x / 2916)), X = (x, d = 0) => x * C + (Z(x) + d) * S, M = (p, d = 0) => p.map(a => [X(a[0], d), a[1], a[2]]), far = Math.abs(L);
    const cheek = p => { const k = Math.max(0, p[0] * L) / 44, y = p[1]; return [X(p[0]) + (L > 0 ? 1 : -1) * k * (0.5 * Math.exp(-(y - 15) * (y - 15) / 90) - 1.3 * Math.exp(-(y + 1) * (y + 1) / 110)), y, p[2]]; }, burn = (p, i) => { const k = Math.max(0, p[0] * L) / 44, y = p[1] < 40 ? lerp(p[1], 40, 0.62 * k * k) : p[1], edge = i < 3 || i > 13 && i < 17; let x = X(p[0]); if (k && edge) { const f = cheek([p[0] < 0 ? -46.4 : 45.3, y])[0]; x = p[0] < 0 ? Math.min(x, f) : Math.max(x, f); } return [x, y, p[2]]; };
    const W = y => y < -15 ? 61 * Math.sqrt(Math.max(0.02, 1 - (y + 15) * (y + 15) / 5184)) : 61 - 15 * (y + 15) * (y + 15) / 2601, XT = p => { const w = W(p[1]), r = p[0] / w, f = r >= 1 ? 1.571 + (r - 1) * 1.5 : r <= -1 ? -1.571 + (r + 1) * 1.5 : Math.asin(r); return [w * Math.sin(clamp(f + th, -1.571, 1.571)) - 0.8, p[1]]; };
    for (const s of [-1, 1]) { if (s * L < 0.03) continue; const O = s > 0 ? key(OUR, L) : key(OUT, L).slice(0, 8).reverse(), e = O[O.length - 1], f = y => cheek([s * (y < 16 ? lerp(42.6, 45.4, clamp((y + 2) / 18, 0, 1)) : 45.2), y])[0], y = Math.min(34, e[1] + 9); fill(c, T.d, [[O[0][0], O[0][1], 1], ...O.slice(1), [f(y) - s * 0.3, y, 1], [f(y) - s * 9, y, 1], [s * 18, -30, 1]]); }
    if (!collar) { warp = null; nape(c, q); warp = tip; } fill(c, SHADE, FACE.map(cheek)); fill(c, SKIN, M(LIT));
    fill(c, HAIR, BEARD.map(burn));
    if (sm > 0.1) for (const s of [-1, 1]) brush(c, SHADE, M([[s * 18.4, 21.4], [s * 22.6, 24.4], [s * 25.2, 29 - sm]], 3), 0.2, 0.2 + sm * 0.7, 0.2);
    fill(c, SHADE, M(NOSE, 6)); for (const z of [-1, 1]) brush(c, NOSTRIL, M([[z * 10.4, 22.6], [z * 7.2, 21.9], [z * 4, 23.4]], 6), 0.4, 1.5, 0.4);
    brush(c, SKIN2, M([[-12.2, 14.6], [-14.8, 19], [-12.4, 23]], 4), 0.3, 1, 0.3);
    const b = clamp(q.blink, 0, 1), ex = clamp(q.ex, -1, 1), ey = clamp(q.ey, -1, 1), up = (y, k) => lerp(y, k, b);
    for (const s of [-1, 1]) {
      const o = x => X(-0.6 + s * x), lo = 3 - sm * 1.3, I = [o(10.8), 1.3, 1], O = [o(31.4), 1, 1], t1 = [o(15), up(-2.9, 2)], t2 = [o(21.2), up(-4.6, 2.8)], t3 = [o(27), up(-3.4, 2.3)];
      brush(c, SKIN2, [[o(11), -3], [o(15.4), -6.6 + b], [o(21.6), -8.4 + b * 1.6], [o(28), -7 + b], [o(33), -3]], 0.4, 1.2, 0.4);
      if (b < 0.8) {
        let ix = X(-0.6 + s * 21 + ex * 4.6), iy = -0.7 + ey * 1.6; if (tip) [ix, iy] = tip([ix, iy]);
        c.save(); c.beginPath(); thru(c, [I, t1, t2, t3, O, [o(27), lo - 0.4], [o(21), lo], [o(15), lo - 0.4]], true); c.fillStyle = WHITE; c.fill(); c.clip();
        c.beginPath(); c.arc(ix, iy, 5, 0, TAU); c.fillStyle = IRIS; c.fill(); c.beginPath(); c.arc(ix + 1.5, iy - 1.6, 1, 0, TAU); c.fillStyle = WHITE; c.fill(); c.restore();
      }
      fill(c, HAIR, [[I[0], I[1] + 0.2, 1], [t1[0], t1[1] - 0.9], [t2[0], t2[1] - 1.2], [t3[0], t3[1] - 1.1], [o(32.4), 1.4, 1], [t3[0], t3[1] + 0.7], [t2[0], t2[1] + 0.5], [t1[0], t1[1] + 0.3]]);
      const r = q.brow * (s > 0 ? 6 : 4.6) + (s > 0 ? 0.7 : 0), k = -r - 0.4 * sm, m = -r * 0.25;
      fill(c, HAIR, [[o(8.6), -16.8 + k, 1], [o(9.6), -20 + k], [o(17), -21.6 + k + m], [o(25), -21.8 + k + m], [o(31.4), -19.6 + k], [o(36), -15.4 + k * 0.7, 1], [o(28.6), -17.4 + k + m * 0.6], [o(19), -17 + k + m], [o(12.6), -16 + k]]);
    }
    const op = tk * 3.4, e = -0.2 - 2 * sm, cy = 40.4 - 1.4 * sm;
    fill(c, LIP, M([[-14, cy, 1], [0, 37], [14, cy, 1], [8.4, 45.2 + op], [0, 47 + op], [-8.4, 45.2 + op]], 4));
    if (op > 0.3) fill(c, MOUTH, M([[-8.8, 39.6, 1], [0, 37], [8.8, 39.6, 1], [5.4, 40.4 + op], [0, 41.2 + op], [-5.4, 40.4 + op]], 4));
    const mo = (s, e) => [[s * 5, 27.4], [s * 11, 27], [s * 17.2, 29.8], [s * 22.4, 34.8 + e * 0.2], [s * 26.6, 39.6 + e * 0.6], [s * 30, 41.4 + e], [s * 32.8, 40 + e], [s * 34.4, 36.4 + e, 1], [s * 35.2, 40.4 + e], [s * 32.8, 44.4 + e], [s * 28.4, 46.4 + e * 0.8], [s * 22.8, 46.2 + e * 0.4], [s * 17.2, 43.6 + e * 0.2], [s * 12.2, 40.8], [s * 5.6, 39.8]];
    fill(c, HAIR, M([[0, 29.4], ...mo(1, e * 1.1), [0, 40.6], ...mo(-1, e * 0.9).reverse()], 4));
    for (const s of [-1, 1]) { brush(c, HAIR2, M([[s * 3.4, 32], [s * 11, 31.6], [s * 18.6, 36.4], [s * 24.6, 42 + e * 0.5]], 4), 0.2, 1.1, 0.2); brush(c, HAIR2, M([[s * 4.6, 36.4], [s * 11.6, 36.6], [s * 18, 41]], 4), 0.2, 0.9, 0.2); }
    const oL = key(OUT, L), oR = key(OUR, L), cr = oL[11], top = [X(0, 8), -53], cut = t => [lerp(top[0], cr[0], t), lerp(top[1], cr[1], t)];
    const rim = (I, E) => { const A = I.map(p => [X(p[0], 3), p[1], p[2]]), w = smooth(far * 2.4), P = A[2], x = P[0] - A[1][0], y = P[1] - A[1][1], l = 0.55 * Math.hypot(E[0] - P[0], E[1] - P[1]) / (Math.hypot(x, y) || 1), K = [P[0] + x * l, P[1] + y * l]; return A.map((p, i) => { if (i < 3) return p; const t = (i - 2) / 5.6, u = 1 - t; return [lerp(p[0], u * u * P[0] + 2 * u * t * K[0] + t * t * E[0], w), lerp(p[1], u * u * P[1] + 2 * u * t * K[1] + t * t * E[1], w)]; }); };
    const iL = L < 0 ? rim(INL, oL[0]) : INL.map(p => [X(p[0], 3), p[1], p[2]]), iR = L > 0 ? rim(INR, oR[oR.length - 1]) : INR.map(p => [X(p[0], 3), p[1]]);
    fill(c, T.p, [[iL[0][0] - 2, iL[0][1] + 1.6, 1], [X(-10), -38.2], [X(0), -39.2], [X(9), -38.6], [iR[0][0] + 2, iR[0][1] + 1.6, 1], [top[0], top[1] - 3, 1]]);
    c.beginPath(); thru(c, [[top[0], top[1], 1], [top[0] - 8, top[1] - 6, 1], [cr[0] - 13, cr[1] + 3, 1], cr, ...oR, ...iR.slice().reverse()], true); c.fillStyle = T.m || T.t; c.fill(); c.save(); c.clip();
    FANS.forEach((p, i) => brush(c, T.d, p.map(XT), [1, 1.9, 1.7, 1.4][i], [1.4, 2.6, 2.4, 2][i], 0.5)); c.restore();
    c.save(); fill(c, T.t, [...oL, cut(0.66), cut(0.33), top, [X(-8.5, 6), -45.6], ...iL]); c.clip();
    CALM.forEach(p => brush(c, T.d, p.map(XT), 0.4, 1.2, 0.4)); c.restore();
    const low = tip ? tip([46, 43])[1] - 43 : 0; c.save(); c.translate(0, low); c.beginPath(); for (const [s, I] of [[-1, iL], [1, iR]]) { const e = I[I.length - 1], y = Math.max(24, e[1]), f = X(s * 37), g = X(s * (s < 0 ? 47.6 : 46.3)); c.moveTo(f, y); c.lineTo(e[0], y); c.quadraticCurveTo(g + s * 0.2, 33, g + s * 0.6, 43); c.lineTo(s * 90, 43); c.lineTo(s * 90, 66); c.lineTo(f, 66); c.closePath(); } c.clip(); c.translate(0, -low); fill(c, HAIR, BEARD.map(burn)); c.restore(); warp = null;
  }

  const HANDS = {
    rest: { palm: [[15, -6, 1], [19, 14], [20, 34], [15, 50], [0, 54], [-14, 48], [-19, 32], [-19, 12], [-15, -6, 1]], f: [[-9.5, 42, -14, 63, -9.5, 82, 7.4, 5.8], [0, 46, -2.4, 71, 2.6, 91, 7.4, 5.8], [9, 46, 9.6, 69, 12, 86, 7, 5.4], [15.4, 40, 18.8, 58, 18.6, 73, 6.2, 5], [-10.5, 12, -22.5, 30, -20, 53, 8.8, 6.2]], k: [[[-4.6, 80], [-7.2, 58]], [[7.2, 85], [3.8, 58]], [[15, 74], [14, 54]], [[-13, 53], [-12.4, 38], [-6, 24]]] },
    fist: { palm: [[15, -6, 1], [21, 10], [24, 28], [21, 44], [11, 53], [-4, 54], [-17, 48], [-24, 31], [-22, 12], [-15, -6, 1]], f: [[-13, 13, -23, 31, -5, 42, 9, 6.6]], k: [[[4.8, 53], [4.4, 37]], [[14, 50], [13, 34]], [[-16, 46], [-5, 49], [1.8, 42], [-3, 35]]] },
    open: { palm: [[15, -6, 1], [21, 14], [24, 34], [20, 49], [8, 55], [-7, 55], [-20, 50], [-23, 34], [-20, 14], [-15, -6, 1]], f: [[-15, 45, -20, 68, -24.5, 88, 7.4, 5.7], [-5, 50, -7, 76, -8, 101, 7.4, 5.7], [6.4, 49, 9.6, 74, 12.6, 96, 7, 5.5], [16.8, 43, 23.4, 62, 29, 80, 6.4, 4.9], [-12, 13, -33, 30, -45, 49, 9.4, 6.3]], k: [[[-7, 9], [-8, 26], [-19, 39]], [[-13, 46], [2, 41], [16, 40]]] },
    flat: { palm: [[15, -6, 1], [20, 12], [23, 32], [20, 47], [10, 53], [-5, 54], [-19, 48], [-23, 32], [-21, 12], [-15, -6, 1]], f: [[-13.5, 44, -15, 66, -16, 88, 7.2, 5.5], [-4, 48, -4.6, 74, -4.4, 98, 7.2, 5.6], [6.4, 48, 7.4, 72, 8, 94, 6.9, 5.4], [16, 42, 18.4, 62, 19.4, 80, 6.2, 4.8], [-12, 11, -27, 27, -28, 49, 9, 6.2]], k: [[[-10, 86], [-9, 56]], [[1.8, 92], [1.2, 56]], [[13, 84], [12, 54]], [[-21, 50], [-19, 36], [-13, 26]]] },
    point: { palm: [[15, -6, 1], [20, 10], [23, 27], [21, 42], [12, 51], [-2, 52], [-17, 46], [-22, 32], [-21, 12], [-15, -6, 1]], f: [[-12.5, 38, -14, 66, -13, 97, 7.6, 5.7], [-1.6, 40, 1, 52, 0.6, 58, 7.6, 6.6], [8.4, 38, 11, 48, 10.4, 54, 7.2, 6.2], [16, 33, 19, 41, 18, 47, 6.4, 5.4], [-12, 10, -26, 25, -17, 46, 8.8, 6.6]], k: [[[-6.2, 62], [-6, 46]], [[5.4, 58], [5.2, 40]], [[14, 51], [13.4, 36]], [[-10.6, 50], [-9, 42], [-13, 30]]] },
    thumb: { palm: [[15, -6, 1], [21, 10], [24, 28], [21, 43], [11, 51], [-4, 52], [-17, 45], [-22, 28], [-21, 10], [-15, -6, 1]], f: [[-10, 22, -34, 24, -53, 15, 10, 7]], k: [[[-7, 52], [-6, 34]], [[4.4, 53], [4.4, 34]], [[14, 50], [13, 33]]] },
    chin: { palm: [[15, -6, 1], [21, 12], [23, 30], [19, 46], [8, 53], [-6, 53], [-18, 46], [-22, 30], [-20, 12], [-15, -6, 1]], f: [[-10, 40, -12, 60, -3, 74, 7.6, 6], [0, 42, 4, 56, 9, 62, 7.2, 6.4], [9, 40, 14, 49, 17, 53, 6.8, 6], [-11, 12, -32, 28, -40, 50, 9.2, 6.4]], k: [[[4, 70], [-2, 54]], [[14.6, 58], [8, 44]], [[21, 50], [15, 38]]] },
  };
  function finger(c, [ax, ay, bx, by, dx, dy, w, v]) {
    const u = Math.hypot(bx - ax, by - ay) || 1, m = Math.hypot(dx - bx, dy - by) || 1, n1 = [(by - ay) / u, (ax - bx) / u], n2 = [(dy - by) / m, (bx - dx) / m], h = Math.hypot(n1[0] + n2[0], n1[1] + n2[1]) || 1, r = (w + v) / 2, n = [(n1[0] + n2[0]) / h * r, (n1[1] + n2[1]) / h * r];
    const A = [ax + n1[0] * w, ay + n1[1] * w], D = [dx + n2[0] * v, dy + n2[1] * v], E = [ax - n1[0] * w, ay - n1[1] * w], G = [dx - n2[0] * v, dy - n2[1] * v], g = Math.atan2(n2[1], n2[0]);
    c.moveTo(A[0], A[1]); c.quadraticCurveTo(2 * (bx + n[0]) - (A[0] + D[0]) / 2, 2 * (by + n[1]) - (A[1] + D[1]) / 2, D[0], D[1]); c.arc(dx, dy, v, g, g + Math.PI); c.quadraticCurveTo(2 * (bx - n[0]) - (G[0] + E[0]) / 2, 2 * (by - n[1]) - (G[1] + E[1]) / 2, E[0], E[1]); c.closePath();
  }
  const HK = 0.265;
  function hand(c, x, y, ang, s, kind) {
    const H = HANDS[kind] || HANDS.rest, flip = kind === 'thumb' ? ang > 0 : ang > 0.95, turn = kind === 'thumb' ? clamp(Math.PI / 2 * (ang > 0 ? 1 : -1) - ang, -0.7, 0.7) : 0;
    for (const lit of [0, 1]) {
      c.save(); c.translate(x - 0.62 * lit, y - 0.5 * lit); c.rotate(-s * (ang + turn)); c.scale(HK * s * (flip ? -1 : 1), HK); c.beginPath(); thru(c, H.palm, true); for (const f of H.f) finger(c, f); c.fillStyle = lit ? SKIN : SHADE; c.fill();
      if (lit) { c.beginPath(); for (const k of H.k) thru(c, k); c.strokeStyle = SKIN2; c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
      c.restore();
    }
  }

  const UA = 45, LA = 43, mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const about = (x, y, a, ox, oy) => { const s = Math.sin(a), k = Math.cos(a); return [ox + (x - ox) * k - (y - oy) * s, oy + (x - ox) * s + (y - oy) * k]; };
  const joint = (A, B, l1, l2, side) => { const x = B[0] - A[0], y = B[1] - A[1], m = Math.hypot(x, y) || 1, d = Math.min(m, (l1 + l2) * 0.9995), a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * side; return [A[0] + x / m * a + y / m * h, A[1] + y / m * a - x / m * h]; };
  function rig(q) {
    const h = q.hip, sd = q.side, nr = 1 - 0.24 * sd, px = 6.5 * h, cx = 3 * h + 26 * q.bend, pt = -0.075 * h, ct = 0.055 * h + q.bend, end = (r, k) => k ? [r[0], r[1], 1] : r;
    const P = (x, y, k) => end(about(x * nr + px, y, pt, px, -120), k), C = (x, y, k) => end(about(x * nr + cx, y, ct, cx, -164), k), B = (x, y, k) => end(mid(P(x, y), C(x, y), 0.5), k);
    const tilt = ct * 0.4 + q.turn, nk = C(0, -250), hd = about(nk[0] + 3 * sd, nk[1] - 30.2, tilt, nk[0] + 3 * sd, nk[1]);
    const arm = s => {
      const a = s < 0 ? q.aL : q.aR, e = s < 0 ? q.eL : q.eR, f = s < 0 ? q.fL : q.fR, up = smooth((a - 1.1) / 1.3), u = UA * (1 - 0.36 * smooth((-e - 2.05) / 0.55)), l = LA * (1 - 0.55 * f);
      const S = C(s * (35.4 - 2.8 * up - 2.3 * q.fold), -214.6 - 4.6 * up), a0 = a - s * ct, b = a0 + e, E = [S[0] + s * Math.sin(a0) * u, S[1] + Math.cos(a0) * u], D = [E[0] + s * Math.sin(b) * l, E[1] + Math.cos(b) * l], w = b + (s < 0 ? q.wL : q.wR);
      return { s, S, E, up, W: D, b, w, x: D[0] + s * Math.sin(w) * 11, y: D[1] + Math.cos(w) * 11 };
    };
    return { P, C, B, head: hd, tilt, L: arm(-1), R: arm(1) };
  }

  function limb(c, A, B, D, w0, w1, w2, b1 = 0, b2 = 0) {
    const seg = (P, Q, u, v, b) => {
      const x = Q[0] - P[0], y = Q[1] - P[1], m = Math.hypot(x, y) || 1, n = y / m, k = -x / m, e = lerp(u, v, 0.36) + b, f = lerp(u, v, 0.7) + b * 0.5;
      c.moveTo(P[0] + n * u, P[1] + k * u); c.bezierCurveTo(P[0] + x * 0.36 + n * e, P[1] + y * 0.36 + k * e, P[0] + x * 0.7 + n * f, P[1] + y * 0.7 + k * f, Q[0] + n * v, Q[1] + k * v);
      c.lineTo(Q[0] - n * v, Q[1] - k * v); c.bezierCurveTo(P[0] + x * 0.7 - n * f, P[1] + y * 0.7 - k * f, P[0] + x * 0.36 - n * e, P[1] + y * 0.36 - k * e, P[0] - n * u, P[1] - k * u); c.closePath();
    };
    seg(A, B, w0, w1, b1); if (D) { seg(B, D, w1, w2, b2); c.moveTo(B[0] + w1, B[1]); c.arc(B[0], B[1], w1, 0, TAU); }
  }
  function lit(c, col, col2, A, B, D, w0, w1, w2, b1, b2, d = 1.7, cap = false) {
    for (const on of [0, 1]) {
      const k = on * (d + 0.25), o = on * d, m = p => p && [p[0] - 0.8 * k, p[1] - 0.6 * k], a = cap ? A : m(A), w = cap ? w0 : w0 - o;
      c.beginPath(); limb(c, a, m(B), m(D), w, w1 - o, w2 - o, b1, b2); if (cap) { c.moveTo(a[0] + w, a[1]); c.arc(a[0], a[1], w, 0, TAU); } c.fillStyle = on ? col : col2; c.fill();
    }
  }

  const SHOES = {
    soft: { up: [[[-7, -7, 1], [-8.6, 0], [-8.4, 5, 1], [4, 8, 1], [14, 8], [17.4, 5], [15.4, 0.4], [10, -3], [6.8, -7, 1]], [[-7, -7, 1], [-10.4, -1], [-10.4, 6, 1], [6, 6, 1], [20, 6], [23, 4.6], [19.4, 0.4], [10.4, -3.4], [6.8, -7, 1]]], sole: [[[-8.9, 3.2, 1], [0, 5.6], [8, 6.6], [17.6, 3.8, 1], [17.8, 7], [13.4, 9.6], [4, 9.6], [-8.4, 6.8, 1]], [[-10.9, 4.8, 1], [0, 5.2], [10, 5.2], [23.4, 3.6, 1], [23.6, 7.4], [20.4, 9.5], [6, 9.5], [-10.4, 9.5, 1]]] },
    hard: { up: [[[-7, -7, 1], [-8.2, 0], [-8, 6, 1], [4, 9, 1], [15, 9.2], [19, 7], [16, 2.2], [9.8, -2], [6.8, -7, 1]], [[-7, -7, 1], [-9.6, -1], [-9.8, 7, 1], [6, 7.6, 1], [22, 8], [26.4, 6.4], [20, 1.4], [10, -2.4], [6.8, -7, 1]]], sole: [[[-8.3, 4.6, 1], [0, 7], [8, 8.2], [19.2, 6.4, 1], [18.4, 8.8], [14, 9.6], [3, 9.4, 1], [-8, 7.8, 1]], [[-10, 5.6, 1], [0, 7], [10, 7.4], [26.6, 6, 1], [25, 8.6], [20, 9.5], [-1, 9.5, 1], [-9.8, 9.5, 1]]] },
  };
  const shoes = F => F.kind === 'tee' || F.kind === 'jacket' ? 'soft' : 'hard';
  function shoe(c, x, y, dir, rot, F, go, len = 1, dim) {
    const k = shoes(F), M = SHOES[k], m = a => a[0].map((p, i) => [lerp(p[0], a[1][i][0], go) * len, lerp(p[1], a[1][i][1], go), p[2]]);
    c.save(); c.translate(x, y); c.rotate(rot * dir); c.scale(dir, 1); fill(c, dim ? F.sole : F.shoe, m(M.up)); fill(c, dim || F.sole, m(M.sole));
    if (k === 'soft' && !dim) { c.beginPath(); for (const [a, b] of [[7.6, -3.4], [10.6, -1.6]]) { c.moveTo(a, b); c.lineTo(a + 2.2, b + 3); } c.strokeStyle = F.sole; c.lineWidth = 1.2; c.lineCap = 'round'; c.stroke(); }
    c.restore();
  }
  function legs(c, q, F, J) {
    const h = q.hip, w = F.kind === 'kurta' ? [11.4, 8.8, 7.6] : [13.6, 9.3, 7.7], air = clamp(q.y / 14, 0, 1), go = q.legs ? clamp(q.step, 0, 1) : 0, G = p => about(p[0], p[1], -q.lean, 0, 0);
    const one = s => {
      const sup = s * h, a = q.legs + (s > 0 ? Math.PI : 0), ca = Math.cos(a), sa = Math.sin(a), lift = Math.max(0, -sa), H = mid(J.P(s * 13.4, -119), J.P(s * 3.4 + 3, -117), go);
      const up = air * (s < 0 ? 1 : 0.24), st = [s * (17 - 4 * Math.max(0, sup) + 8 * Math.max(0, -sup) - 2 * air), -9.5 - 17 * up], wk = [3 + 24 * ca + 4 * lift, -9.5 - 13 * lift * lift - 5 * Math.max(0, -ca - 0.55) * (sa > -0.3 ? 1 : 0)], A = G(mid(st, wk, go));
      const m = mid(H, A, 0.5), K = go > 0.5 ? joint(H, A, 56, 55, 1) : [m[0] + s * (0.6 + 3.4 * Math.max(0, -sup) + 9 * up), m[1] - 2 * up], pitch = lerp(0.34 * air, lift > 0 ? lerp(0.7, -0.36, clamp((a % TAU + TAU) % TAU / Math.PI - 1, 0, 1)) : ca > 0.7 ? -(ca - 0.7) * 1.1 : ca < -0.55 ? (-ca - 0.55) * 1.5 : 0, go), dim = go > 0.5 && s > 0;
      const e = [A[0], A[1] + 1.4], D = mid(K, e, 0.9);
      shoe(c, A[0], A[1], go > 0.5 ? 1 : s, pitch - q.lean * (go > 0.5 ? 1 : s), F, Math.max(go, 0.3 * clamp(-sup, 0, 1)), 1);
      if (dim) { c.beginPath(); limb(c, H, K, e, ...w, 0.4, 0.8); c.fillStyle = F.leg2; c.fill(); } else lit(c, F.leg, F.leg2, H, K, e, ...w, 0.4, 0.8, 1.9);
      if (F.cuff) lit(c, dim ? F.leg : F.cuff, F.leg, D, e, null, w[2] + 0.5, w[2] + 0.6, 0, 0, 0, 1.6); else if (F.kind === 'suit' || F.kind === 'vest') brush(c, F.leg2, [mid(H, K, 0.4), K, mid(K, e, 0.94)].map(p => [p[0] - 1.4, p[1]]), 0.3, 1, 0.8);
    };
    if (go > 0.5) { one(1); one(-1); } else { one(-1); one(1); }
    const u = lerp(26.6, 20, go); fill(c, F.leg, [J.P(-u, -130, 1), J.P(u, -130, 1), J.P(u, -118), J.P(9, -106), J.P(0, -109), J.P(-9, -106), J.P(-u, -118)]);
  }

  function neck(c, J, back) { const K = J.K, [a, b, d, y] = back ? [12.8, 15, 21, -238.4] : [12, 13.6, 17, -239]; fill(c, SHADE, [K(-a, -270, 1), K(-a, -251), K(-b, -244), K(-d, y, 1), K(0, -222), K(d, y, 1), K(b, -244), K(a, -251), K(a, -270, 1)]); }
  function torso(c, q, F, J) {
    const { P, C, B, K } = J, k = F.kind, back = q.back, U = s => Math.max((s < 0 ? J.L : J.R).up, q.fold * 0.45, clamp((s < 0 ? q.aL : q.aR) - 0.55, 0, 0.6) / 0.6 * 0.5), both = f => { f(-1); f(1); }, main = k === 'vest' ? F.vest : F.top, dark = k === 'vest' ? F.vestd : F.top2;
    const hem = { tee: -117, kurta: -72, suit: -105, jacket: -115, vest: -115 }[k], hw = { tee: 31, kurta: 35.6, suit: 34, jacket: 30, vest: 31.6 }[k], sh = k === 'suit' ? 1.4 : 0;
    const line = (p, a, b2, d, col = dark) => brush(c, col, p, a, b2, d);
    const wings = (l, r, sh, tie) => { both(s => fill(c, sh, [K(s * 13, -244, 1), K(s * 17, -243, 1), K(s * 11.4, -224.4, 1), K(0, -235, 1), K(s * 6.6, -238)])); if (tie) tie(); both(s => fill(c, s < 0 ? l : r, [K(s * 12.4, -251.4, 1), K(s * 16.6, -245.4, 1), K(s * 11.6, -226.4, 1), K(0, -235, 1), K(s * 7.2, -241.4)])); };
    const side = s => [...(k === 'vest' ? [C(s * 20, -240, 1), C(s * 27, -235), C(s * 33.6, -230, 1), C(s * 30.6, -217), C(s * 30.4, -206), C(s * 34, -197, 1)] : [C(s * 20, -239.4 - sh * 0.6, 1), C(s * 28.6, -235.4 - sh), C(s * (36.6 + sh - 1.5 * U(s)), -229.4 - sh), C(s * (42.6 + sh * 0.5 - 4.5 * U(s)), -222.4 - sh * 0.6), C(s * (44.6 - 7.2 * U(s)), -213), C(s * (39.4 - 2.4 * U(s)), -202), C(s * 34.4, -190)]), C(s * 31, -166), B(s * 29.8, -148), P(s * 30.6, -128), P(s * hw, hem, 1)];
    const R = side(1), L = side(-1), front = k === 'suit' && !back ? [P(21, hem + 1.6), P(9, hem - 1), P(3.4, -122), B(1.8, -143, 1), P(-3, -120), P(-8, hem - 0.6), P(-20, hem + 1.8)] : [P(0, hem + 2.4)];
    const cloth = [...R, ...front, ...L.slice().reverse(), back ? C(0, -244) : C(0, -230)], creases = f => { c.save(); c.beginPath(); thru(c, cloth, true); c.clip(); f(); c.restore(); }; fill(c, main, cloth);
    fill(c, dark, [C(k === 'vest' ? 33.6 : 34.6, -198, 1), C(26, -192), C(20.6, -172), B(18.4, -150), P(19.6, -128), P(20.4, hem + (k === 'suit' ? 1.6 : 1.4), 1), ...R.slice(k === 'vest' ? 6 : 6).reverse()]);
    if (back) { if (k === 'suit') line([C(0, -238), C(0, -190), P(0, hem)], 0.8, 1, 0.8); line([C(-20, -240), C(-9, -243.4), C(0, -244.4), C(9, -243.4), C(20, -240)], 2.4, 3.2, 2.4); return; }
    if (k === 'tee') {
      fill(c, dark, [K(-20.4, -239.1, 1), K(-11.4, -230.4), K(0, -227.2), K(11.4, -230.4), K(20.4, -239.1, 1), K(13.8, -243.8, 1), K(8.8, -235.2), K(0, -231.8), K(-8.8, -235.2), K(-13.8, -243.8, 1)]);
      creases(() => { line([C(-34, -196), C(-25, -189), C(-14, -187)], 0.5, 1.6, 0.4); line([B(-29.6, -148), B(-20, -142.6), B(-9, -143.6)], 0.6, 1.6, 0.4); line([P(-30, -128), P(-22, -124), P(-13, -125)], 0.5, 1.3, 0.4); });
    }
    if (k === 'kurta') {
      const ed = F.edge; creases(() => { line([P(-36, -96), P(-24, -90), P(-10, -91.6)], 0.5, 1.4, 0.4, F.top2); line([P(-35, -84), P(-26, -80.6), P(-17, -81.4)], 0.5, 1.2, 0.4, F.top2); });
      both(s => fill(c, ed, [K(s * 12.8, -251, 1), K(s * 17.6, -244, 1), K(s * 14, -232), K(s * 7.4, -227), K(0, -225.6, 1), K(0, -232.6, 1), K(s * 1, -234.6), K(s * 3, -235.8), K(s * 8.2, -239.4)]));
      line([K(0, -226), C(0.4, -192), C(0.4, -168)], 0.8, 1.2, 0.8, ed); c.fillStyle = ed; c.beginPath(); for (const y of [-217, -204, -191, -178]) { const o = C(3.6, y); c.moveTo(o[0] + 1.2, o[1]); c.arc(o[0], o[1], 1.2, 0, TAU); } c.fill();
      both(s => {
        const [cr, red, ind] = F.scarf, e = s < 0 ? -101 : -92, X = (y, u) => { const v = clamp((-y - 226) / 24, 0, 1), x = s * (lerp(12.4, 28.4, u) + Math.max(0, y + 150) * 0.03 - v * v * 8.4 * u + v * 0.6), f = y < -164 ? C : y < -140 ? B : P; return f(x, y + v * v * 8 * u); };
        const strip = (a, b, y0, y1) => { const n = [0, 0.18, 0.45, 0.72, 1].map(t => lerp(y0, y1, t)), o = [...n.map(y => X(y, a)), ...n.reverse().map(y => X(y, b))]; for (const i of [0, 4, 5, 9]) o[i] = [o[i][0], o[i][1], 1]; return o; };
        fill(c, cr, strip(0, 1, -250.5, e)); fill(c, ind, strip(0.76, 1, -250.5, e)); fill(c, ind, strip(0, 1, e - 22.6, e - 16)); fill(c, red, strip(0, 1, e - 14, e));
        const ys = [-227, -205, -183, -161, -139]; c.beginPath(); for (const y of ys) { const o = X(y, 0.38); for (const [dx, dy] of [[0, -3.3], [3.2, 0], [0, 3.3], [-3.2, 0]]) { c.moveTo(o[0] + dx + 2.1, o[1] + dy); c.arc(o[0] + dx, o[1] + dy, 2.1, 0, TAU); } } c.fillStyle = red; c.fill();
        c.beginPath(); for (const y of ys) { const o = X(y + 11, 0.38); if (y > e - 38) continue; c.moveTo(o[0], o[1] - 2.7); c.lineTo(o[0] + 2.7, o[1]); c.lineTo(o[0], o[1] + 2.7); c.lineTo(o[0] - 2.7, o[1]); c.closePath(); } c.fillStyle = ind; c.fill();
        c.beginPath(); for (const u of [0.1, 0.37, 0.64, 0.9]) { const o = X(e, u); c.moveTo(o[0], o[1] - 0.5); c.lineTo(o[0] + s * 0.4, o[1] + 5); } c.strokeStyle = ind; c.lineWidth = 1.9; c.lineCap = 'round'; c.stroke();
      });
    }
    if (k === 'jacket') {
      fill(c, F.tee, [K(-13, -247, 1), K(-8, -237.4), K(0, -234.4), K(8, -237.4), K(13, -247, 1), K(8, -224), K(0, -217, 1), K(-8, -224)]); both(s => fill(c, F.top2, [K(s * 12, -250.6, 1), C(s * 21, -239.2, 1), C(s * 17.2, -227), K(0, -214, 1), K(0, -222, 1), K(s * 7.8, -229.8), K(s * 11.4, -239.4)]));
      line([K(0, -215), B(0.5, -160), P(0, -117)], 1.2, 1.2, 1.2); fill(c, F.top2, [P(-30.4, -123, 1), P(0, -120), P(30.4, -123, 1), P(29.4, -113, 1), P(0, -110), P(-29.4, -113, 1)]);
      creases(() => { line([B(-29, -152), B(-20, -147), B(-10, -148)], 0.6, 1.6, 0.4); line([C(-34, -194), C(-25, -186), C(-15, -184)], 0.5, 1.6, 0.4); }); line([P(-22, -143), P(-17, -131)], 1.2, 1.4, 1.2); line([P(22, -143), P(17, -131)], 1.2, 1.4, 1.2, '#3D434D');
    }
    if (k === 'suit') {
      const lap = F.satin || F.top2, bt = B(1.8, -145, 1);
      fill(c, F.shirt, [K(-16, -246, 1), K(-9, -240), K(0, -235), K(9, -240), K(16, -246, 1), C(16.6, -222), C(13.4, -198), bt, C(-13, -198), C(-16.6, -222)]); fill(c, F.shirt2, [K(1.7, -234, 1), K(16, -246, 1), C(16.6, -222), C(13.4, -198), bt]);
      wings(F.shirt, F.shirt, F.shirt2, F.tie && (() => { fill(c, F.tie2, [C(-2.6, -226, 1), C(2.6, -226, 1), C(5.6, -190), B(1.8, -160, 1), C(-3.6, -190)]); fill(c, F.tie, [C(-2.6, -226, 1), C(1.2, -226, 1), C(2.6, -190), B(1.2, -164, 1), C(-3.6, -190)]); fill(c, F.tie2, [C(-3.4, -227.4, 1), C(3.4, -227.4, 1), C(2.6, -224, 1), C(-2.6, -224, 1)]); fill(c, F.tie, [C(-5.4, -235, 1), C(5.4, -235, 1), C(3.4, -226, 1), C(0, -225.2), C(-3.4, -226, 1)]); }));
      if (F.satin) { c.fillStyle = F.shirt2; for (const y of [-226, -215, -204, -193]) { const p = C(-1.2, y); c.beginPath(); c.arc(p[0], p[1], 0.95, 0, TAU); c.fill(); } }
      both(s => fill(c, lap, F.satin ? [K(s * 14.2, -248.8, 1), C(s * 20.6, -241.6, 1), C(s * 21, -231, 1), C(s * 31, -230.4, 1), C(s * 25, -208), C(s * 13, -176), bt, C(s * 8.6, -190), C(s * 15.4, -222)] : [K(s * 14.2, -248.8, 1), C(s * 20.6, -241.6, 1), C(s * 22.6, -229.4, 1), C(s * 18.4, -226.6, 1), C(s * 28, -223.4, 1), C(s * 23.4, -205), C(s * 12.6, -174), bt, C(s * 8.6, -190), C(s * 15, -222)]));
      c.fillStyle = lap; { const o = B(4.4, -142); c.beginPath(); c.arc(o[0], o[1], 1.8, 0, TAU); c.fill(); }
      if (F.satin) fill(c, F.satin, [C(17, -192, 1), C(28, -194.6, 1), C(28.4, -191, 1), C(17.4, -188.4, 1)]); else fill(c, F.shirt, [C(17.4, -192.4, 1), C(18.6, -198, 1), C(22.4, -195, 1), C(26, -199.4, 1), C(28.4, -194.6, 1), C(17.6, -191.4, 1)]);
      creases(() => { line([P(-29, -126), P(-22.6, -124.4), P(-15, -124.8)], 1.3, 1.5, 1.3); line([P(15.6, -124.8), P(22, -124.6), P(28, -126)], 1.3, 1.5, 1.3, lap); line([B(-29.4, -150), B(-20, -145), B(-10, -146)], 0.5, 1.5, 0.4); });
    }
    if (k === 'vest') {
      creases(() => { for (const y of [-208, -193, -178, -163, -148, -133]) { const f = y < -164 ? C : y < -140 ? B : P; line([f(-35, y - 0.6), f(-16, y + 2.6), f(0, y + 0.6), f(16, y + 2.6), f(35, y - 0.6)], 1.2, 1.5, 1.2); } });
      fill(c, F.top, [K(-16, -246, 1), K(-9, -240), K(0, -235), K(9, -240), K(16, -246, 1), C(15.6, -222), C(0, -191.6, 1), C(-15.6, -222)]); line([K(1.6, -233), C(1.5, -201)], 1.1, 1.1, 1.1, F.top2); wings(F.top, F.top2, F.top2);
      c.fillStyle = F.pearl || '#FBF1EE'; for (const u of [0.17, 0.41, 0.65]) { const p = mid(K(-1.5, -233), C(-1.5, -192), u); c.beginPath(); c.arc(p[0], p[1], 1.05, 0, TAU); c.fill(); }  both(s => fill(c, F.vest2, [K(s * 14.2, -248.8, 1), C(s * 21.4, -238.9, 1), C(s * 19.4, -227), C(0, -188, 1), C(0, -194.6, 1), K(s * 12.8, -224)]));
      line([C(0, -190), B(0.4, -150), P(0, -114)], 1.6, 1.6, 1.6, F.vest2);
    }
  }
  function behind(c, F, J) { const C = J.C; if (F.kind === 'kurta') fill(c, F.scarf[2], [C(-24, -238), C(-15, -251), C(0, -254), C(15, -251), C(24, -238), C(0, -232)]); }

  function kada(c, A, at) { const n = [Math.cos(A.b), -A.s * Math.sin(A.b)], d = [A.s * Math.sin(A.b), Math.cos(A.b)], o = [A.W[0] + d[0] * at, A.W[1] + d[1] * at], g = (u, v) => [o[0] + n[0] * u + d[0] * v, o[1] + n[1] * u + d[1] * v]; brush(c, STEEL2, [g(-6.2, -1.5), g(-3.4, 1.7), g(3.4, 1.7), g(6.2, -1.5)], 2.2, 3.1, 2.2); brush(c, STEEL, [g(-6.1, -2), g(-3.4, 1), g(3.4, 1), g(5.8, -1.8)], 1.3, 1.9, 1.2); }
  function sleeve(c, A, F, part) {
    const k = F.kind, { S, E, W, s, b } = A, M = F.top2, up = part !== 'low', low = part !== 'up', bare = k === 'tee' || k === 'kurta', n = [Math.cos(b), -s * Math.sin(b)], d = [s * Math.sin(b), Math.cos(b)], at = (o, u, v) => [o[0] + n[0] * u + d[0] * v, o[1] + n[1] * u + d[1] * v, 1];
    if (k === 'tee') {
      if (up) lit(c, SKIN, SHADE, S, E, low ? W : null, 7.8, 6.4, 4.7, 0.3, 1.1, 1.5); else lit(c, SKIN, SHADE, E, W, null, 6.4, 4.7, 0, 1.1, 0, 1.5, true);
      if (up) { const R = mid(S, E, 0.64); fill(c, SHADE, [mid(S, E, 0.5), mid(S, E, 0.72)].flatMap((p, i) => { const x = E[0] - S[0], y = E[1] - S[1], m = Math.hypot(x, y) || 1, w = 7; return i ? [[p[0] - y / m * w, p[1] + x / m * w, 1], [p[0] + y / m * w, p[1] - x / m * w, 1]] : [[p[0] + y / m * w, p[1] - x / m * w, 1], [p[0] - y / m * w, p[1] + x / m * w, 1]]; })); lit(c, F.top, M, S, R, null, 10.8, 10.2, 0, 0.2, 0, 1.8, true); }
    } else if (k === 'kurta') {
      const R = mid(E, W, 0.2); if (low) lit(c, SKIN, SHADE, E, W, null, 7, 4.7, 0, 1.1, 0, 1.5);
      if (up) lit(c, F.top, M, S, E, low ? R : null, 10.8, 8.9, 8.8, 0.4, 0, 1.8, true); else lit(c, F.top, M, E, R, null, 8.9, 8.8, 0, 0, 0, 1.8, true);
      if (low) fill(c, F.edge, [at(R, -9, -3.4), at(R, 9, -3.4), at(R, 8.8, 1.4), at(R, -8.8, 1.4)]);
    } else {
      const e = mid(E, W, 0.95); if (up) lit(c, F.top, M, S, E, low ? e : null, 10.8, 8.6, 6.4, 0.4, 0.6, 1.9, true); else lit(c, F.top, M, E, e, null, 8.6, 6.4, 0, 0.6, 0, 1.9, true);
      if (low) { if (k === 'suit') fill(c, F.shirt, [at(e, -5.7, -0.6), at(e, 5.7, -0.6), at(e, 5.4, 2.2), at(e, -5.4, 2.2)]); else if (k === 'vest') fill(c, M, [at(e, -6.7, -5.4), at(e, 6.7, -5.4), at(e, 6.6, -4.2), at(e, -6.6, -4.2)]); else fill(c, M, [at(e, -6.9, -4.6), at(e, 6.9, -4.6), at(e, 6, 1.4), at(e, -6, 1.4)]); }
    }
  }
  function arm(c, A, q, F, part, J) {
    const bare = F.kind === 'tee' || F.kind === 'kurta', h = () => { if (part === 'up') return; hand(c, A.W[0], A.W[1], A.w, A.s, A.s < 0 ? q.hL : q.hR); if (A.s === (q.back ? 1 : -1)) kada(c, A, bare ? -2 : 1.6); };
    if (F.kind === 'vest' && part !== 'low') { const C = J.C, s = A.s, k = Math.max(A.up, clamp((s < 0 ? q.aL : q.aR) - 0.55, 0, 0.6) / 0.6 * 0.5); fill(c, F.top, [C(s * 24, -237.4, 1), C(s * 33.4, -231.8), C(s * (41.8 - 4 * k), -224), C(s * (45.4 - 7 * k), -214), C(s * (41 - 4 * k), -203), C(s * 26, -198, 1)]); }
    if (!part && Math.abs(A.s < 0 ? q.eL : q.eR) > 1.3) { sleeve(c, A, F, 'up'); if (!bare) h(); sleeve(c, A, F, 'low'); if (bare) h(); return; }
    if (!bare) h(); sleeve(c, A, F, part); if (bare) h();
  }

  function headBack(c, F) {
    const T = F.turban; fill(c, SHADE, NAPE); for (const s of [-1, 1]) fill(c, HAIR, [[s * 45, 24, 1], [s * 46.4, 42], [s * 40, 57], [s * 31, 66, 1], [s * 30, 40]]);
    c.save(); fill(c, T.t, [...OUT[0], ...OUR[0], [24, 47], [0, 50], [-24, 47]]); c.clip(); fill(c, T.m || T.t, [[8, -90, 1], [20, -60], [22, -20], [12, 20], [-6, 54, 1], [70, 60, 1], [70, -90, 1]]);
    for (const [p, w] of [[[[-64, 2], [-40, 22], [-10, 30], [16, 22]], 2.2], [[[-64, -22], [-40, 0], [-8, 8], [20, -2]], 2.2], [[[-62, -46], [-38, -24], [-6, -17], [21, -28]], 2], [[[-50, -68], [-28, -48], [0, -42], [20, -54]], 1.8]]) brush(c, T.d, p, 0.8, w, 0.6);
    for (const [p, w] of [[[[20, 16], [38, 12], [64, -8]], 2], [[[23, -10], [42, -16], [64, -34]], 2], [[[22, -36], [38, -43], [58, -60]], 1.8], [[[17, -60], [28, -66], [42, -78]], 1.6]]) brush(c, T.d, p, 0.6, w, 0.6);
    brush(c, T.d, [[9, -88], [20, -60], [22, -20], [12, 20], [-6, 52]], 1, 2.4, 1); c.restore();
  }

  function draw(c, q, fit, tint) {
    const F = Object.assign({}, KINDS, tint || (typeof fit === 'string' ? FITS[fit] : fit) || FITS.tee), J = rig(q), { L, R } = J, far = A => q.back || (A.s < 0 ? q.aL : q.aR) > 1.95 || (A.s > 0 && q.side > 0.5), fL = far(L), fR = far(R), split = F.kind === 'vest' && q.fold < 0.5;
    c.save(); c.translate(0, -q.y); c.rotate(q.lean); c.scale(q.sx, q.sy);
    if (!q.bust) legs(c, q, F, J);
    if (fL) arm(c, L, q, F, '', J); if (fR) arm(c, R, q, F, '', J); if (split) { if (!fL) arm(c, L, q, F, 'up', J); if (!fR) arm(c, R, q, F, 'up', J); }
    const up = J.up = f => { c.save(); c.translate(J.head[0], J.head[1]); c.rotate(J.tilt); c.scale(HS, HS); f(); c.restore(); };
    const N = F.neck; J.K = N ? (x, y, k) => J.C(N.x + x * N.k, N.y - 280.2 + (y + 280.2) * N.k, k) : J.C;
    behind(c, F, J); neck(c, J, q.back); torso(c, q, F, J);
    up(() => { if (q.back) headBack(c, F); else head(c, q, F, true); }); if (q.back) { const ring = [J.C(-20, -240), J.C(-9, -243.4), J.C(0, -244.4), J.C(9, -243.4), J.C(20, -240)]; fill(c, F.kind === 'vest' ? F.vest : F.top, [...ring, J.C(21, -230, 1), J.C(-21, -230, 1)]); brush(c, F.kind === 'vest' ? F.vestd : F.top2, ring, 2.4, 3.2, 2.4); }
    if (q.fold > 0.5 && !q.back) { arm(c, R, q, F, 'up', J); arm(c, L, q, F, 'up', J); arm(c, R, q, F, 'low', J); arm(c, L, q, F, 'low', J); sleeve(c, R, F, 'up'); }
    else { if (!fL) arm(c, L, q, F, split ? 'low' : '', J); if (!fR) arm(c, R, q, F, split ? 'low' : '', J); }
    const out = { L: { x: L.x, y: L.y, a: L.b }, R: { x: R.x, y: R.y, a: R.b }, top: J.head[1] - 86.5 * HS };
    if (q.prop) q.prop(c, out.L, out.R);
    c.restore(); return out;
  }

  const sin = Math.sin;
  const breathe = (t, o) => { const b = t % 4.6; return pose(Object.assign({ sy: 1 + 0.006 * sin(t * 2.1), sx: 1 - 0.004 * sin(t * 2.1), turn: 0.025 + 0.025 * sin(t * 0.9), hip: 0.9 + 0.1 * sin(t * 0.7), blink: b > 4.4 ? sin((b - 4.4) / 0.2 * Math.PI) : 0, aL: 0.17 + 0.02 * sin(t * 2.1), eL: -0.12, aR: 0.12 + 0.02 * sin(t * 2.1 + 0.5), eR: -0.05 }, o)); };
  const MOVES = {
    idle: t => breathe(t),
    wave: t => breathe(t, { aR: 0.78 + 0.03 * sin(t * 9), eR: 1.98 + 0.2 * sin(t * 9), wR: 0.24 * sin(t * 9 - 0.9), hR: 'open', smile: 1, brow: 0.5, turn: 0.08, hip: -0.8 }),
    point: t => breathe(t, { aL: 1.3 + 0.04 * sin(t * 3), eL: 0.42, hL: 'point', aR: 1.16 + 0.04 * sin(t * 3 + 1), eR: 0.8, hR: 'point', smile: 1, brow: 0.6, hip: 0.8, talk: 0.3 + 0.3 * sin(t * 11) }),
    cheer: t => { const s = Math.abs(sin(t * 6)); return breathe(t, { aL: 2.3 + 0.12 * sin(t * 12), eL: 0.42, aR: 2.2 + 0.12 * sin(t * 12 + 1), eR: 0.72, hL: 'fist', hR: 'fist', y: s * 16, sy: 0.985 + 0.03 * s, smile: 1, brow: 1, hip: 0.5, turn: 0.05 * sin(t * 6) }); },
    crossed: t => breathe(t, { fold: 1, aL: 0.16, eL: -1.86, aR: 0.14, eR: -2.1, hL: 'flat', hR: 'flat', smile: 0.7, hip: 0.9 }),
    hold: t => breathe(t, { aL: 0.28, eL: -1.72, fL: 0.34, aR: 0.3, eR: -1.84, fR: 0.34, hL: 'fist', hR: 'fist', smile: 1, hip: 0.7 }),
    think: t => breathe(t, { aL: 0.16, eL: -1.86, hL: 'flat', aR: 0.1, eR: -2.74 + 0.03 * sin(t * 2.6), wR: 0.12, hR: 'chin', turn: 0.09, ex: 0.6, ey: -0.8, brow: 0.7, smile: 0.4, look: 0.28, hip: -0.7 }),
    throwIt: t => { const u = clamp(t, 0, 1), w = smooth(u / 0.36), r = smooth((u - 0.36) / 0.16), f = smooth((u - 0.6) / 0.4), k = (a, b, d, e) => lerp(lerp(lerp(a, b, w), d, r), e, f); return pose({ aR: k(0.3, 1.05, 1.86, 0.8), eR: k(0.1, 1.86, 0.12, 0.2), wR: k(0, 0.3, -0.2, 0), hR: u < 0.5 ? 'fist' : 'open', aL: k(0.2, 0.5, 0.3, 0.2), eL: k(-0.1, -0.5, -0.3, -0.1), hip: k(0.2, -1, 1, 0.8), lean: k(0, -0.06, 0.07, 0.02), bend: k(0, -0.06, 0.06, 0.01), turn: k(0, -0.02, 0.05, 0.03), smile: 0.6 + 0.4 * r, look: 0.4, ex: 0.7, ey: -0.3, brow: 0.7 * w * (1 - f) }); },
    walk: t => { const a = t * 7.4 + 0.001, s = Math.cos(a); return breathe(t, { legs: a, step: 1, side: 1, y: -2.6 * s * s, lean: 0.03, hip: 0, bend: 0.01, look: 0.62, ex: 0.3, turn: 0.02 * sin(a * 2), aL: 0.02 + 0.46 * s, eL: -0.36 - 0.14 * s, aR: 0.02 + 0.46 * s, eR: 0.36 + 0.14 * s }); },
    torch: t => pose({ back: true, aR: 2.15, eR: 0.16, hR: 'fist', aL: 0.16, eL: -0.1, hip: 0.6, sy: 1 + 0.006 * sin(t * 2) }),
    salute: t => breathe(t, { aR: 1.36, eR: 2.0 + 0.04 * sin(t * 3), wR: 0.5, hR: 'flat', smile: 1, brow: 0.5, hip: -0.8, turn: 0.06 }),
  };
  const at = (name, t, o) => { const q = (MOVES[name] || MOVES.idle)(t); return o ? Object.assign(q, o) : q; };
  const NUM = ['y', 'lean', 'sx', 'sy', 'turn', 'look', 'ex', 'ey', 'blink', 'brow', 'smile', 'talk', 'aL', 'eL', 'aR', 'eR', 'wL', 'wR', 'fL', 'fR', 'hip', 'bend', 'fold', 'nod', 'step', 'side'];
  const mix = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = Object.assign({}, t < 0.5 ? a : b); for (const k of NUM) o[k] = lerp(a[k], b[k], t); o.legs = a.legs || b.legs; return o; };

  function rider(c, t, o = {}) {
    const F = Object.assign({}, KINDS, FITS.ride), ln = (o.lean || 0) + 0.006 * sin(t * 1.9), T = (x, y, k) => { const r = about(x, y, ln, 180, 640); return k ? [r[0], r[1], 1] : r; }, line = (col, p, a, b, d) => brush(c, col, p, a, b, d);
    const foot = (x, y, dim) => { c.save(); c.translate(x, y); c.scale(4.86, 4.86); const m = SHOES.soft; fill(c, dim ? F.sole : F.shoe, m.up[1]); fill(c, dim ? '#B9B1A0' : F.sole, m.sole[1]); if (!dim) { c.beginPath(); for (const [a, b] of [[7.6, -3.4], [10.6, -1.8]]) { c.moveTo(a, b); c.lineTo(a + 1.6, b + 2.6); } c.strokeStyle = F.sole; c.lineWidth = 1.1; c.lineCap = 'round'; c.stroke(); } c.restore(); };
    foot(450, 934, true); c.beginPath(); limb(c, [214, 624], [474, 694], [446, 902], 60, 42, 33, 3, 3); c.fillStyle = F.leg2; c.fill();
    const S2 = T(276, 336), W2 = [534, 470], E2 = joint(S2, W2, 152, 164, -1); c.beginPath(); limb(c, S2, E2, W2, 36, 28, 21, 2, 2); c.fillStyle = '#3D434D'; c.fill();
    fill(c, SHADE, [T(198, 214, 1), T(192, 262), T(172, 300, 1), T(292, 306, 1), T(274, 270), T(272, 214, 1)]);
    const bk = [T(196, 278, 1), T(156, 298), T(122, 350), T(106, 430), T(108, 520), T(104, 600), T(100, 660, 1)], fr = [T(300, 628, 1), T(312, 560), T(322, 470), T(320, 390), T(304, 324), T(274, 284, 1)];
    fill(c, F.top, [...bk, ...fr]); fill(c, F.top2, [T(274, 284, 1), T(280, 340), T(262, 430), T(238, 520), T(222, 646, 1), ...fr.slice(0, 5)]);
    line(F.top2, [T(110, 540), T(150, 560), T(196, 554)], 2, 6, 2); line(F.top2, [T(106, 480), T(136, 492), T(168, 488)], 2, 5, 2);
    foot(424, 940); lit(c, F.leg, F.leg2, [176, 646], [444, 706], [424, 916], 66, 45, 35, 4, 4, 8, true);
    line(F.leg2, [[392, 672], [416, 700], [414, 738]], 2, 6, 2); line(F.leg2, [[232, 604], [252, 628], [250, 660]], 2, 6, 2); line(F.leg2, [[392, 890], [424, 898], [456, 892]], 2, 5, 2);
    fill(c, F.top2, [T(96, 616, 1), T(180, 634), T(300, 604, 1), T(302, 636, 1), T(186, 668), T(98, 650, 1)]);
    const q = pose({ look: o.look === undefined ? 0.86 : o.look, ex: o.ex || 0, ey: o.ey || 0, blink: o.blink || 0, smile: o.smile === undefined ? 0.8 : o.smile, brow: o.brow || 0, talk: o.talk || 0 }), h = T(238, 141); fill(c, F.top2, [T(188, 262, 1), T(176, 304), T(214, 322), T(262, 330), T(290, 300), T(286, 262, 1), T(262, 288), T(222, 284)]);
    c.save(); c.translate(h[0], h[1]); c.rotate(ln * 0.4 + 0.02 * sin(t * 1.3) + (o.nod || 0)); c.scale(1.37, 1.37); head(c, q, F); c.restore();
    const S = T(238, 340), W = [512, 485], E = joint(S, W, 161, 170, -1);
    lit(c, SKIN, SHADE, mid(E, W, 0.8), [522, 486], null, 18, 17, 0, 0, 0, 4);
    fill(c, SHADE, [[508, 468, 1], [532, 458], [562, 454], [588, 462], [600, 484], [594, 508], [576, 522], [548, 524], [526, 514], [508, 504, 1]]); fill(c, SKIN, [[508, 468, 1], [532, 458], [562, 454], [586, 461], [596, 482], [590, 502], [572, 515], [548, 517], [526, 508], [508, 500, 1]]);
    for (const x of [542, 558, 574]) line(SKIN2, [[x + 5, 486], [x + 2, 502], [x - 3, 514]], 2, 3.6, 2);
    lit(c, F.top, F.top2, S, E, mid(E, W, 0.92), 41, 31, 23, 3, 3, 8, true);
  }

  window.Gurman = { draw, pose, at, mix, FITS, MOVES, SKIN, SKIN2, HAIR, face: { y: -274, r: 27 }, rider, head };
})();
