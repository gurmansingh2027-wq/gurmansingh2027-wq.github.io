(() => {
  const K = window.Kit, S = window.Stage; if (!K || !S || !window.Worlds) return;
  const { TAU, clamp, lerp, smooth, ease, out, back, bell, seg, hash } = K, { sin, cos, PI, abs, max, min, floor, round, ceil, sqrt, exp, pow } = Math;
  const RED = '#D8382C', DEEP = '#A8241B', LIGHT = '#E8594C', COAL = '#1B1715', COAL2 = '#2A2421', CREAM = '#EFE5D0', WHITE = '#F7F1E3', EDGE = '#C9BB9C';
  const TYPED = '"Courier Prime","Courier New",Courier,monospace';

  const HOLD = [0.25, 1.25, 2.25, 3.25, 4.25, 5.25, 6.25, 7.25], LEN = 7.62, DISC = 5, LAST_ONE = HOLD.length - 1, NEAR = 0.98, EPS = 0.005;
  const FAR = { c2said2: 0.75, c2said3: 0.75 }, SEC = { c2said2: 1.2, c2said3: 1.2 };
  const beats = ['c2name', 'c2arr', 'c2vid', 'c2x2', 'c2grow', 'c2said', 'c2said2', 'c2said3'].map((id, i) => ({ id, hold: HOLD[i], from: i ? HOLD[i] - 0.5 : 0, to: i < LAST_ONE ? HOLD[i] + 0.5 : LEN + 1, rest: [HOLD[i] - 0.08, HOLD[i] + 0.08], sec: SEC[id] || 1.1, far: FAR[id], bar: i % 2 || i > DISC ? COAL : RED }));
  let P = null, v0 = { W: 390, H: 664 };
  const BEFORE = 0.018, PAST = 0.08; let led = false;
  const gently = q => led ? q * (1 - exp(-q / 0.028)) : q;
  const WAY = 1.04, ends = n => { const L = n ? HOLD[n] - HOLD[n - 1] - EPS : WAY + HOLD[0]; return [(n ? PAST - EPS : WAY - 1) / L, 1 - BEFORE / L]; }, scrolled = (x, n) => { const [a, z] = ends(n); return x < a ? 0.06 * x / a : x < z ? lerp(0.06, 0.94, (x - a) / (z - a)) : lerp(0.94, 1, (x - z) / (1 - z)); };
  const turned = (x, n) => {
    const T = n ? v0.wide ? 0.9 : 0.8 : WAY / (WAY + HOLD[0]); if (!led) return x / T; const [a, z] = ends(n), from = n ? 0.5 : 0.2, r = 1 - from, u = (scrolled(x, n) - from) / r; if (u <= 0) return x / T;
    const u2 = u * u, u3 = u2 * u; return lerp(a, z, (from - 0.06) / 0.88) / T * (2 * u3 - 3 * u2 + 1) + (z - a) / 0.88 / T * r * (u3 - 2 * u2 + u) + 0.97 * (3 * u2 - 2 * u3) + (n ? 0.8 : 0.6) * r * (u3 - u2);
  };

  const clocks = HOLD.slice(0, DISC + 1).map(() => ({ off: 0, held: null, start: null }));
  const mine = (n, t) => clocks[n].held === null ? t - clocks[n].off : clocks[n].held;
  const ageOf = (n, q) => S.still ? 99 : clocks[n].start === null ? 0 : max(0, q - clocks[n].start);

  const wake = (x, X, d = 0.25) => { const q = 1 - clamp(X, 0, 1), a = v0.wide ? 0.03 + 0.74 * q : 0.05 + 0.66 * q; return seg(x, a, a + (v0.wide ? d * 0.72 : d)); }, up = (x, X, k = 1.3, d) => back(wake(x, X, d), k);
  const last = (x, X) => { const q = 1 - clamp(X, 0, 1), a = v0.wide ? 0.1 + 0.66 * q : 0.38 + 0.41 * q; return back(seg(x, a, a + (v0.wide ? 0.17 : 0.215)), 2.1); };

  let collecting = null; const BLANK = document.createElement('canvas'); BLANK.width = BLANK.height = 1;
  const art = (key, w, h, f) => { if (!collecting) return K.art('c2' + key, w, h, f); collecting.push(() => K.art('c2' + key, w, h, f)); return BLANK; };
  const tmp = [0, 1, 2].map(() => document.createElement('canvas'));
  function sheet(i, W, H) { const a = tmp[i]; if (a.width < W || a.height < H) { a.width = max(a.width, W); a.height = max(a.height, H); } const g = a.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, a.width, a.height); return g; }
  function scissor(g, w, h, k, f, b, o = {}) {
    const W = ceil(w * k), H = ceil(h * k), A = sheet(0, W, H); A.setTransform(k, 0, 0, k, 0, 0); A.save(); f(A); A.restore();
    const M = sheet(1, W, H), R = sheet(2, W, H), ring = (to, from, r, q0, n = 10) => { for (let i = 0; i < n; i++) { const q = q0 + i / n * TAU, z = r * b * k * (o.even ? 1 : 1 + 0.12 * sin(q * 3 + 1)); to.drawImage(from, 0, 0, W, H, cos(q) * z, sin(q) * z, W, H); } };
    if (o.fine) { ring(R, tmp[0], 0.55, 0); ring(R, tmp[0], 1, 0, ceil(TAU * b * k / 1.5)); }
    else { ring(M, tmp[0], 0.56, 0); M.drawImage(tmp[0], 0, 0, W, H, 0, 0, W, H); ring(R, tmp[1], 0.46, PI / 10); } R.globalCompositeOperation = 'source-in';
    if (o.thick) { R.fillStyle = o.side || EDGE; R.fillRect(0, 0, W, H); g.drawImage(tmp[2], 0, 0, W, H, o.thick, o.thick, w, h); g.drawImage(tmp[2], 0, 0, W, H, o.thick / 2, o.thick / 2, w, h); }
    R.fillStyle = o.edge || CREAM; R.fillRect(0, 0, W, H); g.drawImage(tmp[2], 0, 0, W, H, 0, 0, w, h); g.drawImage(tmp[0], 0, 0, W, H, 0, 0, w, h);
  }
  const cut = (key, w, h, f, b, o) => art(key, w, h, g => scissor(g, w, h, S.dpr, f, b, o));
  const pups = {}, twelfth = t => floor(t * 12) / 12;
  function puppet(id, w, h, what, f, b) {
    const k = S.dpr, key = what + '|' + round(w) + 'x' + round(h) + 'x' + k; let p = pups[id]; if (!p) p = pups[id] = { a: document.createElement('canvas'), key: '' };
    if (p.key !== key) { const W = ceil(w * k), H = ceil(h * k), g = p.a.getContext('2d'); if (p.a.width !== W || p.a.height !== H) { p.a.width = W; p.a.height = H; } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, 0, 0); scissor(g, w, h, k, f, b, { even: true }); p.key = key; }
    return p.a;
  }
  function stand(c, x, y, r, rot, f, shade) {
    if (r <= 0.012) return; c.save(); c.translate(x, y);
    if (shade) { const w = shade * (1 + 0.5 * (1 - min(1, r))); c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(shade * 0.1, 1, max(0, w * 0.56), max(2.5, shade * 0.06), 0, 0, TAU); c.fill(); }
    c.rotate(rot || 0); c.transform(1, 0, (1 - r) * -0.35, r, 0, 0); f(c); c.restore();
  }
  const foot = (c, w, col = EDGE) => { c.fillStyle = col; K.poly(c, [[-w / 2, -1], [w / 2, -1], [w / 2 + 3, 5], [-w / 2 - 3, 5]]); c.fill(); };

  const PAGE = [[RED, '#C22F24'], [COAL, COAL2], [RED, '#C22F24'], [COAL, COAL2], [RED, '#C22F24'], [COAL, COAL]];
  function ground(c, n, v, fy) { c.fillStyle = PAGE[n][0]; c.fillRect(0, 0, v.W, v.H); if (fy < v.H) { c.fillStyle = PAGE[n][1]; c.fillRect(0, fy, v.W, v.H - fy); } }
  const N = 60, BOW = Array.from({ length: N + 1 }, (_, i) => pow(i / N, 1.8)), DEG = PI / 180;
  function bend(p, hand) {
    p = clamp(p, 0, 1); const a0 = 96 * DEG * pow(max(0, p - 0.05) / 0.95, 1.7), a1 = 235 * DEG * pow(p, 0.62), q = [], bow = hand ? smooth((p - 0.03) / 0.22) : 1, near = hand ? smooth(p / 0.4) : 1, from = 1 - 0.3 * sqrt(p), roll = i => 170 * DEG * clamp(((i + 0.5) / N - from) / 0.12, 0, 1);
    let x = 0, z = 0; for (let i = 0; i <= N; i++) { let a = lerp(a0, a1, BOW[i]); if (bow < 1) a = lerp(roll(i), a, bow); const k = 2.8 / (2.8 - z * 0.6 * near); q.push([x * k, k, a]); x += cos(a) / N; z += sin(a) / N; } return q;
  }
  function turn(c, p, img, v, o = {}) {
    if (p <= 0) return K.lay(c, img, v.W, v.H); if (p >= 1) return;
    const W = v.W, H = v.H, cy = v.VH * 0.42, t0 = o.twist || 0.06, tw = t0 * (o.hand ? 1 - exp(-p / t0) : smooth(p / 0.1)) * (1 - smooth((p - 0.78) / 0.22)), T = bend(p - tw, o.hand), B = bend(p + tw, o.hand);
    const at = (i, f) => { const k = lerp(T[i][1], B[i][1], f); return [lerp(T[i][0], B[i][0], f) * W, cy + (f * H - cy) * k]; };
    const crest = f => { let m = 0, x = -1e9; for (let i = 0; i <= N; i++) { const q = lerp(T[i][0], B[i][0], f); if (q > x) { x = q; m = i; } } return m; }, m0 = crest(0), m1 = crest(1), m = max(m0, m1), less = min(m0, m1), mid = min(crest(0.5), N - 1), rim = []; for (let f = 0; f <= 1.001; f += 0.1) rim.push(at(crest(f), f));
    const ft = rim[0][0], fb = rim[10][0], L = Math.hypot(fb - ft, H), nx = H / L, ny = (ft - fb) / L, lit = smooth(p / (o.lit || 0.15)), shade = o.hand ? max(lit, smooth(p / 0.03) * 0.6) : lit, lift = min(1, p * (o.hand ? 12 : 4)), dim = lift * (1 - smooth((p - 0.8) / 0.2)), sh = (30 + 190 * lift) * (o.hand ? 1 - 0.85 * smooth((p - 0.78) / 0.14) : 1), mx = (ft + fb) / 2, my = H / 2;
    let g = c.createLinearGradient(mx, my, mx + nx * sh, my + ny * sh); g.addColorStop(0, `rgba(0,0,0,${0.5 * dim})`); g.addColorStop(0.35, `rgba(0,0,0,${0.2 * dim})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const spot = (i, f) => [lerp(T[i][0], B[i][0], f) * W, lerp(cy - cy * T[i][1], cy + (H - cy) * B[i][1], f)];
    const dw = W / N, sx = img ? img.width / W : 0; c.save(); if (less < N || o.hand) { K.poly(c, [[-60, -300], [ft, -300], ...rim, [fb, H + 300], [-60, H + 300]]); c.clip(); }
    if (img && o.hand) c.drawImage(img, 0, 0, 2 * sx, img.height, -1, 0, 3, H);
    for (let i = 0; img && i < min(N, m + 1); i++) {
      const x0 = T[i][0] * W, x1 = B[i][0] * W, a = max(T[i + 1][0] * W - x0, B[i + 1][0] * W - x1) / dw; if (a < 0.004) continue;
      const y0 = cy - cy * (T[i][1] + T[i + 1][1]) / 2, y1 = cy + (H - cy) * (B[i][1] + B[i + 1][1]) / 2, more = i < N - 1 ? min(dw, 1.5 / a) : 0;
      if (o.hand) {
        const e0 = spot(i, 0), e1 = spot(i + 1, 0), e2 = spot(i, 1), e3 = spot(i + 1, 1), off = Math.hypot(e0[0] - e1[0] - e2[0] + e3[0], e0[1] - e1[1] - e2[1] + e3[1]), R = clamp(Math.ceil(off), 1, 6), h = H / R, over = 1.5 + off / R / 2;
        for (let j = 0; j < R; j++) {
          const p = spot(i, j / R), q = spot(i + 1, j / R), r = spot(i, (j + 1) / R), s = spot(i + 1, (j + 1) / R), ux = (q[0] - p[0] + s[0] - r[0]) / 2 / dw, uy = (q[1] - p[1] + s[1] - r[1]) / 2 / dw, vx = (r[0] - p[0] + s[0] - q[0]) / 2 / h, vy = (r[1] - p[1] + s[1] - q[1]) / 2 / h; if (ux < 0.004) continue;
          const wide = min(dw + min(dw * 2, over / ux), W - i * dw), high = min(h + over, H - j * h);
          c.save(); c.transform(ux, uy, vx, vy, (p[0] + q[0] + r[0] + s[0]) / 4 - ux * dw / 2 - vx * h / 2, (p[1] + q[1] + r[1] + s[1]) / 4 - uy * dw / 2 - vy * h / 2); c.drawImage(img, i * dw * sx, j * h * sx, wide * sx, high * sx, 0, 0, i < N - 1 ? wide : wide + min(dw, 1.5 / ux) , high); c.restore();
        } continue;
      }
      c.save(); c.transform(a, 0, (x1 - x0) / H, (y1 - y0) / H, x0, y0); c.drawImage(img, i * dw * sx, 0, min((dw + more) * sx, img.width - i * dw * sx), img.height, 0, 0, dw + more, H); c.restore();
    }
    c.restore();
    const top = (i0, i1) => { const q = [], d = i1 > i0 ? 1 : -1; for (let i = i0; i !== i1 + d; i += d) q.push(at(i, 0)); return q; }, low = (i0, i1) => { const q = [], d = i1 > i0 ? 1 : -1; for (let i = i0; i !== i1 + d; i += d) q.push(at(i, 1)); return q; };
    const face = i => (sin(T[i][2]) + sin(B[i][2])) / 2, side = (q, i0, i1, base, tint) => { if (i1 <= i0) return; const d = i => { const z = at(i, 0.5); return z[0] * nx + z[1] * ny; }, a = d(i0), b = d(i1), w = b - a || 1, g = c.createLinearGradient(nx * a, ny * a, nx * b, ny * b); let was = 0; for (let i = i0; i <= i1; i++) { was = max(was, clamp((d(i) - a) / w, 0, 1)); g.addColorStop(was, tint(face(i))); } K.poly(c, q); if (base) { c.fillStyle = base; c.fill(); } c.fillStyle = g; c.fill(); };
    side([...top(0, m0), ...rim, ...low(m1, 0)], 0, mid, null, q => q < 0.45 ? `rgba(255,246,228,${(0.13 * lit * sin(q / 0.45 * PI)).toFixed(3)})` : `rgba(24,10,4,${(0.62 * shade * (q - 0.45)).toFixed(3)})`);
    if (less < N) side([...rim, ...low(m1, N), ...top(N, m0)], mid, N, o.rear || '#E0D4B9', q => q > 0.5 ? `rgba(70,42,18,${((q - 0.5) * 0.5).toFixed(3)})` : `rgba(255,252,240,${((0.5 - q) * 0.3).toFixed(3)})`);
    const a = at(N, 0), b = at(N, 1); c.strokeStyle = '#B5A684'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }

  let ink = [], count = 0;
  function words(n) {
    if (ink[n]) return ink[n]; const el = beats[n].el, q = ink[n] = { letters: [], strips: [], cuts: [] }; if (!el) return q;
    const o = S.cv.getBoundingClientRect(); el.classList.add('flat');
    const each = (root, how, one) => { for (const z of K.spots(root, how, '.num,.sr,.go')) { z.b = z.e.tagName === 'B'; z.col = z.e.closest('footer') ? '#5A4F45' : COAL; one(z); } };
    const box = e => { const b = e.getBoundingClientRect(), k = { id: ++count, x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height, t: [] }; each(e, /[^\s-]+-?|-+/g, z => { z.x -= k.x; z.y = led && !K.unit() ? z.y - k.y : K.dot(z.v - k.y); z.low -= k.y; const l = k.t[k.t.length - 1]; if (l && l.b && z.b && abs(l.y - z.y) < 2) l.gap = z.x - l.x - l.w; k.t.push(z); }); return k; };
    const u = led ? K.unit() : 0, whole = e => { if (!u) return box(e); const r = e.getBoundingClientRect(); e.style.translate = `${round(r.left * u) / u - r.left}px ${round(r.top * u) / u - r.top}px`; const b = box(e); e.style.translate = ''; return b; };
    const line = el.querySelector('.line'); if (line && !line.classList.contains('sr')) each(line, /\S/gu, z => q.letters.push(z));
    el.querySelectorAll('.st').forEach((e, i) => { const b = whole(e); b.rot = (i % 2 ? 0.7 : -0.6) * DEG; q.strips.push(b); }); el.querySelectorAll('.cut').forEach(e => q.cuts.push(whole(e)));
    el.classList.remove('flat'); return q;
  }
  const STRIP = [[0, 0.06], [0.31, 0], [0.7, 0.05], [1, 0], [0.994, 0.52], [1, 1], [0.58, 0.95], [0.24, 1], [0.005, 0.94]];
  const CUTS = [[[0, 6], [18, 0], [41, 4], [70, 1], [100, 5], [99, 38], [100, 71], [98, 97], [66, 100], [37, 96], [2, 100], [1, 52]], [[1, 0], [33, 5], [64, 0], [99, 4], [100, 48], [98, 100], [60, 95], [28, 100], [0, 95], [2, 46]], [[2, 4], [30, 0], [58, 5], [98, 0], [100, 40], [99, 95], [71, 100], [40, 95], [0, 99], [1, 60]]].map(q => q.map(([x, y]) => [x / 100, y / 100]));
  const inked = b => art('said' + b.id, b.w, b.h, g => { g.textAlign = 'left'; g.textBaseline = 'alphabetic'; for (const z of b.t) { g.font = z.f; g.fillStyle = z.col; g.fillText(z.s, z.x, z.y); } });
  function paper(c, b, shape, dx, dy, dark, col, pen = 1, tone = CREAM, pic = null) {
    let left = pen < 1 ? pen * b.t.reduce((q, z) => q + (z.b ? z.w + (z.gap || 0) : 0), 0) : 1e4;  const go = z => { K.poly(c, shape.map(([x, y]) => [x * b.w + z * dx, y * b.h + z * dy])); c.fill(); }; c.fillStyle = `rgba(0,0,0,${dark})`; go(1); c.fillStyle = tone; go(0); if (pen < 0) return; if (pic) { c.drawImage(pic, 0, 0, b.w, b.h); if (left <= 0) return; } c.textAlign = 'left'; c.textBaseline = 'alphabetic'; for (const z of b.t) { if (!pic) { c.font = z.f; c.fillStyle = col || z.col; c.fillText(z.s, z.x, z.y); } if (z.b && left > 0) { const w = min(left, z.w + (z.gap || 0)); left -= w; c.fillStyle = RED; c.fillRect(z.x, z.low - 3, w, 3); } } }
  function printed(c, n) { c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = WHITE; let f = ''; for (const z of words(n).letters) { if (z.f !== f) c.font = f = z.f; c.fillText(z.s, z.x, z.y); } }
  const rim = (q, X) => { let i = 0; while (q[i + 1][0] < X) i++; return lerp(q[i][1], q[i + 1][1], (X - q[i][0]) / (q[i + 1][0] - q[i][0])); };
  const slap = u => u < 0.78 ? pow(u / 0.78, 1.7) : 1 - 0.07 * sin((u - 0.78) / 0.22 * PI);
  const lands = (n, i) => { if (n === 4) return (v0.wide && !v0.short ? [0.805, 0.77, 0.855] : [0.78, 0.795, 0.855])[i]; const m = words(n).strips.length - 1, a = v0.wide ? m ? 0.74 : 0.82 : 0.78; return a + i * (m > 0 ? min(0.075, (0.855 - a) / m) : 0); };
  function strips(c, n, x) {
    words(n).strips.forEach((b, i) => { const a = lands(n, i), u = seg(x, a, a + 0.125); if (u <= 0) return; const e = 1 - slap(u), go = 1 - sin(min(1, u / 0.78) * PI / 2), k = 1 + 0.12 * e; c.save(); c.translate(b.x + b.w / 2 - go * (b.x + b.w * 1.12), b.y + b.h / 2 - 5 * e); c.rotate(b.rot + 0.05 * go * (i % 2 ? -1 : 1)); c.scale(k, k); c.translate(-b.w / 2, -b.h / 2); paper(c, b, STRIP, 2 + 9 * e, 3 + 14 * e, 0.26, COAL); c.restore(); });
  }

  const logoW = (id, h) => { if (!Logos.names) return Logos.w(id, h); S.ctx.font = `800 ${h / Logos.even(id, 1) * 0.98}px Bricolage, sans-serif`; return S.ctx.measureText(Logos.name(id)).width; };
  function sticker(c, q, x) {
    const u = seg(x, q.at, q.at + 0.125); if (u <= 0 && !collecting) return; const e = 1 - slap(u), go = 1 - sin(min(1, u / 0.78) * PI / 2), k = 1 + 0.12 * e, lw = q.lw, pic = art('logo' + q.id + round(q.z * 4), lw + 4, q.z + 4, g => Logos.draw(g, q.id, 2, 2, q.z, q.ink));
    const edge = (dx, dy) => { K.poly(c, CUTS[q.s].map(([X, Y]) => [(X - 0.5) * q.w + dx, (Y - 0.5) * q.h + dy])); c.fill(); }; c.save(); c.translate(q.x - go * (q.x + q.w * 0.62), q.y - 5 * e); c.rotate(q.r + 0.05 * go); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.26)'; edge(2 + 9 * e, 4 + 14 * e); c.fillStyle = WHITE; edge(0, 0); c.drawImage(pic, -lw / 2 - 2, -q.z / 2 - 2, lw + 4, q.z + 4); c.restore();
  }

  const news = i => { const q = a => a[floor(hash(i * 3.7 + a.length) * a.length)], sk = q([['#D9D2C5', '#BDB5A7'], ['#C6BEB0', '#A9A194'], ['#ADA598', '#918A7E'], ['#958D81', '#7B746A']]), top = q(['#F7F1E3', '#8C847A', '#DDD5C6', '#5C5550', '#B8B0A3', '#F7F1E3', '#A39A8D']); return { skin: sk[0], skin2: sk[1], eye: COAL, hair: q([COAL, '#3A3532', '#26211E']), top, top2: top === '#5C5550' || top === '#8C847A' ? '#D9D2C5' : '#4A4440', arm: top, bottom: q(['#4A4440', '#6E665E', '#5C5550']), bottom2: '#37312D', shoe: COAL, item: q(['#4A4440', '#8C847A', '#26211E']), shade: 'rgba(0,0,0,.13)', arm2: '', sole: '' }; };
  function one(i, h, pose, b, extra, name = 'x') { const k = h / 300, w = (extra ? 350 : 230) * k, H = (extra ? 400 : 372) * k, L = People.LOOKS[i % 20]; return { w, h: H, a: cut(`one${i}${pose}${extra ? name : ''}`, w, H, g => { g.translate(w / 2, H - 10 * k); g.scale(k, k); People.draw(g, L, pose, 0, news(i)); if (extra) extra(g); }, b), oy: 10 * k }; }
  function hot(h, b, pose, extra) { const k = h / 300, w = 230 * k, H = 372 * k; return { w, h: H, a: cut('hot' + pose + (extra ? P.x2.mirror ? 'xm' : 'x' : ''), w, H, g => { g.translate(w / 2, H - 10 * k); g.scale(k, k); People.draw(g, People.HERO, pose, 0, S.HOTPAL); if (extra) extra(g); }, b), oy: 10 * k }; }
  const putOne = (c, q) => c.drawImage(q.a, -q.w / 2, q.oy - q.h, q.w, q.h);

  const TALL = 1.22; let CAP = 0.7 * TALL;
  function line(str, size) { let x = 0; const ch = [...str].map((s, i) => { const q = { s, x, w: K.width(S.ctx, s, size, { track: 0 }), r: (hash(i * 7 + str.length) - 0.5) * 0.045 }; x += q.w * 0.95; return q; }); return { str, size, w: x, cap: CAP * size, ch }; }
  const numeral = (str, w, capMax) => line(str, min(100 * w / line(str, 100).w, capMax / CAP));
  function digit(c, s, size, w, col) { const b = max(3, size * 0.034), d = max(2.5, size * 0.03), m = b + d + 4, W = w + m * 2, cap = CAP * size, h = cap * 1.12 + m * 2, down = cap * 0.06 + m; c.drawImage(cut(`n${s}${round(size)}${col}`, W, h, g => { g.translate(m, h - down); g.scale(1, TALL); K.type(g, s, 0, 0, size, { col, track: 0 }); }, b, { thick: d, side: col === RED ? '#7E1811' : DEEP, fine: 1 }), -W / 2, down - h, W, h); }
  function numbers(c, L, x, base, rise, col, t, hop = 0) { L.ch.forEach((q, i) => stand(c, x + q.x + q.w / 2, base, rise((x + q.x + q.w / 2) / v0.W, i), q.r + sin(t * 1.1 + i * 1.9) * 0.006, g => { if (hop) g.scale(1 + hop * 0.5, 1 + hop); digit(g, q.s, L.size, q.w, col); }, q.w * 0.8)); }

  const sitting = (t, look) => { const a = sin(t * 3.1), b = sin(t * 3.1 + 2.2); return Hero.pose({ nx: 50 + a * 9, ny: -52 - max(0, a) * 10, fx: 38 + b * 9, fy: -50 - max(0, b) * 10, aN: 0.5, eN: 0.35, aF: -0.55, eF: -0.1, lean: 0.03 * sin(t * 1.3), head: look || 0, smile: 0.7, eye: t * 0.31 % 1 < 0.035 ? 0 : 1 }); };
  function seat(c, id, x, y, h, t, dir, q) { const w = h * 0.86, H = h * 1.25, k = h / 300, a = puppet(id, w, H, twelfth(t).toFixed(2) + (q ? 'q' + q.k : ''), g => { g.translate(w * 0.42, h * 1.13); g.scale(k, k); Hero.draw(g, Object.assign(sitting(twelfth(t)), q && q.o), S.HOTPAL); }, max(2.2, h * 0.026)); c.save(); c.translate(x, y); c.scale(dir, 1); c.drawImage(a, -w * 0.42, -h * 1.13 + 104 * k, w, H); c.restore(); }

  const TILT = { 9: -1.1, 10: -1, 6: -0.35 };
  function reach(g, i) {
    const a = TILT[i], x0 = 20, y0 = -206, x1 = 44 + 18 * cos(a) - 28 * sin(a), y1 = -236 + 18 * sin(a) + 28 * cos(a), dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), bow = 1.7 * sqrt(max(0, 54 * 54 - d * d / 4)) / d;
    g.lineCap = 'round'; g.lineWidth = 20; for (const col of [news(i).arm, news(i).shade]) { g.strokeStyle = col; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 - dy * bow, (y0 + y1) / 2 + dx * bow, x1, y1); g.stroke(); }
  }
  function horn(g, i) {
    g.save(); g.translate(44, -236); g.rotate(TILT[i]);
    g.fillStyle = DEEP; g.fillRect(12, 6, 12, 26); g.fillStyle = RED; K.poly(g, [[-4, -9], [-4, 11], [78, 44], [78, -42]]); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.ellipse(78, 1, 13, 44, 0, 0, TAU); g.fill(); g.fillStyle = DEEP; g.beginPath(); g.ellipse(80, 1, 8, 33, 0, 0, TAU); g.fill();
    g.fillStyle = news(i).skin2; g.beginPath(); g.arc(18, 28, 10, 0, TAU); g.fill(); g.restore();
  }
  function shouter(i, h, b) { const k = h / 300, w = 350 * k, H = 400 * k, L = i === 10 ? Object.assign({}, People.LOOKS[i], { item: '' })  : People.LOOKS[i]; return { w, h: H, a: cut('shout' + i, w, H, g => { g.translate(w / 2, H - 10 * k); g.scale(k, k); reach(g, i); People.draw(g, L, 'stand', 0, news(i)); horn(g, i); }, b), oy: 10 * k }; }
  function shout(c, x, y, a, z, u) {
    for (let i = 0; i < 3; i++) { const k = clamp(u * 3 - i * 0.45, 0, 1) * (1 - seg(u, 0.8 + i * 0.03, 0.97)); if (k <= 0.02) continue; const r = z * (0.5 + i * 0.46) * (0.7 + 0.3 * back(k)); c.strokeStyle = CREAM; c.lineWidth = z * 0.17 * k; c.lineCap = 'butt'; c.beginPath(); c.arc(x, y, r, a - 0.5, a + 0.5); c.stroke(); }
  }
  let hey = -9;
  function pageName(c, x, t, v) {
    const p = P.name, d = p.disc; ground(c, 0, v, p.floor);
    stand(c, d.x, d.y + d.r, up(x, 0.78, 1.1, 0.34), 0, g => { g.fillStyle = CREAM; g.beginPath(); g.arc(0, -d.r, d.r + 5, 0, TAU); g.fill(); g.fillStyle = COAL; g.beginPath(); g.arc(0, -d.r, d.r, 0, TAU); g.fill(); });
    p.men.forEach((m, i) => { const r = up(x - (i > 1 ? 0.09 : 0), m.x / v.W, 1.9), q = shouter(m.i, m.h, max(3, m.h * 0.016)); if (r <= 0.012) return;
      const u = v.still ? 0.6 : t - hey < 1 ? t - hey : (t * 0.42 + i * 0.37) % 1, puff = bell(seg(u, 0, 0.3)) * 0.03;
      stand(c, m.x, m.y, r, m.rot + sin(t * 1.2 + i * 2) * 0.012, g => { g.scale(m.dir * (1 + puff), 1 - puff); putOne(g, q); const z = m.h / 300, a = TILT[m.i]; shout(g, (44 + cos(a) * 92) * z, (-236 + sin(a) * 92) * z, a, 56 * z, x > 0.9 ? u : 0); }); });
    const ri = v.wide ? 1 - pow(1 - seg(x, 0.13, 0.98), 1.8) : back(seg(x, 0.2, 1), 0.9), sunk = 1 - ri;  if (ri > 0.02) stand(c, p.me.x, p.me.y + sunk * p.me.h * 0.62, 1 - 0.16 * max(0, sunk), sin(t * 0.8) * 0.004 - 0.1 * sunk, g => { if (!K.photo(g, 'me-red.webp', 0, 0, p.me.h)) K.me(g, 0, p.me.h * 0.42, p.me.h * 1.15, 'crossed', t, 'kurta'); });
    const rc = back(seg(x, 0.84, 0.985), 2), he = p.sit; if (rc > 0.012) stand(c, he.x, he.y, rc, 0, g => { const j = v.still ? 0 : bell(seg(t - hey < 1 ? t - hey : (t * 0.42 + 0.37) % 1, 0.1, 0.4)); seat(g, 'sit1', 0, 0, p.sit.h, t, p.sit.dir, { k: round(j * 4), o: { lean: -0.16 * j, oh: j > 0.4 ? 1 : 0 } }); });
  }

  const LOOK = [0.12, -0.16, -0.42, -0.62], standing = (i, blink) => Gurman.at('idle', 0.6, { aL: 0.46, eL: -2.72, hL: 'fist', aR: 0.36, eR: -0.1, hip: 0.8, turn: 0.02, blink, look: LOOK[i], ex: -0.5 * i / 3, brow: 0.35 * i / 3, smile: 0.7 + 0.3 * i / 3 });
  function him(i, blink) { const m = P.arr.me, k = m.k, w = 156 * k, h = min(320 * k, v0.H - m.y + 58 * k + 12), b = clamp(k * 2.9, 3.5, 9); return { w, h, a: cut(`him${i}${blink ? 'b' : ''}`, w, h, g => { g.translate(w / 2, 58 * k - Gurman.face.y * k); g.scale(k, k); Gurman.draw(g, standing(i, blink), 'kurta'); }, b, { thick: b * 0.55 }) }; }
  let hopped = { i: -1, t: -9 };
  const rise = (u, k, cap) => { const r = back(u, k); return r <= 1 ? r : 1 + (r - 1) * min(1, (cap - 1) * 27 * (k + 1) * (k + 1) / (4 * k * k * k)); };
  const roof = (n, x0, x1) => words(n).letters.reduce((q, z) => z.x < x1 && z.x + z.w > x0 ? max(q, z.y + z.z * 0.24) : q, -99);
  function pageArr(c, x, t, v, a) {
    const p = P.arr, m = p.me; ground(c, 1, v, p.floor); numbers(c, p.num, p.nx, p.base, X => last(x, X), RED, t);
    p.team.forEach((q, i) => { const late = q.late >= 0, r = up(x, q.x / v.W, 1.5) * (late ? v.still ? 1 : v.wide ? back(seg(x, 0.59 + q.late * 0.08, 0.74 + q.late * 0.08), 2) : back(seg(a, 0.04 + q.late * 0.075, 0.34 + q.late * 0.075), 2) : 1), z = t - hopped.t, hop = hopped.i === i && z < 0.5 ? bell(z / 0.5) : late && !v.still ? bell(seg(a, 0.95 + q.late * 0.09, 1.3 + q.late * 0.09)) * 0.7 : 0;
      const o = one(q.i, q.h, hop > 0.05 && q.late !== 3 ? 'cheer' : 'stand', max(2.5, q.h * 0.013)); if (collecting) one(q.i, q.h, 'cheer', max(2.5, q.h * 0.013)); if (r <= 0.012) return;
      stand(c, q.x, q.y - hop * q.h * 0.07, r, sin(t * 1.1 + i * 1.7) * 0.009, g => { foot(g, q.h * 0.2); g.scale(q.dir, 1); putOne(g, o); }, q.h * 0.34); });
    const e = v.still ? 0 : a < 2 ? K.hold(a, 0.05, 0.3, 1.5, 1.8) : K.hold((t + 5) % 8.5, 0, 0.25, 1.4, 1.7), look = round(e * 3), wink = !v.still && t % 4.3 > 4.17, o = him(look, wink && (look === 0 || look === 3) ? 1 : 0); if (collecting) { for (const i of [1, 2, 3]) him(i, 0); him(0, 1); him(3, 1); }
    if (!m.cap) { const w = 56 * m.k, q = roof(1, m.x - w - 14, m.x + w); m.cap = q < 0 ? 2 : max(1.004, (v.H + 6 - q - 5) / (v.H + 6 - m.y + 50 * m.k)); }
    const ri = v.wide ? 1 - pow(1 - seg(x, 0.08, 0.96), 1.5) : rise(seg(x, 0.1, 0.95), 1.25, m.cap), sunk = max(0, 1 - ri);
    stand(c, m.x, v.H + 6 + sunk * max(20, v.bot - 6 - m.y - 30 * m.k), max(1, ri), sin(t * 0.8) * 0.0035 - 0.05 * sunk, g => { g.scale(1, 1 + 0.0022 * sin(t * 1.7)); g.drawImage(o.a, -o.w / 2, m.y - 58 * m.k - v.H - 6, o.w, o.h); });
  }

  const TAKES = [['kurta', CREAM, RED], ['suit', '#F6C9A8', '#C9564A'], ['tee', '#F0A396', CREAM], ['vest', '#D9CBAA', DEEP], ['ride', '#F1D9B8', '#E8594C'], ['formal', '#EFA79C', COAL]];
  const cams = [0, 1, 2].map(i => ({ a: document.createElement('canvas'), key: '', take: i, pop: -9 }));
  function phone(c, i, w, h, t, on = 1) {
    const m = cams[i], k = S.dpr, e = w * 0.055, sw = w - e * 2, sh = h - e * 2.6, b = max(3, w * 0.026), M = b * 2 + 6, n = floor(t * 12 + i / 3), flash = !S.still && t - m.pop < 0.11, key = `${n}|${m.take}|${round(w)}|${k}|${flash}|${!i && K.has('me-head.webp')}`;
    c.drawImage(cut('phone' + round(w), w + M * 2, h + M * 2, g => { g.translate(M, M); g.fillStyle = COAL; K.box(g, 0, 0, w, h, w * 0.13); g.fill(); g.fillStyle = '#4A4440'; K.box(g, w * 0.38, e * 0.55, w * 0.24, e * 0.42, e * 0.2); g.fill(); }, b, { thick: b * 0.8 }), -w / 2 - M, -h - M, w + M * 2, h + M * 2);
    if (m.key !== key && !collecting) {
      m.key = key; const W = ceil(sw * k), H = ceil(sh * k), g = m.a.getContext('2d'), [fit, bg, sun] = TAKES[m.take], u = n / 12 + i * 1.7, say = max(0, 0.3 + 0.42 * sin(u * 11) * sin(u * 2.9)), d = i === 1 ? -1 : 1; if (m.a.width !== W || m.a.height !== H) { m.a.width = W; m.a.height = H; }
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, sw, sh); g.save(); K.box(g, 0, 0, sw, sh, w * 0.085); g.clip(); g.fillStyle = bg; g.fillRect(0, 0, sw, sh); g.fillStyle = sun; g.beginPath(); g.arc(sw * (i ? 0.5 + d * 0.12 : 0.5), sh * (i ? 0.4 : 0.41), sw * (i ? 0.56 : 0.57), 0, TAU); g.fill();
      if (!i && K.has('me-head.webp')) K.photo(g, 'me-head.webp', sw * (0.5 + 0.008 * sin(u * 1.1)), sh + sw * 0.03, sh * (0.815 + 0.012 * sin(u * 0.7)));
      else { const z = sw * 0.62 / (2 * Gurman.face.r); g.save(); g.translate(sw * [0.5, 0.355, 0.595][i], sh * 0.4 - Gurman.face.y * z);  g.scale(z, z); Gurman.draw(g, Gurman.at('idle', u, { bust: true, talk: say, look: -d * 0.12 + 0.2 * sin(u * 0.8), ex: 0.3 * sin(u * 0.8), brow: 0.15 + 0.5 * say, smile: 0.7, turn: 0.03 * sin(u * 1.4) }), fit); g.restore(); }
      const ph = sw * 0.17, pw = sw * (i ? 0.56 : 0.72), px = (sw - pw) / 2 + (i ? d * sw * 0.13 : 0), py = sh - ph * 1.6; g.fillStyle = 'rgba(27,23,21,.9)'; K.box(g, px, py, pw, ph, ph / 2); g.fill(); g.fillStyle = CREAM; const bars = i ? 9 : 13; for (let j = 0; j < bars; j++) { const q = ph * (0.14 + 0.72 * (i ? say : 0.35) * abs(sin(u * 9 + j * 1.9))), x = px + pw * (0.14 + 0.72 * j / (bars - 1)); g.fillRect(x - ph * 0.06, py + ph / 2 - q / 2, ph * 0.12, q); }
      if (flash) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 0, sw, sh); } g.restore();
    }
    if (on > 0) { c.globalAlpha = on; c.drawImage(m.a, -w / 2 + e, -h + e * 1.5, sw, sh); c.globalAlpha = 1; }
  }
  function tag(c, x, y, words, z, r, u) {
    if (u <= 0) return; c.font = `700 ${z}px ${TYPED}`; const w = c.measureText(words).width + z * 1.3, h = z * 1.75, e = 1 - slap(u), k = 1 + 0.22 * e; c.save(); c.translate(x + w / 2, y + h / 2 - e * (y + h * 2)); c.rotate(r + 0.3 * e); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-w / 2 + 2 + 5 * e, -h / 2 + 4 + 9 * e, w, h); c.fillStyle = CREAM; K.poly(c, [[-w / 2, -h / 2 + 1], [w * 0.1, -h / 2 - 1], [w / 2, -h / 2 + 1], [w / 2 - 2, h / 2], [-w * 0.15, h / 2 + 1], [-w / 2 + 2, h / 2 - 1]]); c.fill(); c.fillStyle = COAL; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(words, -w / 2 + z * 0.65, 1); c.textBaseline = 'alphabetic'; c.restore();
  }
  const SNAP = 1.5, TORN = [[-0.5, 0.03], [-0.31, -0.13], [-0.13, 0.08], [0.05, -0.1], [0.23, 0.12], [0.39, -0.06], [0.5, 0.05]];
  function cost(c, p, a, r, still) {
    if (r <= 0.012) return; const { x, y, w, h, z } = p, m = w * p.part, off = still ? 1 : seg(a, SNAP, SNAP + 0.4), f = still ? 1 : back(off, 1.6), edge = d => TORN.map(([j, i]) => [m + d + (off > 0 ? i * h : 0), j * h]);
    c.save(); c.translate(x, y + h / 2); c.scale(1, r); c.textBaseline = 'middle';
    const piece = (pts, mid, dx, dy, rot, words, size, alpha) => { c.save(); c.translate(mid + dx, dy); c.rotate(rot); c.translate(-mid, 0); c.save(); c.translate(2, 4); c.fillStyle = 'rgba(0,0,0,.25)'; K.poly(c, pts); c.fill(); c.restore(); c.fillStyle = CREAM; K.poly(c, pts); c.fill(); c.globalAlpha = alpha; c.fillStyle = COAL; c.font = `700 ${size}px ${TYPED}`; c.textAlign = 'center'; c.fillText(words, mid, 1); c.restore(); };
    piece([[0, -h / 2 + 1], [m / 2, -h / 2 - 1], ...edge(off > 0 ? 0 : 1), [m / 2, h / 2 + 1], [2, h / 2]], m / 2, 0, 0, 0, 'Cost per video', z, 1);
    piece([...edge(0).reverse(), [(m + w) / 2, -h / 2 - 1], [w, -h / 2 + 1], [w - 2, h / 2 - 1], [(m + w) / 2, h / 2 + 1]], (m + w) / 2, f * h * 0.24, f * h * 0.42, f * 0.05, '60% less', z * 1.3, still ? 1 : seg(a, SNAP + 0.05, SNAP + 0.2));
    if (!off) { c.strokeStyle = '#A3978A'; c.lineWidth = 1.6; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(m, -h / 2 + 2); c.lineTo(m, h / 2 - 2); c.stroke(); c.setLineDash([]); }
    if (off > 0 && !still && a < SNAP + 0.75) { const u = a - SNAP; c.fillStyle = CREAM; for (let i = 0; i < 10; i++) { const q = hash(i + 3) - 0.5, k = h * (0.06 + 0.08 * hash(i + 5)) * (1 - seg(u, 0.45, 0.75)); c.save(); c.translate(m + q * h * (0.4 + u * 9), -h * 0.2 - u * h * (3.4 + 3 * hash(i + 9)) + u * u * h * 12); c.rotate(u * 18 * q + i); c.fillRect(-k, -k * 0.6, k * 2, k * 1.2); c.restore(); } }
    c.textBaseline = 'alphabetic'; c.restore();
  }
  function pageVid(c, x, t, v, a) {
    const p = P.vid; ground(c, 2, v, p.floor); const r = v.wide ? back(seg(x, 0.13, 0.36), 1.15) : up(x, 0.62, 1.15, 0.32), e = v.wide ? back(seg(x, 0.38, 0.95), 1.1) : back(seg(x, 0.58, 0.985), 1.3);
    [2, 1, 0].forEach(i => { const m = cams[i], d = i === 1 ? -1 : 1, q = i ? e : 0, k = (i ? 0.86 : 1) * (1 + 0.05 * bell(seg(t - m.pop, 0, 0.3))), X = p.cx + d * q * p.off, y = p.base2 - (i ? p.ph * 0.055 * q : 0);
      stand(c, X, y, i && q < 0.03 ? 0 : r, i ? d * 0.11 * q : 0, g => { g.scale(k, k); phone(g, i, p.pw, p.ph, v.still ? 0.4 : t, i ? 1 : seg(r, 0.95, 1));  }, p.pw * 0.9);
      tag(c, X + (i ? d * p.pw * 0.12 - p.tag : -p.tag), y - p.ph * k * 1.0 - p.tag * 0.5, i ? 'AI' : 'Real', p.tag, i ? d * 0.11 : -0.03, i ? seg(x, 0.85 + i * 0.03, 0.915 + i * 0.03) : v.wide ? seg(x, 0.42, 0.54) : seg(x, 0.72, 0.83)); });
    p.logos.forEach(q => sticker(c, q, v.still ? 1 : x));
    const done = v.still || a > SNAP + 0.3, leap = v.still ? 0 : bell(seg(a, SNAP - 0.5, SNAP)) + 0.12 * bell(seg(a, SNAP - 0.8, SNAP - 0.52)) * -1, joy = done && !v.still ? abs(sin(t * 3.5)) * 0.05 * (1 - seg(a, SNAP + 1.6, SNAP + 2.6)) : 0, o = hot(p.man.h, 2.4, leap > 0.05 || done && (v.still || joy > 0.012 || sin(t * 0.9) > 0.7) ? 'cheer' : 'stand'); if (collecting) hot(p.man.h, 2.4, 'cheer');
    cost(c, p.cost, a, up(x, 0.45, 1.3), v.still); const sink = v.still ? 1 : back(seg(a, SNAP, SNAP + 0.4), 1.6) * +(a >= SNAP); stand(c, p.man.x + sink * p.cost.h * 0.24, p.man.y + sink * p.cost.h * (0.42 + p.man.dip) - (max(0, leap) * p.man.up + joy) * p.man.h, up(x, 0.9, 1.6), sink * 0.05, g => { g.scale(-1, 1 + min(0, leap)); putOne(g, o); }, p.man.h * 0.3);
    numbers(c, p.num, p.nx, p.base, X => last(x, X), COAL, t);
  }
  const which = (x, y) => { const p = P.vid; for (const i of [0, 1, 2]) { const q = p.cx + (i ? (i === 1 ? -1 : 1) * p.off : 0), k = i ? 0.86 : 1; if (abs(x - q) < p.pw * k * 0.5 && y < p.base2 && y > p.base2 - p.ph * k * 1.04) return i; } return -1; };

  function pipe(c, pts, w, k) {
    if (k <= 0) return; let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const line = (q, col, o) => { c.save(); c.translate(0, o || 0); c.strokeStyle = col; c.lineWidth = q; c.lineCap = 'butt'; if (k < 1) c.setLineDash([len * k, len * 2]); c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.arcTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w * 0.62); c.lineTo(...pts[pts.length - 1]); c.stroke(); c.restore(); };
    line(w + 9, CREAM); line(w, DEEP); line(w * 0.8, RED, -w * 0.07); line(w * 0.12, LIGHT, -w * 0.27);
  }
  const collar = (c, x, y, w, h, tall) => { c.fillStyle = CREAM; K.box(c, x - 4, y - h / 2 - 4, w + 8, h + 8, 4); c.fill(); c.fillStyle = DEEP; c.fillRect(x, y - h / 2, w, h); c.fillStyle = RED; tall ? c.fillRect(x, y - h / 2, w * 0.8, h) : c.fillRect(x, y - h / 2, w, h * 0.8); c.fillStyle = LIGHT; tall ? c.fillRect(x + w * 0.14, y - h / 2, w * 0.1, h) : c.fillRect(x, y - h / 2 + h * 0.12, w, h * 0.09); };
  function door(c, x, y, w, h) { c.fillStyle = CREAM; c.fillRect(x - 8, y - h - 8, w + 16, h + 8); c.fillStyle = '#F6C9A8'; c.fillRect(x, y - h, w, h); c.fillStyle = WHITE; K.poly(c, [[x, y], [x + w * 0.2, y - h * 0.24], [x + w, y - h * 0.24], [x + w, y]]); c.fill(); }
  function leaf(c, x, y, w, h) { c.fillStyle = EDGE; K.poly(c, [[x + w, y - h], [x + w * 1.62, y - h * 1.09], [x + w * 1.62, y + h * 0.09], [x + w, y]]); c.fill(); c.fillStyle = CREAM; c.fillRect(x + w, y - h - 8, 8, h + 8); c.fillStyle = COAL; c.beginPath(); c.arc(x + w * 1.16, y - h * 0.47, 3, 0, TAU); c.fill(); }
  const ROW = [6, 12, 2, 17, 26, 9, 36, 11, 21, 15, 38];
  function link(g) {
    g.save(); g.translate(26, -146); g.rotate(-0.1); g.fillStyle = WHITE; K.box(g, -31, -23, 62, 46, 6); g.fill(); g.fillStyle = RED; K.box(g, -26, -18, 52, 36, 4); g.fill(); g.fillStyle = WHITE; if (P.x2.mirror) g.scale(-1, 1); K.poly(g, [[-8, -11], [-8, 11], [12, 0]]); g.fill(); g.restore();
  }
  function queue(c, q, row, a, ready, show, z) {
    const n = q.slots, beat = S.still ? 40 : max(0, a - 0.75 - row * 0.8) / 1.7 + 40, st = floor(beat), m = ease(seg(beat - st, 0, 0.42));
    for (let j = n - 1; j >= 0; j--) {
      const u = j + m, turn = st - j, id = ((turn * (row ? 4 : 3) + row * 5) % ROW.length + ROW.length) % ROW.length, h = q.h * (0.95 + 0.1 * hash(id)); let x, y = q.floor, rot = 0;
      if (u < 1) { x = lerp(q.mouth - h * 0.1, q.mouth + h * 0.24, ease(u)); y = q.pipeY + h * 0.03; rot = -PI / 2; } else if (u < 2) { const e = u - 1, top = q.pipeY + h * 0.03; x = lerp(q.mouth + h * 0.24, q.land, sin(e * PI / 2)); y = lerp(top, q.floor, min(1, e * e * 1.7)); rot = -Math.acos(min(1, max(0, (y - top) / h))) * (1 - smooth(seg(e, 0.64, 0.96))) + 0.12 * bell(seg(e, 0.7, 1));  } else x = q.land + q.step * (u - 2);
      const r = u < 2 ? +ready : show(x / v0.W); if (r <= 0.012) continue;
      const walk = u >= 2 && m > 0 && m < 1, a = (((turn - 39 - row * n) % (n * 2 + 1)) + n * 2 + 1) % (n * 2 + 1) === 0  ? hot(z, 2.4, 'stand', link) : one(ROW[id], z, 'stand', 2.4, link, P.x2.mirror ? 'linkm' : 'link'); c.save(); if (u < 2) { c.beginPath(); c.rect(q.mouth - P.x2.w * 0.12, 0, v0.W * 2, v0.H); c.clip(); } if (x > q.door - 4) { c.beginPath(); c.rect(0, q.floor - q.h * 2, q.door + q.dw, q.h * 2.2); c.clip(); }
      if (u > 1.9) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, q.floor + 1, h * 0.15, 3, 0, 0, TAU); c.fill(); }
      c.translate(x, y - (walk ? abs(sin(m * PI * 2)) * h * 0.035 : 0)); c.rotate(rot + (walk ? sin(m * PI * 2) * 0.06 : 0)); c.transform(1, 0, (1 - r) * -0.35, r, 0, 0); c.scale(h / z, h / z); putOne(c, a); c.restore();
    }
  }
  function pageX2(c, x, t, v, a) {
    const p = P.x2, X = q => p.mirror ? 1 - q : q; ground(c, 3, v, p.floor); c.save(); if (p.mirror) { c.translate(v.W, 0); c.scale(-1, 1); }
    const k1 = p.mirror ? seg(x, 0.05, 0.3) : seg(x, 0.42, 0.74), k2 = p.mirror ? seg(x, 0.25, 0.62) : seg(x, 0.6, 0.92), dx = (k1 - 1) * (p.a.mouth + p.w * 0.6), dr = i => back(p.mirror ? seg(x, 0.42 + i * 0.1, 0.6 + i * 0.1) : seg(x, 0.1 + i * 0.13, 0.36 + i * 0.13), 1.4), rows = [p.a, p.b];
    if (collecting) { ROW.forEach(i => one(i, p.a.h, 'stand', 2.4, link, p.mirror ? 'linkm' : 'link')); hot(p.a.h, 2.4, 'stand', link); }
    rows.forEach((q, i) => { const r = dr(i); if (r <= 0.012) return; if (i || p.a.floor < p.floor) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(q.mouth - p.w * 0.2, q.floor - 1, v.W, 3); } stand(c, q.door + q.dw / 2, q.floor, r, 0, g => { g.translate(-q.door - q.dw / 2, -q.floor); door(g, q.door, q.floor, q.dw, q.dh); }); });
    queue(c, p.a, 0, a, k1 >= 1, q => p.mirror ? up(x, 1 - q, 1.5, 0.22) : up(x, q, 1.5, 0.22), p.a.h);
    queue(c, p.b, 1, a, k2 >= 1, q => v.still ? 1 : p.mirror ? back(seg(x, 0.4 + 0.8 * q, 0.57 + 0.8 * q), 1.5) : back(seg(a, 0.05 + 0.4 * q, 0.35 + 0.4 * q), 1.5), p.a.h);
    rows.forEach((q, i) => { const r = dr(i); stand(c, q.door + q.dw / 2, q.floor, r, 0, g => { g.translate(-q.door - q.dw / 2, -q.floor); leaf(g, q.door, q.floor, q.dw, q.dh); }); });
    if (k1 > 0) { c.save(); c.translate(dx, 0);
      if (k2 > 0) { pipe(c, [[p.join, p.a.pipeY], [p.join, p.b.pipeY], [p.b.mouth, p.b.pipeY]], p.w, k2); const R = p.w * 0.62, L1 = p.b.pipeY - p.a.pipeY - R, L2 = R * PI / 2, d = k2 * (p.b.pipeY - p.a.pipeY + p.b.mouth - p.join), z = clamp((d - L1) / L2, 0, 1) * PI / 2; c.save();
        if (d < L1) c.translate(p.join, p.a.pipeY + d); else if (d < L1 + L2) c.translate(p.join + R - R * cos(z), p.b.pipeY - R + R * sin(z)); else c.translate(min(p.b.mouth, p.join + R + d - L1 - L2), p.b.pipeY); c.rotate(PI / 2 - z); collar(c, -p.w * 0.12, 0, p.w * 0.24, p.w * (1.24 + 0.14 * bell(seg(x, 0.88, 0.985)))); c.restore(); }
      pipe(c, [[-12, p.a.pipeY], [p.a.mouth / 2, p.a.pipeY], [p.a.mouth, p.a.pipeY]], p.w, 1); if (k2 > 0) { const e = back(seg(k2, 0, 0.35), 2); c.save(); c.translate(p.join, p.a.pipeY + p.w * 0.56); c.scale(e, e); collar(c, -p.w * 0.6, 0, p.w * 1.2, p.w * 0.22); c.restore(); }
      collar(c, p.a.mouth - p.w * 0.12, p.a.pipeY, p.w * 0.24, p.w * 1.24); c.restore(); }
    c.restore(); numbers(c, p.num, p.nx, p.base, X => last(x, X), RED, t);
  }

  const DOLLS = 92, PER = 10, LAST = floor((DOLLS - 1) / PER);
  const FALL = [0, 0.1, 0.36, 0.76, 0.95, 1.22, 1.38, 1.6, 1.73, 1.95], LONG = [0, 0.36, 0.44, 0.28, 0.34, 0.24, 0.3, 0.21, 0.27, 0.46], ALL = 2.41;
  const toy = { waves: [], again: -99, from: 0 };
  const FIRST = 2.25, OVER = 2.42;
  function showing(a, t) { const u = t - toy.again; if (a > 90) return [1, 9]; if (u > 1.3) return [1, toy.again > -90 ? u - 1.16 : (v0.wide ? OVER : FIRST) + a]; if (u < 0.34) return [1, toy.from * (1 - ease(u / 0.34))]; if (u < 0.6) return [1 - ease(seg(u, 0.34, 0.6)), 0]; return [ease(seg(u, 0.76, 1.18)), max(0, u - 1.16)]; }
  function doll(kind, tone, w, h) {
    const m = ceil(min(w, h) * 0.16) + 2, s = min(w, h * 1.12), sy = h * 0.4, hy = h * 0.66;
    return { m, a: art(`doll${kind}${tone}`, w + m * 2, h + m * 2, g => {
      const limb = (x0, y0, x1, y1, x2, y2, a) => { g.lineWidth = a; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); };
      const body = col => { g.fillStyle = g.strokeStyle = col; g.lineCap = g.lineJoin = 'round';
        for (const e of [-1, 1]) { limb(e * s * 0.09, sy, e * w * 0.33, sy - h * 0.04, e * w / 2, 0, s * 0.155); if (kind) limb(e * s * 0.12, hy + h * 0.06, e * w * 0.27, h * 0.92, e * w / 2, h, s * 0.15); else limb(e * s * 0.085, hy, e * w * 0.2, h * 0.86, e * w / 2, h, s * 0.18); }
        g.beginPath(); if (kind) { g.moveTo(-s * 0.13, sy - s * 0.05); g.quadraticCurveTo(0, sy - s * 0.12, s * 0.13, sy - s * 0.05); g.lineTo(s * 0.3, hy + h * 0.1); g.quadraticCurveTo(0, hy + h * 0.18, -s * 0.3, hy + h * 0.1); } else { g.moveTo(-s * 0.17, sy - s * 0.04); g.quadraticCurveTo(0, sy - s * 0.12, s * 0.17, sy - s * 0.04); g.lineTo(s * 0.16, hy + s * 0.05); g.quadraticCurveTo(0, hy + s * 0.12, -s * 0.16, hy + s * 0.05); } g.closePath(); g.fill();
        g.beginPath(); g.arc(0, h * 0.16, s * 0.205, 0, TAU); g.fill(); };
      g.translate(m + w / 2, m); if (tone === 'shade') return body('#A3251B'); if (tone === 'back') return body('#C6B690');
      body('#F6EEDC'); g.save(); g.beginPath(); g.rect(0, -m, w, h + m * 2); g.clip(); body('#DECFB1'); g.restore();
      const cy = h * 0.16; for (const e of [-1, 1]) { g.fillStyle = COAL; g.beginPath(); g.arc(e * s * 0.076, cy - s * 0.02, s * 0.028, 0, TAU); g.fill(); g.fillStyle = 'rgba(216,56,44,.34)'; g.beginPath(); g.arc(e * s * 0.128, cy + s * 0.055, s * 0.034, 0, TAU); g.fill(); }
      g.strokeStyle = COAL; g.lineWidth = s * 0.027; g.beginPath(); g.arc(0, cy + s * 0.02, s * 0.075, 0.35, PI - 0.35); g.stroke();
    }) };
  }
  let calm = 0, hang = 0; const swing = (r, run, above) => { const z = run - FALL[r], u = z / LONG[r], b = hang - FALL[r] - LONG[r]; return u <= 0 ? above + (r % 2 ? -PI : PI) : u < 1 ? (above + (r % 2 ? -PI : PI)) * (1 - pow(u, r % 2 ? 1.35 : 1.7)) : 0.6 * (1 - calm) * exp(-5.5 * b) * sin(13 * b) * (r % 2 ? -1 : 1); };
  function net(p, run, t, v) {
    const { x, y, w, h } = p, cx = x + w * PER / 2, tug = haul, step = hike * 16, A = [0], J = [Array.from({ length: PER + 1 }, (_, i) => [x + i * w, y])], down = r => { const k = cos(A[r]), z = sin(A[r]); J[r + 1] = J[r].map(q => [cx + (q[0] - cx) * (1 + 0.13 * z), q[1] + h * k]); }; down(0); let top = 0;
    for (let r = 1; r <= LAST; r++) { const a = swing(r, run, A[r - 1]); if (r % 2 && (run <= FALL[r] || cos(a) < 0.04)) break; A[r] = a; down(r); top = r; }
    if (!v.still) { const kick = []; for (let q = 1; q <= top; q++) { const z = run - FALL[q] - LONG[q]; if (z > 0 && z < 1.1) kick.push([q, z]); }
      const live = toy.waves.filter(q => t >= q.t && t - q.t < 2.6), air = min(1, p.w / 40) * seg(run, 0, 0.5);
      J.forEach((row, j) => row.forEach((q, i) => { let dx = 0, dy = 0; const X = q[0], Y = q[1];
        for (const [n, z] of kick) if (j <= n + 1) { const g = (1 - calm) * exp(-6 * z) * j / (n + 1); dy += g * sin(20 * z) * h * 0.13; dx += g * sin(15 * z - i * 0.8) * w * 0.07; }
        for (const q of live) { const ex = X - q.x, ey = Y - q.y, d = Math.hypot(ex, ey) || 1, z = (t - q.t) - d / p.speed; if (z > 0) { const g = h * 0.85 * exp(-3 * z) * sin(12 * z) * min(1, d / w) / (1 + d / (h * 12)); dx += g * ex / d; dy += g * (ey / d * 0.8 + 0.3); } }
        if (tug > 0) { dy -= tug * h * 0.16 * abs(sin(step + i * 1.35)); if (j) dx += tug * h * (0.42 + 0.16 * sin(step * 2 + i * 2.7)); }
        dx += air * 1.1 * sin(t * 1.15 + i * 0.55 + j * 0.4); dy += air * 1.3 * sin(t * 1.35 + i * 0.7 - j * 0.45) * min(1, j / 2); q[2] = dx; q[3] = dy; })); J.forEach(row => row.forEach(q => { q[0] += q[2]; q[1] += q[3]; })); }
    return { J, A, top };
  }
  const placed = (r, i) => i < (r < LAST ? PER : DOLLS - LAST * PER - 1);
  const SIDE = [0, 9, 1, 8, 2, 7, 3, 6, 5, 4];
  function packet(c, p, open, rise, pop) {
    const { x, y, w, h } = p, B = p.big, W = w * B.z, H = h * B.z, e = smooth(open), z = lerp(B.z, 1, e), s = z / B.z, sp = smooth(seg(open, 0.08, 1)), thick = (1 - sp) * B.z * 0.55, foot = lerp(B.y, y, e) + h * z; if (collecting) for (const k of [0, 1]) for (const q of ['shade', 'back', 'flat']) doll(k, q, W, H); if (rise <= 0.012) return;
    const put = (d, X, ox, oy) => c.drawImage(d.a, X - W * s / 2 - d.m * s + ox, -H * s - d.m * s + oy, (W + d.m * 2) * s, (H + d.m * 2) * s);
    c.save(); c.translate(0, foot); c.transform(1, 0, (1 - rise) * -0.35, rise * (1 - pop), 0, 0); const at = i => lerp(B.x, x + w * (i + 0.5), sp), n = min(4, LAST);
    SIDE.forEach(i => put(doll(i % 2, 'shade', W, H), at(i), w * 0.06 * z + thick * 3, w * 0.085 * z + thick * 3)); for (let q = n; q > 0; q--) SIDE.forEach(i => { const o = q * max(0.9, w * 0.028) * lerp(1, B.z * 0.55, 1 - e); put(doll(i % 2, q % 2 ? 'back' : 'flat', W, H), at(i), o, o); });
    SIDE.forEach((i, j) => { const o = (9 - j) * thick * 0.12, q = w * 0.035 * z; if (j && sp > 0.02 && sp < 0.99) put(doll(i % 2, 'shade', W, H), at(i), o + (i < 5 ? -q : q), o + q * 0.6); put(doll(i % 2, 'flat', W, H), at(i), o, o); }); c.restore();
  }
  function chain(c, p, open, run, t, v, rise, pop) {
    const { w, h } = p; if (collecting) for (const k of [0, 1]) for (const q of ['shade', 'back', 'flat']) doll(k, q, w, h); if (open < 1 || collecting) packet(c, p, open, rise, pop); if (open < 1) return;
    const { J, A, top } = net(p, run, t, v), each = f => { for (let r = 0; r <= top; r++) { const c0 = r < LAST ? 0 : p.tail; for (let i = 0; placed(r, i); i++) f(r, i, J[r][c0 + i], J[r][c0 + i + 1], J[r + 1][c0 + i], (r + i) % 2); } };
    const put = (A, B, C, d, ox, oy) => { c.save(); c.transform((B[0] - A[0]) / w, (B[1] - A[1]) / w, (C[0] - A[0]) / h, (C[1] - A[1]) / h, A[0] + ox, A[1] + oy); c.drawImage(d.a, -d.m, -d.m, w + d.m * 2, h + d.m * 2); c.restore(); };
    if (hem) { c.save(); c.translate(-hem.x, -hem.y); hem.area(c); c.clip(); c.translate(hem.x, hem.y); } each((r, i, a, b, q, k) => { const z = max(0, sin(A[r])); put(a, b, q, doll(k, 'shade', w, h), w * (0.06 + 0.2 * z), w * (0.085 + 0.5 * z)); }); if (hem) c.restore();
    let low = top; while (low > 0 && cos(A[low]) < 0) low--; const left = v.still ? 0 : min(4, LAST - top); for (let q = left; q > 0; q--) for (let i = 0; placed(low, i); i++) { const o = q * max(0.9, w * 0.028); put([J[low][i][0], J[low][i][1]], J[low][i + 1], J[low + 1][i], doll((low + i) % 2, q % 2 ? 'back' : 'flat', w, h), o, o); }
    each((r, i, a, b, q, k) => put(a, b, q, doll(k, cos(A[r]) < 0 ? 'back' : 'flat', w, h), 0, 0)); if (top === LAST) { const m = [J[LAST][p.tail + 1], run, A[LAST], hang]; if (alone) alone.man = m; else dangle(c, p, m[0], m[1], t, v, m[2]); }
  }
  let alone = null;
  function dangle(c, p, at, run, t, v, a) {
    const z = hang - ALL, H = p.man, k = H / 300, last = toy.waves[toy.waves.length - 1], hit = last ? t - last.t - Math.hypot(at[0] - last.x, at[1] - last.y) / p.speed : -1, wild = v.still ? 0 : max(z > 0 ? exp(-0.9 * z) : 1, hit > 0 ? exp(-1.1 * hit) : 0);
    const rot = v.still ? 0.16 : 0.16 + 0.07 * sin(t * 1.9) - (z > 0 ? 0.62 * (1 - calm) * exp(-1.1 * z) * sin(5.6 * z) : 0) + (hit > 0 ? 0.6 * exp(-1.2 * hit) * sin(5.6 * hit) : 0), tq = v.still ? 3 : twelfth(t), kick = sin(tq * (wild > 0.25 ? 9 : 3.4)), w = 320 * k, bh = 420 * k, up = v.still ? 0 : round(8 * smooth(seg(hit, -0.08, 0.07)) * (1 - smooth(seg(hit, 0.3, 0.8)))) / 8;
    const F = 3.66, E = 0.14, hx = 49 * sin(F) + 49 * sin(F + E), hy = -204 + 49 * cos(F) + 49 * cos(F + E);
    const pic = puppet('dangle', w, bh, `${tq.toFixed(2)}${wild > 0.25 ? 'w' : ''}${up}`, g => { g.translate(w * 0.46, bh - 40 * k); g.scale(k, k); Hero.draw(g, Hero.pose({ aF: F, eF: E, aN: 2.05 + 0.4 * sin(tq * 8), eN: 0.35 + 0.3 * sin(tq * 8 + 0.6), nx: lerp(24 + 20 * kick, 30, up), ny: lerp(-12 - 14 * max(0, kick), -56, up), fx: lerp(-16 - 16 * kick, 6, up), fy: lerp(-10 - 14 * max(0, -kick), -46, up), lean: 0.05 * kick, head: -0.08, smile: 0.72, oh: wild > 0.6 ? 1 : 0, eye: tq * 0.29 % 1 < 0.04 ? 0 : 1 }), S.HOTPAL); }, max(2.2, H * 0.034));
    c.save(); c.translate(at[0], at[1]); c.scale(1, run >= ALL || v.still ? 1 : cos(a)); c.rotate(rot); c.drawImage(pic, -w * 0.46 - hx * k, -bh + 40 * k - hy * k, w, bh); c.restore();
  }
  const opened = x => led && v0.wide ? OVER * pow(seg(scrolled(x, 4), 0.15, 1), 0.82) : v0.wide ? OVER * pow(seg(x, 0.17, 0.945), 0.82) : clocks[4].start !== null ? x > 0.84 ? lerp(2.2, OVER, seg(x, 0.84, 0.98)) : 2.2 * seg(x, 0.42, 0.84) : FIRST * pow(seg(x, 0.42, NEAR), 1.2);
  let tow = null, haul = 0, hem = null; const pulled = () => led ? NEAR : 0.97;
  function pull(c, k, img, v, page) {
    const p = P.grow, W = v.W, H = v.H, wide = p.x > W * 0.2, m = x => wide ? W - x : x, hold = p.w * 0.17, lead = p.w * 3.4, X = (W + lead - hold) * (1 - k), Y = X - lead + hold;
    const dy = wide ? (H * 0.32 - p.y) * (1 - smooth((k - 0.4) / 0.6)) : 0, hand = max(20, p.y + dy + p.h * 0.25), lag = min(W, H) * 0.24 * smooth(k / 0.3) * (1 - smooth((k - 0.45) / 0.55));
    const edge = (x, d) => { const q = []; for (let y = -30; y <= H + 30; y += 24) q.push([m(x + d * pow(abs(y - hand) / H, 1.25)), y]); return q; }, a = edge(X, lag), b = edge(Y, -lag * 0.7), area = g => K.poly(g, [...a, [m(W * 2.6), H + 30], [m(W * 2.6), -30]]), rim = q => { c.strokeStyle = CREAM; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); q.forEach((z, i) => i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1])); c.stroke(); };
    c.fillStyle = '#0D0B0A'; c.fillRect(0, 0, W, H); if (Y > -20) { c.save(); K.poly(c, [...b, [m(-W * 2), H + 30], [m(-W * 2), -30]]); c.clip(); c.translate(wide ? W - Y : Y - W, 0); K.lay(c, img, W, H); c.restore(); if (k > 0.004) rim(b); }
    tow = {}; c.save(); area(c); c.clip(); c.translate(wide ? -X : X, 0); page(); c.restore(); const { dolls } = tow; tow = null; rim(a);
    const on = smooth((k - 0.6) / 0.4), dx = (wide ? W - X + lerp(lead - p.w * PER, p.x - W, on) : X + lerp(-lead, p.x, on)) - p.x - (led ? (wide ? 1 : -1) * p.w * 0.6 * pow(1 - clamp(k / 0.012, 0, 1), 2) : 0) ;  haul = 1 - smooth((k - 0.62) / 0.38); hike = k; hem = { x: dx, y: dy, area }; c.save(); c.translate(dx, dy); dolls(c); c.restore(); haul = 0; hem = null;
  }
  let hike = 0;
  function pageGrow(c, x, t, v, a) {
    const p = P.grow; ground(c, 4, v, 1e9); const [o1, r1] = showing(v.still ? 99 : a, t), run = o1 < 1 ? 0 : min(r1, v.still || collecting ? 9 : opened(x)), u = t - toy.again; hang = r1; calm = v.still ? 0 : x >= NEAR ? (1 - seg(a, 0, 0.25)) * +(a < 90) : clocks[4].start !== null ? seg(1 - x, 0.02, 0.07) : 1;
    const dolls = g => chain(g, p, o1, run, t, v, 1, 0.12 * bell(seg(u, 0.54, 0.78))); if (tow) tow.dolls = dolls; else dolls(c);
    let hop = 0; for (let r = 1; r <= LAST; r++) { const z = r1 - FALL[r] - LONG[r]; if (z > 0 && z < 0.6) hop += (1 - calm) * (r === LAST ? 0.15 : 0.05) * exp(-9 * z) * sin(16 * z); }
    if (p.label) sticker(c, p.label, v.still || collecting ? 1 : x);
    numbers(c, p.num, p.nx, p.base, () => 1, COAL, t, hop);
  }

  const RUN = [-1, 1], begins = (z, j) => RUN[j] < 0 ? 1 - z.X : z.X;
  const flat = (z, w, j) => { const a = 0.02 + 0.76 * max(0, begins(z, j) - z.lead); return pow(seg(w, a, a + 0.13), 1.5); };
  const risen = (z, w, j) => { const a = 0.13 + 0.77 * begins(z, j); return back(seg(w, a, a + 0.17), 1.9); };
  function poster(list, bw, bh, man) {
    const c = S.ctx, F = list.map(s => { c.font = K.face(100); const m = [...s].map(q => { const z = c.measureText(q); return [z.actualBoundingBoxAscent / 100 * TALL, max(0, z.actualBoundingBoxDescent / 100 * TALL)]; }); return { s, m, w: line(s, 100).w / 100, up: max(...m.map(z => z[0])), down: max(...m.map(z => z[1])) }; });
    const lay = cap => { let y = 0, was = null; const L = F.map(f => { const z = min(bw / f.w, cap); y += f.up * z + (was ? was.down * was.z * 0.5 + 0.07 * (z + was.z) / 2 : 0); was = { down: f.down, z }; return { f, z, y }; }); return { L, h: y + was.down * was.z * 0.6 }; };
    let a = 8, b = min(min(...F.map(f => bw / f.w)) * 1.5, F.length > 2 ? (bw - man * 0.74) / min(...F.slice(0, -1).map(f => f.w)) : 1e4);  for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (lay(m).h > bh) b = m; else a = m; } const R = lay(a);
    return { h: R.h, w: max(...R.L.map(l => l.f.w * l.z)), lines: R.L.map((l, row) => { const q = line(l.f.s, l.z); return { y: l.y, w: q.w, ch: q.ch.map((z, i) => ({ s: z.s, row, x: z.x + z.w / 2, y: l.y, w: z.w, r: z.r * 0.8, size: l.z, up: l.f.m[i][0] * l.z, down: l.f.m[i][1] * l.z })) }; }) };
  }
  function glyph(c, z) {
    const b = max(2.6, z.size * 0.034), d = max(2.2, z.size * 0.03), m = b + d + 4, W = z.w + m * 2, H = z.up + z.down + m * 2;
    c.drawImage(cut(`g${z.s}${round(z.size * 4)}`, W, H, g => { g.translate(m, m + z.up); g.scale(1, TALL); K.type(g, z.s, 0, 0, z.size, { col: COAL, track: 0 }); }, b, { thick: d, side: DEEP, fine: 1 }), -W / 2, -m - z.up, W, H);
  }
  function letters(c, L, t, r) { L.ch.forEach((z, i) => stand(c, L.x + z.x, L.y + z.y, r(z), z.r + (S.still ? 0 : sin(t * 1.1 + i * 1.9) * 0.006), g => glyph(g, z), z.s === '-' ? 0 : z.w * 0.7)); }
  let poke = { x: 0, y: 0, t: -9 };
  const spring = (L, z, t) => { const u = t - poke.t - Math.hypot(L.x + z.x - poke.x, L.y + z.y - z.up / 2 - poke.y) / 1100; return u <= 0 || u > 1.4 ? 1 : 1 - 0.26 * exp(-4.6 * u) * sin(u * 15); };
  const PILE = [[0, 0, 0], [3, -8, 2], [-3, -14, -1.5]], lie = k => { const i = min(1, floor(k)), f = k - i; return PILE[i].map((z, j) => lerp(z, PILE[i + 1][j], f)); };
  let drop = null; const DROP = 0.62;
  function lets(c, k, v) { const m = drop.man; if (!m || k > 0.8) return; const [x, y] = m[0]; hang = m[3]; c.save(); c.translate(x, y + v.H * 1.8 * pow(k, 1.7)); c.rotate(1.1 * k); c.translate(-x, -y); dangle(c, P.grow, m[0], m[1], drop.t + k * 0.9, v, m[2]); c.restore(); }
  function falls(c, d, k, img, v) { if (k >= 1) return; const W = v.W, H = v.H, rim = 4 * min(1, k * 14); c.save(); c.translate(W * 0.5, H * 0.8 + H * 1.12 * pow(k, 1.55)); c.rotate(-0.17 * k); c.translate(-W * 0.5, -H * 0.8); const hole = () => { c.beginPath(); c.rect(0, 0, W, H); c.moveTo(d.x + d.r, d.y); c.arc(d.x, d.y, d.r, 0, TAU); }; c.save(); hole(); c.clip('evenodd'); c.drawImage(img, 0, 0, W, H); c.fillStyle = `rgba(24,10,4,${(0.34 * k).toFixed(3)})`; c.fillRect(0, 0, W, H); c.restore(); if (rim > 0.1) { hole(); c.strokeStyle = CREAM; c.lineWidth = rim; c.stroke(); } c.restore(); }
  function token(c, d, k, img, v) {
    const a = k * PI, w = abs(cos(a)), z = 1 + 0.045 * bell(k), thick = d.r * 0.05 * sin(a); c.save(); c.translate(d.x, d.y + d.r * 0.02 * bell(k)); c.scale(z, z);
    if (thick > 0.2) { c.fillStyle = EDGE; c.beginPath(); c.ellipse(-thick / 2, 0, d.r * w, d.r, 0, 0, TAU); c.fill(); c.fillRect(-thick / 2, -d.r, thick, d.r * 2); c.beginPath(); c.ellipse(thick / 2, 0, d.r * w, d.r, 0, 0, TAU); c.fill(); c.translate(-thick / 2, 0); }
    if (w > 0.004) { c.scale(w, 1); c.beginPath(); c.arc(0, 0, d.r, 0, TAU); if (k < 0.5) { c.save(); c.clip(); c.drawImage(img, -d.x, -d.y, v.W, v.H); c.restore(); } else { c.fillStyle = RED; c.fill(); } const s = 0.34 * sin(a); if (s > 0.004) { c.fillStyle = `rgba(24,10,4,${s.toFixed(3)})`; c.beginPath(); c.arc(0, 0, d.r, 0, TAU); c.fill(); } } c.restore();
  }
  const folded = (X, g) => pow(seg(g, 0.3 * (1 - X), 0.55 + 0.3 * (1 - X)), 1.6);
  function pageSaid(c, x, t, v, a, gone, real, i = 0, w = 0) {
    const q = P.said, d = q.disc;
    ground(c, DISC, v, v.H); const disc = () => { if (drop) { falls(c, d, x / DROP, drop.img, v); token(c, d, seg(x, 0.03, 0.46), drop.img, v); lets(c, x / DROP, v); } else { c.fillStyle = RED; c.beginPath(); c.arc(d.x, d.y, d.r, 0, TAU); c.fill(); } }; if (!drop) disc();
    if (!real) { if (!gone) printed(c, DISC); else words(DISC).letters.forEach((z, n) => stand(c, z.x, z.y, 1 - seg(gone, n * 0.02, 0.3 + n * 0.02), 0, g => { g.font = z.f; g.fillStyle = WHITE; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(z.s, 0, 0); })); }
    if (drop) disc();
    if (collecting) q.sets.forEach(L => L.ch.forEach(z => glyph(c, z)));
    const A = q.sets[i], B = q.sets[i + 1], up = (n, z, x, w, gone) => (gone ? 1 - folded(z.X, gone) : n > i ? risen(z, w, i) : w ? 1 - flat(z, w, i) : back(seg(x, 0.43 + 0.35 * (1 - z.X), 0.63 + 0.35 * (1 - z.X)), 2)) * (S.still ? 1 : spring(q.sets[n], z, t));
    if (w < 0.99) letters(c, A, t, z => up(i, z, x, w, gone)); if (w > 0 && B) letters(c, B, t, z => up(i + 1, z, x, w, gone));
    reader(c, q, x, t, v, gone, i, w, up);
    const W = v.W, step = smooth(seg(w, 0.25, 0.93)), D = v.wide ? -1 : RUN[i] || -1;
    for (let j = 2; j >= i; j--) { const b = words(DISC + j).cuts[0], n = j - i; if (!b || !n && real) continue; const k = max(0, n - step), [dx, dy, r] = lie(k), s0 = 0.42 + (2 - n) * 0.13, y = seg(x, s0, s0 + 0.23), o = n ? 0 : max(seg(gone, 0, 0.75), 0), off = n ? 0 : seg(w, 0.03, 0.8), dir = v.wide || !(n % 2) ? -1 : 1; if (y <= 0 || o >= 1 || off >= 1) continue;
      const f = 1 - slap(y), in1 = pow(1 - min(1, y / 0.8), 1.35), over = z => z > 0 ? W - b.x + 40 : b.x + b.w + 40, away = (in1 + o * o * 0.4 + o * 0.6) * dir * over(dir) + pow(off, 1.4) * D * over(D);
      sheetAt(c, b, j, dx * q.z + away, dy * q.z - in1 * 50 - o * 30 - off * 34, q.rot + r + dir * (in1 * 22 + o * 18) + D * off * 13, 1 + 0.2 * f + 0.05 * bell(off), f + 0.45 * bell(min(1, off * 1.4)), n && !w && x >= 1 ? -1  : v.still ? 1 : n ? k > 0.99 ? 0 : seg(w, 0.8, 0.975) : ease(seg(x, 0.88, 0.975)), k); }
  }
  const AGED = [[239, 229, 208], [217, 203, 174], [190, 174, 141]], tone = k => { const i = min(1, floor(k)), f = k - i; return `rgb(${AGED[i].map((z, j) => round(lerp(z, AGED[i + 1][j], f)))})`; };
  function sheetAt(c, b, i, dx, dy, tilt, k, f, pen, back = 0) { const cx = b.w * 0.5, cy = b.h * 0.6, at = [dx, dy, tilt, k].join(), moves = at !== b.at; b.at = at;  c.save(); c.translate(b.x + cx + dx, b.y + cy + dy); c.rotate(tilt * DEG); c.scale(k, k); c.translate(-cx, -cy); paper(c, b, CUTS[i], 4 + 16 * f, 6 + 20 * f, 0.42, '', pen, tone(back), moves && pen >= 0 ? inked(b) : null); c.restore(); }
  const ACTS = ['wave', 'dance', 'flip'], act = { i: -1, at: 0 };
  const IN = [[0.52, 0.72], [0.79, 0.92]], HOPS = [[0.08, 0.27], [0.37, 0.56], [0.68, 0.92]], OUT = [[0.16, 0.95]];
  function figure(c, o, x, y, H, dir) {
    const k = H / 300, w = 360 * k , h = 410 * k, key = Object.keys(o).map(n => n === 'y' ? 0 : round(o[n] * 50)).join(), pic = puppet('reader', w, h, key, g => { g.translate(w / 2, h - 34 * k); g.scale(k, k); Hero.draw(g, Object.assign({}, o, { y: 0 }), S.HOTPAL); }, max(2.2, H * 0.028)); c.save(); c.translate(x, y + o.y * k); c.scale(dir, 1); c.drawImage(pic, -w / 2, 34 * k - h, w, h); c.restore();
  }
  function trip(q, stones, T, w, top) {
    const H = q.man, M = Hero.moves; let j = 0; while (j < T.length && w >= T[j][1]) j++; const A = stones[j], B = stones[j + 1], f = B ? seg(w, T[j][0], T[j][1]) : 0;
    if (f > 0) { const y0 = top(A, T[j][0]), y1 = top(B, T[j][1]); return { x: lerp(A.x, B.x, f), y: lerp(y0, y1, f) - bell(f) * clamp(min(y0, y1) - q.top - H * 1.15, H * 0.12, H * 0.5) , o: M.hop.f(0.2 + 0.62 * ceil(f * 7) / 7) }; }
    const u = ceil(seg(w, j ? T[j - 1][1] : 0, B ? T[j][0] : 1) * 8) / 8;
    return { x: A.x, y: top(A, w), o: !j ? M.hop.f(0.2 * u) : !B ? u < 0.4 ? M.hop.f(0.82 + 0.45 * u) : M.settle.f((u - 0.4) / 0.6) : u < 0.5 ? M.hop.f(0.82 + 0.36 * u) : Hero.mix(M.hop.f(1), M.hop.f(0.2), u * 2 - 1) };
  }
  function reader(c, q, x, t, v, gone, i, w, up) {
    const M = Hero.moves, top = (s, k) => s.z ? q.sets[s.i].y + s.z.y - s.up * (gone ? up(s.i, s.z, 1, 0, k) : i || w || x >= 1 ? up(s.i, s.z, 1, k, 0) : up(s.i, s.z, k, 0, 0)) + 1.5 : s.y, spin = (a, b, from) => { const f = -cos(PI * smooth(seg(a, from, b))); return abs(f) < 0.4 ? f < 0 ? -0.4 : 0.4 : f; }; if (collecting) return figure(c, M.idle.f(0, 0), q.spots[0].x, q.spots[0].y, q.man, -1);
    if (gone >= 1 || !gone && i === 0 && !w && x <= IN[0][0]) return;
    const m = ACTS[i], z = v.still || act.i !== i ? 0 : floor((t - act.at - 0.25) * 24) / 24 / M[m].d, rest = z > 0 && z < 1 ? M[m].f(z) : M.idle.f(0, v.still ? 0.4 : twelfth(t));
    const way = gone ? gone : w, j = gone ? trip(q, q.out, OUT, gone, top) : w ? trip(q, q.path[i], HOPS, w, top) : i || x >= 1 ? { x: q.spots[i].x, y: top(q.spots[i], 0), o: rest } : trip(q, q.inn, IN, x, top); if (way) j.o = Hero.mix(rest, j.o, smooth(seg(way, 0, 0.06))); else if (!i && x < 1) j.o = Hero.mix(j.o, rest, smooth(seg(x, 0.94, 1)));
    const dir = i ? 1 : w ? spin(w, 0.84, 0.72) : -1;  figure(c, j.o, j.x, j.y, q.man, dir);
  }

  function size(v) {
    v0 = v; ink = []; snap = null; todo = []; made.clear(); P = {};
    const { W, VH, H, pad, wide, short } = v, upright = !wide, avail = upright ? W - pad * 2 : min(W * 0.44, 580, W * 0.5 - pad - 14), el = n => beats[n].el, css = (n, k, x) => el(n) && el(n).style.setProperty(k, x), tall = n => el(n) ? el(n).offsetHeight : 90, place = (n, y) => { beats[n].top = round(y); css(n, '--top', round(y) + 'px'); };
    S.ctx.font = K.face(100); CAP = (S.ctx.measureText('4').actualBoundingBoxAscent || 70) / 100 * TALL;
    HOLD[0] = wide ? 0.14 : 0.25; beats[0].hold = HOLD[0];  led = !v.still && (wide || W >= 500) && !(S.journey && S.journey.s.swipe); beats.forEach((b, i) => { b.rest = [HOLD[i] - (led && i < DISC ? BEFORE : PAST), HOLD[i] + PAST]; });
    const seen = e => { const q = e.cloneNode(true); q.querySelectorAll('.sr').forEach(z => z.remove()); return q.textContent.trim(); }, typed = (n, room, hi) => { if (!el(n)) return; const long = max(...[...el(n).querySelectorAll('.st')].map(e => seen(e).length)), z = min(hi, room / (long * 0.6002 + 1.3)); css(n, '--fn', max(12, z).toFixed(2) + 'px'); el(n).classList.toggle('wraps', z < 11.9); }, hi = upright ? clamp(W * 0.0365, 13, 20) : short ? 12.5 : clamp(W * 0.0125, 14, 19);
    for (let n = 0; n < 5; n++) typed(n, avail, hi); const told = min(W * 0.037, VH * 0.0665, avail / 8);

    const f1 = upright ? min(W * 0.122, VH * 0.064) : min(W * 0.052, VH * 0.12, avail / 6.55); css(0, '--fs', f1 + 'px'); place(0, wide ? VH * (short ? 0.09 : 0.14) : beats[0].top);
    const low = beats[0].top + tall(0) + 10, mh = upright ? min(VH + 34 - low - 12, W * 1.62) : VH * (short ? 1.12 : 1.02), my = upright ? max(VH + 34, low + 12 + mh) : VH + VH * 0.1, mx = upright ? W * 0.5 : W * 0.7, mw = mh * 0.629;
    P.name = { floor: upright ? 1e9 : VH * 0.8, me: { x: mx, y: max(my, H > VH ? min(H + 4, my + (H - VH)) : my), h: mh }, disc: {}, men: [], sit: {} }; const top = P.name.me.y - mh;
    P.name.disc = { x: mx, y: top + mh * 0.34, r: mw * (upright ? 0.56 : 0.6) };
    P.name.men = upright ? [{ i: 9, x: mx - mw * 0.32, y: top + mh * 0.46, h: mh * 0.36, dir: -1, rot: 0.05 }, { i: 10, x: mx + mw * 0.32, y: top + mh * 0.44, h: mh * 0.36, dir: 1, rot: -0.05 }] : [{ i: 9, x: mx - mw * 0.54, y: VH * 0.93, h: VH * 0.45, dir: -1, rot: -0.03 }, { i: 10, x: min(mx + mw * 0.6, W - VH * 0.125), y: VH * 0.9, h: VH * 0.5, dir: 1, rot: 0.03 }]; if (!upright) P.name.men.push({ i: 6, x: mx - mw * 1.06, y: VH * 0.985, h: VH * 0.41, dir: -1, rot: -0.05 });
    P.name.sit = { x: mx + mw * 0.36, y: top + mh * 0.395, h: mh * 0.17, dir: 1 };

    const A = P.arr = { num: numeral('₹46.5L', upright ? W - pad * 2 : W * 0.48, VH * (short ? 0.32 : wide ? 0.27 : 0.2)) }; A.nx = upright ? (W - A.num.w) / 2 : pad; A.base = (upright ? max(20, VH * 0.032) : VH * (short ? 0.08 : 0.11)) + A.num.cap;
    css(1, '--fs', (upright ? min(W * 0.08, VH * 0.043) : short ? min(W * 0.034, VH * 0.07) : told) + 'px'); place(1, A.base + (short ? 16 : upright ? VH * 0.034 : VH * 0.055)); const al = beats[1].top + tall(1), st = el(1) && el(1).querySelector('.st'), str = pad + (st ? st.offsetWidth : 230), F = 2 * Gurman.face.r;
    if (upright) { const tip = beats[1].top + (st ? st.offsetTop : 80) - VH * 0.012, k = clamp((VH - tip) / 258, W * 0.25 / F, W * 0.3 / F), hw = F * k; A.me = { x: min(max(W - 48 * k, str + 6 + hw * 0.36), W - hw * 0.6), y: tip + 50 * k, k }; 
      const left = A.me.x - hw * 0.62, hb = min(left / 4 / 0.232, (v.bot - al) * 0.8), y = v.bot + 6; A.floor = y - hb * 0.42; A.team = [31, 7, 26, 5].map((i, j) => ({ i, late: j, x: left * (0.105 + 0.255 * j), y: y - hb * [0.15, 0.22, 0.17, 0.21][j], h: hb * [0.97, 1.03, 0.98, 1][j], dir: 1 })).concat([12, 1].map((i, j) => ({ i, late: -1, x: left * (0.27 + 0.36 * j), y: y + hb * (0.055 + 0.02 * j), h: hb * 0.96, dir: 1 }))); }
    else { const k = short ? (VH + 60) / 268 : clamp((VH * 0.94) / 268, 1.2, W * 0.12 / F), hw = F * k; A.me = { x: W * (short ? 0.8 : 0.775), y: VH * (short ? 0.05 : 0.075) + 50 * k, k }; const hb = VH * (short ? 0.6 : 0.56), y = v.bot + (short ? 10 : 2); A.floor = v.bot - hb * 0.3;
      A.team = [[31, 0.58, 0], [7, 0.666, 1], [26, 0.89, 2], [5, 0.965, 3]].map(([i, X, late]) => ({ i, late, x: W * X, y: y - VH * 0.03, h: hb * [0.95, 1, 1.02, 0.94][late], dir: X < 0.7 ? 1 : -1 })).concat([{ i: 12, late: -1, x: W * 0.625, y: y + VH * 0.035, h: hb * 0.82, dir: 1 }, { i: 1, late: -1, x: W * 0.925, y: y + VH * 0.04, h: hb * 0.8, dir: -1 }]); }

    const V = P.vid = {};
    if (upright) { V.num = numeral('3x', W * 0.44, VH * 0.125); V.nx = pad; V.base = max(20, VH * 0.03) + V.num.cap; css(2, '--in', V.num.w + max(18, W * 0.045) + 'px'); css(2, '--nh', V.num.cap + 'px'); css(2, '--fs', max(18.7, min(W * 0.076, VH * 0.039)) + 'px'); place(2, V.base - V.num.cap); }
    else { V.num = numeral('3x', W * 0.3, VH * (short ? 0.34 : 0.32)); V.nx = pad; V.base = VH * (short ? 0.06 : 0.1) + V.num.cap; css(2, '--in', '0px'); css(2, '--nh', '0px'); css(2, '--fs', (short ? min(W * 0.036, VH * 0.075) : told) + 'px'); place(2, V.base + VH * 0.045); }
    const strip = el(2) && el(2).querySelector('.st'), sw = strip ? strip.offsetWidth : 200, sy = beats[2].top + (strip ? strip.offsetTop : 60), sh = strip ? strip.offsetHeight : 26;
    const ch = upright ? clamp(VH * 0.04, 26, 40) : short ? 24 : clamp(VH * 0.05, 28, 44), cw = upright ? min(W - pad * 2, 560) : short ? W * 0.38 : min(W * 0.37, 540), cy = upright ? v.bot - ch * 1.75 : short ? VH - 24 - ch * 1.5 : v.bot - ch * 1.7;
    V.cost = { x: upright ? (W - cw) / 2 : short ? pad + 60 : pad, y: cy, w: cw, h: ch, z: max(12, min(ch * 0.48, (cw * 0.4 - 14) / 8.42)) }; V.cost.part = max(0.4, (V.cost.z * 8.42 + 16) / cw);  const at = upright ? W : V.cost.x + cw * (short ? 0.88 : 0.93);
    const x0 = short ? pad + sw + 8 : pad, room = (upright ? W - pad : short ? W * 0.56 : at - VH * 0.052) - x0, more = upright ? 1.35 : 1.5, b = clamp(min(upright ? VH * 0.031 : short ? 15 : VH * 0.038, room / (9.11 + more * 5.07)), upright ? 20 : 13, 44), a = min(b * more, (room - b * 9.11) / 5.07), high = max(a * 1.5, b * 1.8), ly = short ? sy + sh / 2 : sy + sh + (upright ? 5 : 9) + high / 2;
    const la = logoW('heygen', a), lb = logoW('elevenlabs', b); V.logos = [{ id: 'heygen', z: a, lw: la, w: la + a * 0.56, h: a * 1.5, r: -2.2 * DEG, s: 2 }, { id: 'elevenlabs', z: b, lw: lb, w: lb + b * 1.1, h: b * 1.8, r: 1.5 * DEG, s: 1 }]; V.logos.forEach((q, i) => { q.x = i ? V.logos[0].x + V.logos[0].w / 2 + b * 0.3 + q.w / 2 : x0 + q.w / 2; q.y = ly + (i ? a * 0.06 : 0); q.at = (wide ? 0.79 : 0.8) + (1 - i) * 0.053;  });
    let vl = short ? sy + sh : ly + high / 2; const right = V.logos[1].x + V.logos[1].w / 2;
    if (wide && !short && vl + 12 > cy) { const y = beats[2].top; V.num = numeral('3x', W * 0.3, VH * 0.32 - (vl + 12 - cy)); V.base = VH * 0.1 + V.num.cap; place(2, V.base + VH * 0.045); const won = y - beats[2].top; V.logos.forEach(q => { q.y -= won; }); vl -= won; }
    { const y0 = upright ? vl + VH * 0.02 : VH * (short ? 0.09 : 0.1), y1 = upright ? cy - 16 : v.bot - (short ? 7 : 10), cx = upright ? W / 2 : W * (short ? 0.745 : 0.715), widest = upright ? W * 0.44  : W * 0.23, tallness = upright ? clamp((y1 - y0) / widest, 2, 2.22) : 2.02; V.ph = min(y1 - y0, widest * tallness); V.pw = V.ph / tallness; V.cx = cx; V.off = V.pw * 0.6; V.base2 = y1 - (upright ? (y1 - y0 - V.ph) * 0.45 : 0); V.tag = clamp(V.pw * 0.085, 12, 24); V.floor = V.base2 - V.ph * 0.16;
      const h = V.ph * 0.33, X = upright ? min(W - h * 0.2 - 6, V.cost.x + cw * 0.9) : at, free = X - max(right, pad + sw) - 8, mh = upright ? h : max(min(h, (cy - vl) * 0.86), min(h * 0.82, cy - V.base - 6, free * 5));  V.man = { h: mh, x: X, y: cy + 3, dip: (X - V.cost.x - cw * (1 + V.cost.part) / 2) * 0.05 / ch, up: 0.42 }; const line = wide && !short && el(2) && el(2).querySelector('.line'); if (line) { const r = document.createRange(); r.selectNodeContents(line); const end = max(0, ...[...r.getClientRects()].map(q => q.right)) - S.cv.getBoundingClientRect().left; if (X - mh * 0.28 < end) V.man.up = clamp((cy + 3 - mh - beats[2].top - line.offsetTop - line.offsetHeight) / mh, 0.08, 0.42); }  }

    const D = P.x2 = { mirror: wide }; if (upright) { D.num = numeral('2x', W * 0.44, VH * 0.125); D.nx = pad; D.base = max(20, VH * 0.03) + D.num.cap; css(3, '--in', D.num.w + max(18, W * 0.045) + 'px'); css(3, '--nh', D.num.cap + 'px'); css(3, '--fs', max(18.7, min(W * 0.076, VH * 0.039)) + 'px'); place(3, D.base - D.num.cap); }
    else { D.num = numeral('2x', W * 0.315, VH * (short ? 0.36 : 0.38)); D.nx = pad; D.base = VH * (short ? 0.08 : 0.12) + D.num.cap; css(3, '--in', '0px'); css(3, '--nh', '0px'); css(3, '--fs', (short ? min(W * 0.042, VH * 0.09, avail / 8) : told) + 'px'); place(3, D.base + VH * 0.05); }
    const t0 = upright ? max(D.base, beats[3].top + tall(3)) + VH * 0.02 : VH * 0.05, t1 = upright ? v.bot + 2 : short ? v.bot : v.bot - 4, rh = (t1 - t0) / 2, zw = upright ? W : W * 0.6; D.w = min(rh * 0.42, zw * (upright ? 0.185 : 0.235)); D.join = D.w * 0.5 + (upright ? zw * 0.03 : zw * 0.1); const h4 = min(rh * (upright ? 0.7 : 0.64), zw * (upright ? 0.345 : 0.315));
    const row = i => { const floorY = t0 + rh * (i + 1) - 4, mouth = zw * (upright ? 0.25 : 0.32), dw = h4 * 0.56, dr = zw - dw * (upright ? 1.3 : short ? 1.95 : 1.7), land = mouth + h4 * 0.62, far = dr + dw * 1.35, more = max(3, round((far - land) / (h4 * 0.44))); return { floor: floorY, pipeY: floorY - rh * 0.6, mouth, h: h4, door: dr, dw, dh: h4 * 1.2, slots: more + 2, land, step: (far - land) / more }; };  D.a = row(0); D.b = row(1); D.floor = D.a.floor;
    if (el(3)) { const note = el(3).querySelector('.note'), room = W - D.b.door - D.b.dw * 1.4 - pad - 8; note.style.maxWidth = short ? room + 'px' : ''; if (short) { typed(3, room, hi); if (el(3).classList.contains('wraps')) note.style.maxWidth = min(room, (seen(note).length / 2 + 3) * 7.21 + 18) + 'px';  } }

    const G = P.grow = { tail: upright ? 6 : 3 }; G.num = numeral('822%', upright ? W - pad * 2 : W * (short ? 0.4 : 0.36), VH * (short ? 0.34 : wide ? 0.3 : 0.165)); G.nx = pad; G.base = (upright ? max(18, VH * 0.028) : VH * (short ? 0.07 : 0.1)) + G.num.cap;
    css(4, '--fs', (upright ? min(K.fit(S.ctx, 'more followers in 6 months.', W - pad * 2, W * 0.09, { track: -0.02 }), VH * 0.052) : short ? min(W * 0.034, VH * 0.075) : told) + 'px'); css(4, '--gap', upright ? '9px' : short ? '9px' : '16px'); if (el(4)) el(4).style.width = upright ? '' : W * (short ? 0.5 : 0.455) - pad - 14 + 'px'; place(4, G.base + (upright ? VH * 0.018 + 4 : VH * 0.045));
    G.label = null; if (el(4)) { const st = [...el(4).querySelectorAll('.st')], note = el(4).querySelector('.note'), [a, b, d] = st.map(e => { e.style.setProperty('--x', '0px');  return { w: e.offsetWidth, h: e.offsetHeight }; }), wide1 = logoW('stancebeam', 40) / 40, rows = wide && !short, over = rows ? 0 : a.h * 0.16, gap = upright ? 3 : 5, room = upright ? W - pad * 2 : el(4).offsetWidth, z = max(20, rows ? VH * 0.075 : min(upright ? clamp(VH * 0.06, 34, 60) : VH * 0.095, (room - over - max(a.w, b.w)) / (wide1 + 0.56))), lw = z * (wide1 + 0.56) + over * 2, lh = z * 1.5, h = rows ? lh : max(lh, a.h + b.h + gap), put = (i, x, y) => { st[i].style.setProperty('--x', x.toFixed(1) + 'px'); st[i].style.setProperty('--y', y.toFixed(1) + 'px'); };
      const rx = lw - over,  y2 = rows ? lh + 10 : (h - a.h - b.h - gap) / 2, y3 = rows ? y2 + a.h + 7 : h + gap + (upright ? 0 : 3); put(0, rows ? 0 : rx, y2); put(1, rows ? a.w + 7 : rx + a.h * 0.2, rows ? y2 : y2 + a.h + gap); put(2, 0, y3); note.style.setProperty('--nt', y3 + d.h + 'px');
      G.label = { id: 'stancebeam', ink: COAL, z, lw: z * wide1, w: lw, h: lh, x: pad + lw / 2, y: beats[4].top + note.offsetTop + h / 2, r: -1.8 * DEG, s: 0, at: rows ? 0.74 : 0.83 }; }
    const gl = beats[4].top + tall(4);
    if (upright) { G.y = gl + 6; const room = v.bot + 6 - G.y; G.w = (W + 8) / PER; G.x = -4; G.man = clamp(W * 0.22, 70, 130); G.h = (room - G.man * 0.94) / LAST; } else { G.w = W * (short ? 0.5 : 0.545) / PER; G.x = W - G.w * PER + 4; G.man = VH * (short ? 0.2 : 0.185); const room = v.bot - (short ? 1 : 0) - G.man; G.y = VH * 0.017 + room * 0.0078; G.h = (room - G.y) / LAST;  }
    const bh = min((v.bot - gl) * (upright ? 0.56 : 1), upright ? 190 : VH * 0.42); G.big = upright ? { z: bh / G.h, x: W / 2, y: gl + (v.bot - gl - bh) * 0.46 } : { z: VH * 0.46 / G.h, x: G.x + G.w * PER / 2, y: VH * 0.27 }; G.speed = max(W, VH) * 0.95;

    const E = P.said = { rot: -1.4, disc: { x: W * 0.5, y: VH * (upright ? 0.58 : 0.52), r: upright ? min(W * 0.44, VH * 0.29) : VH * 0.4 }, sets: [], spots: [], path: [], inn: [], out: [] };
    if (el(5) && el(6) && el(7)) { const col = min(W * (short ? 0.42 : 0.41), 760), all = [5, 6, 7], cuts = all.map(n => el(n).querySelector('.cut')), each = (k, x) => all.forEach(n => css(n, k, x));
      all.forEach(n => { el(n).style.width = upright ? 'auto' : col + 6 + 'px'; el(n).style.right = upright ? 'var(--pad)' : ''; }); each('--fs', K.fit(S.ctx, 'What founders said.', upright ? W - pad * 2 : col, upright ? min(W * 0.112, VH * 0.066) : min(W * 0.05, VH * 0.12), { track: -0.02 }) + 'px'); const ty = wide ? VH * (short ? 0.09 : 0.14) : beats[5].top; all.forEach(n => place(n, ty)); const head = beats[5].top + el(5).querySelector('.line').offsetHeight;
      const fq = upright ? clamp(min(W * 0.0475, VH * 0.029), 17, 30) : short ? clamp(min(W * 0.0195, VH * 0.043), 14, 17) : clamp(min(W * 0.0185, VH * 0.033), 17, 32), pw = upright ? min(W - pad * 2, fq * 21.5) : col; E.z = fq / 18.5; each('--fq', fq + 'px'); each('--w', pw + 'px'); each('--h', 'auto'); each('--r', E.rot + 'deg');
      const ph = max(...cuts.map(q => q.offsetHeight)), py = upright ? v.bot - 7 - ph - pw * 0.011 : head + (v.bot - head - ph) * (short ? 0.62 : 0.5), x0 = upright ? pad - 2 : max(W * (short ? 0.5 : 0.48), pad + col + 30), bw = W - pad - x0 - 8, y0 = upright ? head + VH * 0.024 : VH * (short ? 0.07 : 0.09), y1 = upright ? py - 13 * E.z - 9 : v.bot - 16, bh = y1 - y0;
      each('--h', ph + 'px'); each('--l', (upright ? (W - pw) / 2 - pad : 0) + 'px'); each('--t', py - beats[5].top + 'px'); let man = clamp(VH * 0.165, 58, 175); E.disc = { x: x0 + bw / 2, y: y0 + bh / 2, r: upright ? min(W * 0.45, bh * 0.53) : min(bw * 0.5, bh * 0.5) }; E.top = upright ? y0 : 4;
      const GAP = [1, -1, 0], P1 = cuts.map(q => { const k = (q.querySelector('b') || q).textContent.match(/[^\s-]+-?/g); return poster(k, bw, k.length > 2 ? bh : bh - man * 0.98, man); }), row = P1.map((p, i) => { let n = 0, room = man * 0.55; if (GAP[i]) p.lines.forEach((l, j) => { if (j < p.lines.length - 1 && bw - l.w > room) { room = bw - l.w; n = j + 1; } }); return n; });
      E.sets = P1.map((p, i) => { const n = row[i], gap = n && p.lines[n - 1]; if (gap && GAP[i] < 0) for (const z of gap.ch) z.x += p.w - gap.w; const over = n ? 0 : man * 0.98, L = { x: x0 + (upright ? 0 : (bw - p.w) / 2), y: y0 + over + (bh - over - p.h) / 2, ch: p.lines.flatMap(l => l.ch) }; for (const z of L.ch) { z.X = clamp((L.x + z.x - x0) / bw, 0, 1); z.lead = z.row < n ? 0.3 : 0; } if (n > 1) man = min(man, p.lines[n].y - max(...p.lines[n].ch.map(z => z.up)) - p.lines[n - 2].y - 3); return L; }); E.man = max(46, man);
      const on = (i, n, X) => { const L = E.sets[i], q = L.ch.filter(z => z.row === n), z = q.reduce((a, b) => abs(b.X - X) < abs(a.X - X) ? b : a), up = max(...q.filter(k => abs(k.x - z.x) < k.w / 2 + E.man * 0.05).map(k => k.up)); return { i, z, up, x: min(L.x + z.x, W - E.man * 0.24), y: L.y + z.y - up + 1.5 }; };
      const mid = i => { const n = row[i], p = P1[i], g = n && p.lines[n - 1].w; return !n ? 0.62 : GAP[i] > 0 ? (g + bw) / 2 / bw : (p.w - g) / 2 / bw; }; E.spots = P1.map((p, i) => { const s = on(i, row[i], mid(i)); return s; }); const [a, b, d] = E.spots, edge = { x: W + E.man * 0.55 };
      E.path = [[a, on(0, row[0], a.z.X * 0.52), on(0, row[0], 0.1), b], [b, on(1, row[1], 0.46), on(2, row[2], 0.4), d]]; E.inn = [Object.assign({ y: a.y }, edge), on(0, row[0], 1), a]; E.out = [d, Object.assign({ y: d.y }, edge)];
      for (const s of [...E.spots, ...E.path.flat(), ...E.inn, ...E.out]) if (s.z) delete s.y;
    }
    (Worlds.marks = Worlds.marks || {}).disc = Object.assign({}, E.disc);
  }

  const PAGES = [pageName, pageArr, pageVid, pageX2, pageGrow, pageSaid];
  const has = n => document.documentElement.classList.contains(n), PAINTED = has('letters') || has('repaints') && matchMedia('(prefers-color-scheme:dark)').matches || !!(window.CSS && (CSS.supports('-moz-appearance', 'none') || CSS.supports('-moz-user-select', 'none')));
  let snap = null, img = null, shown = -1, todo = [], tick = 0; const made = new Set();
  function show(n) { if (n === shown) return; shown = n; beats.forEach((b, i) => b.el && b.el.classList.toggle('here', i === n)); }
  function paint(n, c, x, t, v, words) { PAGES[n](c, x, t, v, ageOf(n, t)); if (words) { printed(c, n); strips(c, n, v.still ? 1 : x); } }
  function plan(n) { if (n > DISC || made.has(n) || !P) return; made.add(n); collecting = []; const g = BLANK.getContext('2d'), k = clocks[n].start; g.save(); try { clocks[n].start = -99; PAGES[n](g, 1, 0, v0, 99, 0, false); } catch (e) {} g.restore(); clocks[n].start = k; const seen = collecting; collecting = null; todo.push(() => words(n)); if (n === DISC) for (const j of [0, 1, 2]) todo.push(() => words(n + j), () => words(n + j).cuts.forEach(inked)); todo.push(...seen); }
  const work = () => { const from = performance.now(); while (todo.length && performance.now() - from < 2) todo.shift()(); };
  function early() { if (S.journey && S.journey.s.live) return; if (P && !S.still) { plan(0); plan(1); work(); } setTimeout(early, todo.length ? 70 : 700); }
  const flatOf = A => { let a = null; try { A({ drawImage(q) { a = q; } }); } catch (e) { a = null; } return a && a.width ? a : K.screen('c2sheet', A); };
  const FIRST_SHEET = () => ({ twist: 0.1, lit: 0.08, rear: '#E4DCCB', hand: led });
  const world = {
    id: 'chapter2', name: 'Chapter2', len: LEN, sec: 1.75, bar: RED, edge: [[-0.22, RED]], img: ['me-red.webp', 'me-head.webp'], beats,
    dom() { setTimeout(early, 1200); }, size,
    enter(c, p, t, v, A) {
      show(-1); if (!P) size(v); img = flatOf(A); snap = 'top'; const x = p * WAY / (WAY + HOLD[0]); clocks[0].start = null; paint(0, c, x, mine(0, t), v, true); turn(c, turned(x, 0), img, v, FIRST_SHEET());
    },
    draw(c, s, t, v) {
      if (!P) size(v); const starts = i => HOLD[i] + EPS; let f = 0; while (f < LAST_ONE && s > starts(f)) f++; const n = min(f, DISC);
      const x = f ? seg(s, starts(f - 1), HOLD[f]) : seg(s, -WAY, HOLD[0]), gone = f === LAST_ONE ? seg(s, HOLD[f] + EPS, LEN) : 0, still = (x >= NEAR || v.still) && !gone, k = clocks[n];
      if (k.held !== null) { k.off = t - k.held; k.held = null; } if (x >= NEAR && k.start === null) k.start = mine(n, t); else if (x < 0.03 && f === n) k.start = null;
      if (f > DISC || f === DISC && (x >= NEAR || v.still)) { snap = null; drop = null; return quotes(c, f, x, gone, still, t, v); }
      const p = turned(x, n), over = n === 4 ? pulled() : n === DISC ? DROP : led ? 0.9999 : 1, air = (n < 4 ? led ? x : p : x) < over, last = n && air && (!led || n > 3 || p < 0.8);
      if (last) { const m = clocks[n - 1], fresh = led && (s < HOLD[n - 1] + PAST || mine(n - 1, t) % 4.3 > 4.17) ; if (m.start === null) m.start = mine(n - 1, t) - 99; if (fresh && m.held !== null) { m.off = t - m.held; m.held = null; } if (fresh || snap !== n - 1) { const q = mine(n - 1, t); if (!fresh) m.held = q; alone = n === DISC ? {} : null; img = K.screen('c2sheet', g => paint(n - 1, g, 1, q, v, true)); drop = alone && { img, man: alone.man, t: q }; alone = null; snap = fresh ? null : n - 1; } } else snap = null; if (!last || n !== DISC) drop = null;
      show(still && !PAINTED ? n : -1); if (n === DISC) { act.i = -1; pageSaid(c, x, mine(n, t), v, 0, 0, false); } else if (last && n === 4) pull(c, 1 - pow(1 - gently(x / pulled()), 1.35), img, v, () => paint(4, c, x, mine(4, t), v, true)); else { paint(n, c, x, mine(n, t), v, !still || PAINTED); if (air) turn(c, p, last ? img : null, v, n ? { hand: led } : FIRST_SHEET()); }
      if (still && !v.still) { plan(n + 1); if (++tick % 5 === 0) work(); }
    },
    off() { show(-1); snap = null; act.i = -1; },
    tap(X, Y, s, t) {
      const n = at(s); if (n < 0) return false; const q = mine(min(n, DISC), t); if (n === 0) { hey = q; return true; } if (n >= DISC) { if (q - poke.t > 0.5) { poke = { x: X, y: Y, t: q }; if (act.i >= 0) act.at = q - 0.1; } return true; }
      if (n === 1) { const i = P.arr.team.map((m, i) => [i, abs(X - m.x) < m.h * 0.13 && Y < m.y && Y > m.y - m.h * 1.02]).filter(z => z[1]).map(z => z[0]).pop(); if (i === undefined) return false; hopped = { i, t: q }; return true; }
      if (n === 2) { const i = which(X, Y); if (i < 0) return false; const m = cams[i], used = cams.map(z => z.take); if (!i) { m.pop = q; return true; } do m.take = (m.take + 1) % TAKES.length; while (used.includes(m.take)); m.pop = q; return true; }
      if (n === 4) { const p = P.grow; if (X > p.nx && X < p.nx + p.num.w && Y < p.base + 8 && Y > p.base - p.num.cap - 8) return again(q); const e = [p.x + p.w * (p.tail + 1.4), p.y + p.h * LAST + p.man * 0.5]; if (abs(X - e[0]) < p.man * 0.45 && abs(Y - e[1]) < p.man * 0.55) return again(q);  if (X > p.x && Y > p.y - 10) return wave(X, Y, q); }
      return false;
    },
    move(X, Y, s, t) {
      const n = at(s); if (n === 2) return which(X, Y) > 0; if (n !== 4) return false; const p = P.grow, q = mine(4, t); if (X > p.nx && X < p.nx + p.num.w && Y < p.base + 8 && Y > p.base - p.num.cap - 8) return true; return X > p.x && Y > p.y - 10;
    },
    key(k, s, t, busy) { const n = at(s); if (k !== 'Enter' || busy || n !== 4) return false; return again(mine(4, t)); },
  };
  const at = s => HOLD.findIndex(h => abs(s - h) < (led ? PAST + 1e-4 : 0.05));
  function quotes(c, f, x, gone, still, t, v) {
    const q = mine(DISC, t), wave = f > DISC && x < 1 && !still, i = f - DISC - (wave ? 1 : 0); if (still) { if (act.i !== i) { act.i = i; act.at = q; } } else if (wave && x > 0.1 && x < 0.9) act.i = -1;
    show(still && !PAINTED ? f : -1); pageSaid(c, 1, q, v, 0, gone, still && !PAINTED, i, wave ? x : 0); if (still && !v.still) { plan(DISC); if (++tick % 3 === 0) work(); }
  }
  const again = q => { if (q - toy.again < 1.3) return true; toy.from = min(ALL, showing(max(0, q - clocks[4].start), q)[1]); toy.again = q; toy.waves = []; return true; };
  const wave = (x, y, q) => { toy.waves = toy.waves.filter(z => q - z.t < 2.6).slice(-2); toy.waves.push({ x, y, t: q }); return true; };
  let from = 0, fresh = false;
  Object.defineProperties(world, { a: { get: () => 0, set(x) { from = x; fresh = true; }, enumerable: true }, inn: { get() { if (fresh) { fresh = false; return 1; } return 1 + from; }, enumerable: true } });
  Worlds.add(world);
})();
