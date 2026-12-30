for (const P of [CanvasRenderingContext2D.prototype, window.Path2D && Path2D.prototype]) if (P) {
  const { arc, ellipse, arcTo } = P, z = r => r > 0 ? r : 0;
  P.arc = function (x, y, r, a, b, back) { arc.call(this, x, y, z(r), a, b, !!back); };
  P.ellipse = function (x, y, rx, ry, turn, a, b, back) { ellipse.call(this, x, y, z(rx), z(ry), turn, a, b, !!back); };
  P.arcTo = function (x, y, x2, y2, r) { arcTo.call(this, x, y, x2, y2, z(r)); };
}
{ const P = CanvasRenderingContext2D.prototype, { createRadialGradient: g } = P; P.createRadialGradient = function (x, y, r, x2, y2, r2) { return g.call(this, x, y, Math.max(0, r), x2, y2, Math.max(0, r2)); }; }
{
  const P = CanvasRenderingContext2D.prototype;
  if (!('letterSpacing' in P)) {
    const { measureText: size, fillText, strokeText } = P, gap = c => parseFloat(c.letterSpacing) || 0, kept = new Map(); P.letterSpacing = '0px';
    const places = (c, s, w) => { const k = c.font + w + s; let a = kept.get(k);  if (!a) { a = Array.from(s, (q, i) => size.call(c, s.slice(0, i + 1)).width - size.call(c, q).width); if (kept.size > 500) kept.clear(); kept.set(k, a); } return a; };
    P.measureText = function (s) {
      const m = size.call(this, s), g = gap(this); if (!g) return m; const o = { width: m.width + g * String(s).length };
      for (const k of ['actualBoundingBoxAscent', 'actualBoundingBoxDescent', 'actualBoundingBoxLeft', 'actualBoundingBoxRight', 'fontBoundingBoxAscent', 'fontBoundingBoxDescent']) o[k] = m[k]; return o;
    };
    for (const [name, draw] of [['fillText', fillText], ['strokeText', strokeText]]) P[name] = function (s, x, y) {
      const g = gap(this); if (!g) return draw.apply(this, arguments); s = String(s);
      const side = this.textAlign, w = size.call(this, s).width, all = w + g * s.length, x0 = x - (side === 'center' ? all / 2 : side === 'right' || side === 'end' ? all : 0); this.textAlign = 'left';
      places(this, s, w).forEach((d, i) => { if (s[i] !== ' ') draw.call(this, s[i], x0 + d + g * i, y); }); this.textAlign = side;
    };
  }
}
scene: {
  if (/[?&]plain\b/.test(location.search)) break scene;
  const $ = id => document.getElementById(id), root = document.documentElement;
  const stage = $('stage'), cv = $('cv'), ctx = cv.getContext('2d');
  const INK = '#15130F', FLOOR = '#14110D', PAPER = '#F4F0E6';
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches || /[?&]still\b/.test(location.search);
  const { LOOKS, draw, lit, dark, HOT: HOTPAL, HERO } = People;
  const HOT = HOTPAL.top, RING = [1, 3, 5].map(i => parseInt(HOT.slice(i, i + 2), 16));
  document.documentElement.style.setProperty('--hot', HOT);

  const LINES = ['Just looking.', 'Bought one last week.', 'Too costly for me.', 'Need to ask at home.', 'After Diwali, maybe.', "I’m with him.", 'Is this a queue?', 'My phone died.', 'Only here for the free sample.', 'Your ad follows me everywhere.', 'Not today.', 'Any discount code?', 'My friend has one.', "I’d buy it in black.", 'Nobody asked me.', 'Send me the link?', 'Maybe next month.', "I’m just the driver.", 'Is it on EMI?', 'I liked the old logo.', 'Which app is this?', 'My son handles all this.', 'Forgot my password.', 'Waiting for the sale.'];
  const PLAIN = ['Just looking.', 'Not today.', 'Too costly for me.', 'Maybe next month.', 'Waiting for the sale.', 'Bought one last week.'];
  const KIDS = ['Are we done yet?', "I’m with my dad.", 'Can we go home?'];
  const ASK = 'Where do I buy?';
  const FOUND = "There’s one.";
  const CUE = 'This way.', FINGER = /[?&]snap\b/.test(location.search) || !!(window.matchMedia && matchMedia('(pointer:coarse)').matches), SAYS = FINGER ? 'Swipe up.' : CUE;
  const LABEL = {
    dark: 'A crowd in the dark. One person is asking where to buy. Press Enter to find them.',
    lit: 'The lights are on. A crowd, and one customer in orange standing on the headline. Press Enter and the customer does a trick.',
    still: 'A crowd, and one customer in orange standing on the headline.',
  };
  const withCall = /[?&]call\b/.test(location.search);

  const LETTERS = { css: s => `800 ${s}px Bricolage, sans-serif`, track: -0.022, lead: 0.88 };

  const CALL = 1.7;
  const GO = 1.4;
  const RIDE = 1.1;
  const HOLD = 0.9, WIPE = 1.0, JUMP = Hero.moves.leap.d;

  let W = 0, H = 0, boxW = 0, boxH = 0, dpr = 1, PH = 80, type = null, sprites = [], people = [], hero = null, bandTop = 0, textEnd = 0;
  let phase = 'dark', clock = 0, last = 0, foundT = 0, holdT = 0, seconds = 0, alone = false, lineKick = -9, kickBy = 1;
  let auto = true, homeT = null, homeX = 0, homeY = 0, seek = false, skipped = false, down = false, touched = -9, byTouch = false;
  let calling = false, askBox = null, talkBox = null, plain = [], said = 0, mute = false, muteT = -99, cueBox = null, cueWas = false;
  let act = null, flight = null, nextMove = 0, trickN = 0, dead = false, landT = 0;
  const finger = { on: false, x: 0, y: 0, x0: 0, y0: 0, t0: 0, moved: false, drag: false, dragT: 0 };
  let nudge = null;
  const torch = { x: 0, y: 0, tx: 0, ty: 0, r: 130 };
  const mouse = { x: -999, y: -999 };
  let speaker = null, speakT = 0, handX = 0, taps = 0;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const bell = t => Math.sin(Math.PI * clamp(t, 0, 1));
  const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
  const arc = (ay, by, over) => { const D = ay - by, A = Math.max(4, over) + Math.max(0, -D), w = 2 * (D + A) + 2 * Math.sqrt(A * (D + A)); return m => ay - w * m + (w - D) * m * m; };

  function setType() {
    const f = LETTERS, pad = gap();
    const cuts = [['I find your', 'next customer.'], ['I find', 'your next', 'customer.']];
    const maxH = Math.max(H * 0.3, Math.min(H * (W < 600 ? 0.42 : 0.47), H - PH * 2.1 - 98));
    let best = null;
    for (const lines of cuts) {
      ctx.font = f.css(100); ctx.letterSpacing = f.track * 100 + 'px';
      const cap = ctx.measureText('H').actualBoundingBoxAscent / 100, x = ctx.measureText('x').actualBoundingBoxAscent / 100;
      const wide = Math.max(...lines.map(l => ctx.measureText(l).width)) / 100;
      const size = Math.min((W - pad * 2) / wide, maxH / (cap + f.lead * (lines.length - 1) + 0.2));
      if (!best || size > best.size) best = { size, lines, cap: cap * size, x: x * size, lead: f.lead * size };
    }
    const t = best;
    if (HIM && H < 480) { const p = post(), room = p.x - (HIM.face.r + 7) * p.k - pad; ctx.font = f.css(t.size); ctx.letterSpacing = f.track * t.size + 'px'; const w = ctx.measureText(t.lines[t.lines.length - 1]).width; if (p.w && w > room && p.vh < H - 4) { const s = Math.max(0.7, room / w); for (const q of ['size', 'cap', 'x', 'lead']) t[q] *= s; } }
    t.css = f.css(t.size); t.track = f.track * t.size + 'px';
    ctx.font = t.css; ctx.letterSpacing = t.track;
    const tall = (t.lead + t.cap - t.x) * 0.98, top = Math.max(H * 0.045, 34, tall * 0.42);
    t.rows = t.lines.map((s, i) => ({ s, x: pad, y: top + t.cap + i * t.lead, w: ctx.measureText(s).width }));
    t.bottom = t.rows[t.rows.length - 1].y + t.size * 0.04;
    let k = 0; t.rows.slice(0, -1).forEach((r, i) => { if (r.w < t.rows[k].w) k = i; });
    const row = t.rows[k + 1], want = Math.min(pad + t.rows[k].w + tall * 0.42, W - pad - tall * 0.26);
    let spots = letterTops(t, row, tall * 0.08).filter(s => s.x >= pad + t.rows[k].w + tall * 0.34 && s.x <= W - pad * 0.5 - tall * 0.2);
    if (!spots.length) spots = [{ x: want, y: row.y - t.x }];
    let home = 0; spots.forEach((s, i) => { if (Math.abs(s.x - want) < Math.abs(spots[home].x - want)) home = i; });
    t.perch = { row: k + 1, h: tall, spots, home, x: spots[home].x, y: spots[home].y, left: pad + t.rows[k].w };
    ctx.letterSpacing = '0px';
    type = t;
    $('say').style.top = t.bottom + Math.max(16, H * 0.028) + 'px'; room();
  }
  function room() { const el = $('say'); textEnd = el.offsetTop + el.offsetHeight; bandTop = Math.min(textEnd + PH * 1.2, H - PH * 0.9); }
  function tell(text) { const el = $('time'); if (el && el.textContent !== text) el.textContent = text; room(); if (HIM) seat(); }
  function letterTops(t, row, foot) {
    const m = 4, base = Math.ceil(t.size * 0.86), cw = Math.ceil(row.w) + m * 2;
    const g = Object.assign(document.createElement('canvas'), { width: cw, height: base }).getContext('2d', { willReadFrequently: true });
    g.font = t.css; g.letterSpacing = t.track; g.fillText(row.s, m, base);
    const px = g.getImageData(0, 0, cw, base).data, tops = new Float32Array(cw), out = [];
    for (let x = 0; x < cw; x++) { let y = 0; while (y < base && px[(y * cw + x) * 4 + 3] < 128) y++; tops[x] = y - base; }
    for (let i = 0; i < row.s.length; i++) {
      if (' .,'.includes(row.s[i])) continue;
      const xl = ctx.measureText(row.s.slice(0, i)).width, xr = ctx.measureText(row.s.slice(0, i + 1)).width;
      let best = null;
      for (let at = 0.2; at < 0.81; at += 0.1) {
        const x = xl + (xr - xl) * at; let lo = 0, hi = -1e9;
        for (let j = Math.round(x - foot) + m; j <= x + foot + m; j++) { const v = tops[j] || 0; lo = Math.min(lo, v); hi = Math.max(hi, v); }
        const score = hi - lo + Math.abs(at - 0.5) * t.size * 0.04;
        if (hi - lo < t.size * 0.07 && (!best || score < best.score)) best = { x: row.x + x, y: row.y + lo, score };
      }
      if (best) out.push(best);
    }
    return out;
  }
  const dimType = () => { const k = phase === 'dark' ? 1 - ease(clamp((clock - 0.9) / 0.9, 0, 1)) : 0; return `rgb(${Math.round(49 + 62 * k)},${Math.round(41 + 62 * k)},${Math.round(31 + 55 * k)})`; };
  const kickAt = t => t > 0 && t < 1 ? Math.sin(t * 24) * Math.exp(-t * 6) * type.size * 0.07 * kickBy : 0;
  function paintType(col) {
    ctx.font = type.css; ctx.letterSpacing = type.track; ctx.fillStyle = col; ctx.textBaseline = 'alphabetic';
    const kick = kickAt(clock - lineKick);
    type.rows.forEach((r, i) => ctx.fillText(r.s, r.x, r.y + (i >= type.perch.row ? kick : 0)));
    ctx.letterSpacing = '0px';
  }

  const U = { w: 190, h: 372, ox: 95, oy: 360 }, FR = 8;
  const fade = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(PAPER.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const paler = p => { const o = {}; for (const k in p) o[k] = p[k][0] === '#' ? fade(p[k], 0.64) : 'rgba(70,56,30,.05)'; return o; };
  const INKPAL = { skin: '#B5A587', skin2: '#A39375', eye: INK, hair: INK, top: INK, top2: '#2C2820', arm: '#221E18', bottom: '#2C2820', bottom2: '#1E1A14', shoe: INK, item: INK, shade: 'rgba(255,255,255,.05)' };
  function makeSprites() {
    sprites = [];
    const add = (look, L, D) => sprites.push({ size: look.size || 1, look, pal: { lit: L, dark: D, ink: INKPAL }, got: {} });
    LOOKS.forEach((l, i) => { for (let v = 0; v < 2; v++) add(l, lit(seeded(i * 71 + v * 997 + 5)), dark(seeded(i * 13 + v * 31 + 3))); });
    add(HERO, HOTPAL, dark(seeded(9)));
  }
  const pal = (s, mode) => s.pal[mode] || (s.pal[mode] = paler(s.pal.lit));
  function im(s, mode, pose, f, tier) {
    const key = mode + pose + (pose === 'walk' ? f : '') + (tier || '');
    if (s.got[key]) return s.got[key];
    const k = PH * 1.15 * dpr / 300 * (tier || 1), c = document.createElement('canvas');
    c.width = Math.ceil(U.w * k); c.height = Math.ceil(U.h * k);
    const g = c.getContext('2d'); g.scale(k, k); g.translate(U.ox, U.oy);
    draw(g, s.look, pose, pose === 'walk' ? f / FR * Math.PI * 2 : 0, pal(s, mode));
    return s.got[key] = c;
  }
  const depth = y => 0.84 + 0.3 * clamp((y - 80) / (H - 80), 0, 1);
  function put(p, mode) {
    const s = sprites[p.look], pic = p.cheer > clock ? im(s, mode, 'cheer') : p.moving ? im(s, mode, 'walk', Math.floor(p.ph / (Math.PI * 2) * FR) & 7) : im(s, mode, 'stand');
    const k = PH / 300 * depth(p.y), w = U.w * k, h = U.h * k;
    if (mode === 'lit') { ctx.fillStyle = 'rgba(70,52,20,.16)'; ctx.beginPath(); ctx.ellipse(p.x - 3, p.y - 1, 26 * k * s0(p), 7 * k * s0(p), 0, 0, 7); ctx.fill(); }
    const up = p.cheer > clock ? Math.abs(Math.sin((clock + p.seed) * 9)) * PH * 0.09 : 0;
    ctx.save(); ctx.translate(p.x, p.y - up); ctx.scale(p.dir, 1);
    ctx.drawImage(pic, -U.ox * k, -U.oy * k, w, h); ctx.restore();
  }
  const s0 = p => sprites[p.look].size;
  const head = p => ({ x: p.x, y: p.y - PH * 1.06 * depth(p.y) * s0(p) });

  const roof = () => PH * 1.25 + 6;
  const wander = t => { const a = type.rows[0].y - type.cap, b = type.bottom; return { x: W * (0.5 + 0.2 * Math.sin(t * 1.9 - 0.6)), y: (a + b) / 2 + (b - a) * 0.16 * Math.sin(t * 2.7 + 0.5) }; };
  function cast() {
    const n = clamp(Math.round(W * H / (PH * PH * 0.82)), 70, 300);
    const talk = LINES.slice().sort(() => Math.random() - 0.5);
    plain = PLAIN.slice().sort(() => Math.random() - 0.5); said = 0;
    people = Array.from({ length: n }, (_, i) => ({
      look: Math.floor(Math.random() * LOOKS.length * 2), x: rnd(0, W), y: rnd(roof(), H - 6), dir: Math.random() < 0.5 ? 1 : -1,
      ph: rnd(0, 6), seed: rnd(0, 9), sp: rnd(0.24, 0.5), wait: rnd(0, 3), tx: null, ty: null, line: talk[i % talk.length], cheer: 0,
    }));
    for (const p of people) if (s0(p) < 0.8) { p.kid = true; p.line = KIDS[Math.floor(Math.random() * KIDS.length)]; }
    const path = Array.from({ length: 20 }, (_, i) => wander(i / 19 * (CALL + GO)));
    const hi = H - Math.max(140, PH * 1.6), lo = Math.min(Math.max(H * 0.42, type.bottom + 64), hi - 30);
    let x, y, far = torch.r + PH * 1.3, g = 0;
    do {
      x = rnd(W * 0.16, W * 0.84); y = rnd(lo, hi);
      if (++g % 120 === 0) far *= 0.85;
    } while (g < 4000 && (path.some(q => Math.hypot(x - q.x, y - PH * 0.5 - q.y) < far) || inTheWay(x, y)));
    hero = { look: sprites.length - 1, x, y, dir: x < W * 0.5 ? 1 : -1, face: 1, ph: 0, seed: 0, sp: 0, wait: 1e9, tx: null, ty: null, hot: true, cheer: 0 };
    people.push(hero);
  }
  function inTheWay(x, y) {
    if (!HIM) return false; const M = brow(); if (Math.abs(x - man.x) < man.h * 0.2 + PH * 0.4 && y > M.y0 - PH * 0.6) return true;
    const b = where_({ x, y, look: sprites.length - 1 }, ASK); return b.x < M.x1 && b.x + b.w > M.x0 && b.y < M.y1 && b.y + b.h + 9 > M.y0;
  }
  function choose(p) {
    if (phase === 'dark') {
      p.tx = clamp(p.x + rnd(-190, 190), -20, W + 20);
      p.ty = clamp(p.y + rnd(-90, 90), roof(), H - 4);
    } else if (!p.home) {
      p.tx = p.x + rnd(-0.3, 0.3) * W; if (p.tx < -10) p.tx = -20 - p.tx; if (p.tx > W + 10) p.tx = 2 * W + 20 - p.tx;
      p.ty = bandTop + (H - 4 - bandTop) * Math.pow(Math.random(), 0.8); p.home = true; p.run = Math.max(PH * p.sp * 11, Math.hypot(p.tx - p.x, p.ty - p.y) / 0.95);
    } else { p.tx = clamp(p.x + rnd(-50, 50), -10, W + 10); p.ty = clamp(p.y + rnd(-14, 14), bandTop, H - 4); }
  }
  function step(dt) {
    for (const p of people) {
      if (p.flying) continue;
      const lightDist = Math.hypot(p.x - torch.x, p.y - PH * 0.5 - torch.y);
      const caught = phase === 'dark' && lightDist < torch.r * 0.95;
      if (p.wait > 0 || caught || p === speaker) {
        p.wait -= dt; p.moving = false;
        if (caught && Math.abs(torch.x - p.x) > 8) p.dir = torch.x > p.x ? 1 : -1;
        continue;
      }
      if (p.tx === null) choose(p);
      const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
      const v = p.run || PH * p.sp;
      if (d < 4 || (p.run && d < v * dt)) {
        if (p.run) { p.dir = type.perch.x > p.x ? 1 : -1; if (Math.random() < 0.4) p.cheer = clock + rnd(0.5, 1.6); }
        p.run = false; p.moving = false; p.tx = null; p.wait = phase === 'dark' ? rnd(0.4, 3) : rnd(2, 9); continue;
      }
      p.x += dx / d * v * dt; p.y += dy / d * v * dt; p.moving = true; p.ph = (p.ph + dt * (p.run ? 20 : 7.5)) % (Math.PI * 2);
      if (Math.abs(dx) > 6) p.dir = dx > 0 ? 1 : -1;
    }
    const R = PH * 0.36;
    for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
      const a = people[i], b = people[j]; if (a.run || b.run || a.flying || b.flying) continue;
      const dx = b.x - a.x, dy = (b.y - a.y) * 1.7, r = a.hot || b.hot ? R * 1.5 : R;
      if (Math.abs(dx) > r || Math.abs(dy) > r) continue;
      const d = Math.hypot(dx, dy) || 1; if (d > r) continue;
      const f = (r - d) / d * Math.min(1, dt * 3);
      if (!a.hot) { a.x -= dx * f; a.y -= dy * f * 0.6; } if (!b.hot) { b.x += dx * f; b.y += dy * f * 0.6; }
    }
    if (phase === 'lit') for (const p of people) {
      if (p.run || p.flying) continue;
      if (!p.home) continue; p.y = clamp(p.y, bandTop, H - 4);
    }
  }

  const onCue = (x, y) => { const u = cueBox; return !!u && phase === 'lit' && x > u.x - 10 && x < u.x + u.w + 10 && y > u.y - 10 && y < u.y + u.h + 10; };
  function pill(x, y, w, h) { const r = h / 2; ctx.beginPath(); ctx.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); ctx.closePath(); }
  function where_(p, text, down) {
    const a = p.flying ? { x: p.x, y: p.y - p.h * 1.1 } : head(p), slim = W < 350 || !!down && W < 370 , less = down && W < 336 ? W / 350 : 1 , fs = (slim ? 14 : W < 600 ? 16 : 18) * less;
    ctx.font = `600 ${fs}px Sans, sans-serif`;
    const tw = ctx.measureText(text).width, in_ = (slim ? 10 : 14) * less, w = tw + in_ * 2 + (down ? 20 * less : 0), h = fs + 20;
    const beside = p.flying && a.y - h - 12 < 6, right = a.x + p.h * 0.24 + 9 * less + w <= W - 4, ex = a.x + (right ? 1 : -1) * p.h * 0.24, ey = p.y - p.h * 0.86;
    let x = beside ? (right ? ex + 9 * less : ex - 9 * less - w) : clamp(a.x - w / 2, 10, W - w - 10), y = beside ? clamp(ey - h / 2, 6, H) : Math.max(a.y - h - 12, phase === 'lit' && !p.flying ? textEnd + 6 : 6), over = false;
    if (HIM && !(p.flying && phase === 'lit')) {
      const M = brow(); if (x < M.x1 && x + w > M.x0 && y < M.y1 && y + h + 9 > M.y0) { const x2 = a.x > man.x ? M.x1 : M.x0 - w; if (x2 >= 3 && x2 + w <= W - 3 && a.x > x2 + 6 && a.x < x2 + w - 6) x = x2; else { over = true; if (p.hot) x = clamp(x2, 3, W - 3 - w); } }
    }
    return { x, y, w, h, a, fs, tw, in_, beside, right, ex, ey, over };
  }
  const brow = () => { const k = man.h / 300, F = HIM.face, r = F.r + (phase === 'lit' ? 15 : 7); return { x0: man.x - r * k, x1: man.x + r * k,  y0: man.y + (F.y - F.r * 1.41 - 4) * k, y1: phase === 'lit' && W > H * 1.1 ? man.y : man.y + (F.y + F.r * 1.36) * k }; };
  function bubble(p, text, hot, pop = 1, down) {
    const B = where_(p, text, down), { x, y, w, h, a, fs, tw, in_, beside, right, ex, ey } = B; if (B.over && !hot) return null; if (beside) pop = Math.min(pop, Math.max(1, right ? (W - 2 - ex) / (x + w - ex) : (ex - 2) / (ex - x))); 
    const tx = clamp(a.x, x + 20, x + w - 20), px = beside ? ex : a.x, py = beside ? ey : y + h + 9;
    ctx.save(); ctx.translate(px, py); ctx.scale(pop, pop); ctx.translate(-px, -py);
    const tail = () => { ctx.beginPath(); if (beside) { const bx = right ? x + 5 : x + w - 5, by = y + h / 2; ctx.moveTo(bx, by - 8); ctx.lineTo(ex, ey); ctx.lineTo(bx, by + 8); } else { ctx.moveTo(tx - 8, y + h - 1); ctx.lineTo(tx + 8, y + h - 1); ctx.lineTo(a.x, y + h + 9); } ctx.closePath(); };
    if (!hot && phase === 'lit') { ctx.strokeStyle = PAPER; ctx.lineWidth = 5; ctx.lineJoin = 'round'; pill(x, y, w, h); ctx.stroke(); tail(); ctx.stroke(); }
    ctx.fillStyle = hot ? HOT : INK; pill(x, y, w, h); ctx.fill(); tail(); ctx.fill();
    ctx.fillStyle = hot ? INK : PAPER; ctx.textBaseline = 'middle'; ctx.fillText(text, x + in_, y + h / 2 + 1); ctx.textBaseline = 'alphabetic';
    if (down) {
      const z = FINGER ? -1 : 1, mx = x + in_ + tw + Math.min(12, w - in_ * 2 - tw - 8), my = y + h / 2 - z + (still ? 0 : 2.5 * Math.sin(clock * 5));
      ctx.strokeStyle = hot ? INK : PAPER; ctx.lineWidth = 2.4; ctx.lineCap = ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(mx - 5, my - 2 * z); ctx.lineTo(mx, my + 4 * z); ctx.lineTo(mx + 5, my - 2 * z); ctx.stroke();
    }
    ctx.restore();
    return { x, y, w, h: h + 9 };
  }
  const pop = t => { const u = clamp(t / 0.32, 0, 1) - 1; return t < 0.32 ? 1 + 2.7 * u * u * u + 1.7 * u * u : 1 + 0.07 * bell(((t - 0.32) % 2.6) / 0.34); };
  const hush = p => { if (phase !== 'dark' || !calling) return false; const A = where_(hero, ASK), B = where_(p, p.line); return B.x < A.x + A.w + 6 && B.x + B.w > A.x - 6 && B.y < A.y + A.h + 14 && B.y + B.h + 9 > A.y - 6; };
  function listen() {
    if (phase === 'found') { speaker = null; return; }
    if (phase === 'lit' && byTouch && !down && clock - touched > 2.5) mouse.x = mouse.y = -999;
    const at = phase === 'dark' ? { x: torch.x, y: torch.y, r: torch.r * 0.75 } : { x: mouse.x, y: mouse.y, r: byTouch ? Math.max(44, PH * 0.7) : PH * 0.6 };
    let best = null, bd = at.r;
    if (!(phase === 'lit' && onMan(at.x, at.y))) for (const p of people) { if (p.hot || p.run) continue; const d = Math.hypot(p.x - at.x, p.y - PH * 0.5 - at.y); if (d < bd && !hush(p)) { bd = d; best = p; } }
    if (speaker && hush(speaker)) speaker = null;
    if (phase === 'dark' && speaker && Math.hypot(speaker.x - at.x, speaker.y - PH * 0.5 - at.y) > torch.r) speaker = null;
    if (best) {
      if (best !== speaker && (still || clock - speakT > (phase !== 'dark' ? 0.12 : speaker ? 0.9 : 0.45))) {
        speaker = best; speakT = clock;
        if (phase === 'dark' && said < plain.length && !best.plain && !best.kid) { best.line = plain[said++]; best.plain = true; }
        if (where_(best, best.line).over) { const short = (best.kid ? KIDS : LINES).filter(l => !where_(best, l).over); if (short.length) best.line = short[Math.floor(Math.random() * short.length)]; }
      }
    }
    else if (phase === 'dark') { if (clock - speakT > 0.3) speaker = null; }
    else if (still) speaker = null;
    else if (clock - foundT > 9 && clock - speakT > 4) {
      const front = people.filter(p => !p.hot && !p.run && !(HIM && Math.abs(p.x - man.x) < man.h * 0.27 && p.y > man.y - man.h * 1.1) && p.x > 90 && p.x < W - 90 && s0(p) > 0.8 && head(p).y - 54 > textEnd && !(withCall && p.x > W - 210 && p.y > H - 120) && !where_(p, p.line).over && !(FINGER && !Stage.scrolled && !(where_(p, p.line).x + where_(p, p.line).w < handX)));
      speaker = front[Math.floor(Math.random() * front.length)] || null; speakT = clock;
    }
  }

  const heat = () => clamp(1 - (Math.hypot(torch.x - hero.x, torch.y - (hero.y - PH * 0.5)) - torch.r * 0.6) / (Math.min(W, 900) * 0.5), 0, 1);
  function find(bySelf) {
    if (phase !== 'dark') return;
    phase = 'found'; foundT = clock; seconds = Math.max(1, Math.round(clock)); alone = !!bySelf;
    if (bySelf && Stage.journey) Stage.journey.found('top', 1);
    tell(bySelf ? `You found one in ${seconds} second${seconds === 1 ? '' : 's'}.` : FOUND);
    hero.flying = true; hero.x0 = hero.x; hero.y0 = hero.y; hero.h0 = PH * depth(hero.y); hero.h = hero.h0; hero.face = hero.dir;
    torch.tx = hero.x; torch.ty = hero.y - PH * 0.5; torch.r0 = torch.r;
    speaker = null; calling = true; stage.classList.add('found'); act.play('call', clock);
  }
  function clear() { for (const p of people) if (!p.hot) { p.home = false; p.tx = null; p.wait = rnd(0, 0.35); } }
  function open() {
    if (root.classList.contains('open')) return;
    root.classList.remove('locked'); root.classList.add('open');
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = PAPER;
    try { sessionStorage.setItem('crowd-seen', '1'); } catch (e) {}
    if (Stage.journey) Stage.journey.open();
    else setTimeout(() => { if (!Stage.journey && !dead) fail('the rest of the page did not arrive'); }, 8000);
  }
  function finish() {
    if (!hero.landed) { hero.landed = true; hero.spot = type.perch.home; phase = 'lit'; landT = clock - 9; show(true); cv.setAttribute('aria-label', LABEL.lit); }
    flight = null; speaker = null; mouse.x = mouse.y = -999; mute = false; muteT = -99;
  }
  function tidy() {
    finish(); phase = 'lit'; foundT = Math.min(foundT, clock - HOLD - WIPE - 1); if (man.t0 === null || clock - man.t0 < 4) man.t0 = clock - 4; man.move = null;
    for (const p of people) if (!p.hot && (!p.home || p.run)) { if (!p.home) choose(p); if (p.tx !== null) { p.x = p.tx; p.y = p.ty; } p.tx = null; p.run = p.moving = false; p.wait = rnd(0, 5); p.dir = type.perch.x > p.x ? 1 : -1; }
    const q = type.perch; if (mum(hero.spot)) hero.spot = q.home; const s = q.spots[hero.spot] || q.spots[hero.spot = q.home]; act = Hero.actor(thud); hero.flying = true; hero.roll = 0; hero.x = s.x; hero.y = s.y; hero.h = q.h; hero.face = openSide(s.x); told = { p: null }; went = null; later();
  }
  function thud(n) {
    lineKick = clock; kickBy = n;
    if (n > 0.38) for (const p of people) if (!p.hot && !p.run && Math.random() < 0.07) p.cheer = clock + rnd(0.4, 1.3);
  }

  const mum = i => { const q = type.perch, s = q.spots[i]; if (!s) return false; const B = where_({ flying: true, x: s.x, y: s.y, h: q.h }, SAYS, true); return B.beside && !B.right && B.x < q.left + 6; };
  const later = () => { nextMove = clock + (hero.landed && mum(hero.spot) ? rnd(0.9, 1.7) : rnd(3.4, 6.4)); };
  const openSide = x => W - x > x - type.perch.left ? 1 : -1;
  const turnThen = f => act.play('turn', clock, () => { hero.face *= -1; act.mirror(); f(); });
  const TRICKS = [['flip', 'settle'], ['spin'], ['heel', 'settle'], ['dance'], ['stomp'], ['sweep']];
  function trick() { if (still || !hero.landed || flight || Stage.busy || act.now === 'turn') return; act.play(TRICKS[trickN++ % TRICKS.length], clock, later); }
  function hopTo(i) {
    const d = Hero.moves.hop.d;
    const go = () => {
      const q = type.perch, a = q.spots[hero.spot], b = q.spots[i]; if (!a || !b) return later();
      flight = { a, b, t0: clock + d * 0.22, d: d * 0.78, y: arc(a.y, b.y, Math.min(q.h * 0.3, Math.min(a.y, b.y) - q.h - 6)) };
      hero.spot = i; act.play(['hop', 'settle'], clock, () => { if (hero.face !== openSide(b.x)) turnThen(later); else later(); });
    };
    const from = type.perch.spots[hero.spot], to = type.perch.spots[i]; if (!from || !to) return later();
    if ((to.x > from.x ? 1 : -1) !== hero.face) turnThen(go); else go();
  }
  function fidget() {
    if (mum(hero.spot) && type.perch.home !== hero.spot) return hopTo(hero.spot + (type.perch.home < hero.spot ? -1 : 1));
    const near = [hero.spot - 1, hero.spot + 1].filter(i => type.perch.spots[i]);
    if (!hero.bag || !hero.bag.length) {
      hero.bag = ['wave', 'look', 'tap', 'wrist'].concat(near.length ? ['hop'] : []).sort(() => Math.random() - 0.5);
      if (hero.bag.length > 1 && hero.bag[0] === hero.did) hero.bag.push(hero.bag.shift());
    }
    const m = hero.did = hero.bag.shift();
    if (m === 'hop') hopTo(near[Math.floor(Math.random() * near.length)]); else act.play(m, clock, later);
  }
  function moveHero() {
    const q = type.perch;
    if (!hero.landed) {
      const u = (clock - foundT - HOLD - 0.35) / JUMP, s = q.spots[q.home];
      if (u <= 0) return;
      if (!hero.fly) {
        hero.fly = arc(hero.y0, s.y, Math.min(q.h * 0.4, s.y - q.h - 6)); hero.face = openSide(s.x); hero.roll = (s.x > hero.x0 ? 1 : -1) * hero.face; act.play('leap', clock);
      }
      if (u < 1) {
        const m = clamp((u - 0.16) / 0.84, 0, 1);
        hero.x = hero.x0 + (s.x - hero.x0) * m; hero.y = hero.fly(m); hero.h = hero.h0 + (q.h - hero.h0) * ease(m);
        return;
      }
      hero.landed = true; hero.spot = q.home; phase = 'lit'; landT = clock; show(true); cv.setAttribute('aria-label', LABEL.lit); thud(1);
      act.play(['land', 'teeter', 'tada', 'stomp', 'sweep', 'bow'], clock, later);
    }
    const s = q.spots[hero.spot] || q.spots[hero.spot = q.home];
    hero.h = q.h;
    if (flight) {
      const m = clamp((clock - flight.t0) / flight.d, 0, 1);
      hero.x = flight.a.x + (flight.b.x - flight.a.x) * m; hero.y = flight.y(m);
      if (m >= 1) { flight = null; thud(0.3); }
    } else {
      hero.x = s.x; hero.y = s.y;
      if (act.now === 'idle' && clock > nextMove) fidget();
    }
    if (act.now === 'sweep') {
      const m = clamp((act.at(clock) - 0.16) / 0.62, 0, 1), x = hero.face > 0 ? -30 + (W + 60) * m : W + 30 - (W + 60) * m;
      if (!hero.sweeping) { hero.sweeping = true; for (const p of people) p.waved = false; }
      for (const p of people) if (!p.hot && !p.run && !p.waved && (hero.face > 0 ? p.x < x : p.x > x)) { p.waved = true; p.cheer = clock + 0.5; }
    } else hero.sweeping = false;
  }
  const STILL = Hero.pose({ aN: 2.05, eN: 0.9, smile: 1 });
  const away = () => stage.classList.contains('far');
  const gap = () => { const el = $('svh'), v = el ? parseFloat(getComputedStyle(el).paddingLeft) : 0; return v > 0 ? v : Math.max(W * 0.04, 16); };
  let sayUp = 0;
  function paintHero() {
    const k = hero.h / 300, kick = hero.landed && !flight ? kickAt(clock - lineKick) : 0;
    const q = still ? STILL : act.pose(clock);
    ctx.save(); ctx.translate(hero.x, hero.y + kick); ctx.scale(k * hero.face, k);
    Hero.draw(ctx, hero.landed || hero.roll > 0 ? q : Object.assign({}, q, { rot: -q.rot }), HOTPAL); ctx.restore();
  }

  const man = { x: 0, y: 0, h: 200, t0: null, move: null, m0: 0, arm: 0, side: 1, ta: 0, q: null, off: 0, seen: 0 } , HIM = window.Gurman;
  let shade = null;
  const lowest = () => Math.max(least(), Math.min(H, ($('svh') && $('svh').offsetHeight) || H));
  const post = () => { const vh = lowest(), w = W > vh * 1.1; return { vh, w, k: clamp(vh * (w ? 0.42 : 0.4), 120, 540) / 222, x: W * (w ? vh < 460 ? 0.79 : 0.72 : 0.5) }; };
  function seat() { const { vh, w, k, x } = post(); man.h = 300 * k; man.x = x; man.y = vh + 90 * k;  if (HIM && !w) man.y = Math.max(man.y, textEnd + 13 - (HIM.face.y - HIM.face.r * 1.41 - 4) * k); }
  const back = () => { man.off = clock - man.seen; later(); };
  const onMan = (x, y) => !!HIM && Math.abs(x - man.x) < man.h * 0.18 && y > man.y - man.h * 1.04 && y < man.y + 6;
  function manPose() {
    const t = clock - man.t0 - 0.36; let q;
    if (still) return HIM.at('wave', 1.02);
    const rest = HIM.at('idle', man.seen = clock - man.off), into = (m, at, from) => { const u = clamp((at - from) / 0.5, 0, 1); return u >= 1 ? rest : HIM.mix(HIM.at(m, at), rest, u * u * (3 - 2 * u)); }; q = man.move && clock - man.m0 < 2.1 ? into(man.move, clock - man.m0, 1.6) : into('wave', t, 2.3); if (man.move && man.was && clock - man.m0 < 0.2) { const u = (clock - man.m0) / 0.2; q = HIM.mix(man.was, q, u * u * (3 - 2 * u)); } man.last = q;
    const at = mouse.x > -900 ? mouse : { x: hero.x, y: hero.y - hero.h * 0.5 }, k = Math.min(1, Math.max(0, t));
    q.ex = k * clamp((at.x - man.x) / (W * 0.22), -1, 1); q.ey = k * clamp((at.y - man.y + man.h * 0.8) / (H * 0.2), -1, 1); q.look = 0.12 + q.ex * 0.4; q.turn += q.ex * 0.05; return q;
  }
  function paintMan(R, dark) {
    if (!HIM) return; const k = man.h / 300;
    if (!dark) {
      if (man.t0 === null) man.t0 = clock; const u = still ? 1 : clamp((clock - man.t0) / 0.36, 0, 1), q = u < 0.5 ? man.q || HIM.at('torch', clock) : manPose();
      ctx.fillStyle = 'rgba(70,52,20,.2)'; ctx.beginPath(); ctx.ellipse(man.x, man.y - 1, 44 * k, 8 * k, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(man.x, man.y); ctx.scale(k * Math.max(0.08, Math.abs(Math.cos(Math.PI * u))), k); HIM.draw(ctx, q, 'tee'); ctx.restore(); return;
    }
    const off = torch.x - man.x, dt = clamp(clock - man.ta, 0, 0.1); man.ta = clock; if (!man.arm || Math.abs(off) > man.h * 0.12) man.side = off < 0 ? -1 : 1; man.arm = man.arm ? man.arm + clamp(man.side - man.arm, -dt * 7, dt * 7) || 0.001 : man.side;
    const high = clamp((man.y - man.h * 0.62 - torch.y) / (man.h * 1.1), 0, 1), up = 0.9 + 1.25 * high, bend = 0.85 - 0.2 * high, r = s => { const u = clamp(0.5 + s * man.arm, 0, 1); return u * u * (3 - 2 * u); }, L = r(-1), Rr = r(1);
    const q = man.q = HIM.at('torch', clock, { aL: 0.22 + (up - 0.22) * L, eL: 0.16 + (bend - 0.16) * L, aR: 0.22 + (up - 0.22) * Rr, eR: 0.16 + (bend - 0.16) * Rr, hL: L > 0.5 ? 'fist' : 'rest', hR: Rr > 0.5 ? 'fist' : 'rest' });
    const w = Math.ceil(man.h * 1.1), h = Math.ceil(man.h * 1.45); if (!shade) shade = document.createElement('canvas'); const sw = Math.round(w * dpr), sh = Math.round(h * dpr); if (shade.width !== sw || shade.height !== sh) { shade.width = sw; shade.height = sh; }
    const g = shade.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, shade.width, shade.height); g.setTransform(dpr * k, 0, 0, dpr * k, w / 2 * dpr, (h - 10) * dpr); const at = HIM.draw(g, q, 'tee');
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,13,9,.8)'; g.fillRect(0, 0, w, h);
    const m = (man.arm + 1) / 2, tx = man.x + (at.L.x + (at.R.x - at.L.x) * m) * k, ty = man.y + (at.L.y + (at.R.y - at.L.y) * m) * k, ang = Math.atan2(torch.y - ty, torch.x - tx), hx = tx + Math.cos(ang) * 16 * k, hy = ty + Math.sin(ang) * 16 * k, d = Math.hypot(torch.x - hx, torch.y - hy);
    if (d > R * 0.7) {
      const h2 = Math.asin(clamp(R / d, 0, 0.98)), reach = Math.sqrt(Math.max(1, d * d - R * R)), g = ctx.createRadialGradient(hx, hy, 0, hx, hy, d); g.addColorStop(0, 'rgba(255,232,190,.34)'); g.addColorStop(1, 'rgba(255,232,190,.05)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(ang - h2) * reach, hy + Math.sin(ang - h2) * reach); ctx.arc(torch.x, torch.y, R, ang - h2 - Math.PI / 2, ang + h2 + Math.PI / 2, true); ctx.closePath(); ctx.fill();
    }
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(ang); ctx.fillStyle = '#4A4236'; ctx.fillRect(-19 * k, -5 * k, 30 * k, 10 * k); ctx.fillRect(9 * k, -8 * k, 9 * k, 16 * k); ctx.fillStyle = '#FFE9BE'; ctx.fillRect(17 * k, -7.5 * k, 3.6 * k, 15 * k); ctx.restore();
    ctx.drawImage(shade, man.x - w / 2, man.y - h + 10, sw / dpr, sh / dpr);
  }

  let told = { p: null }, went = null;
  function frame() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    people.sort((a, b) => a.y - b.y);
    const w = phase === 'dark' ? 0 : clamp((clock - foundT - HOLD) / WIPE, 0, 1), full = w >= 1;
    const pulse = phase === 'found' && !w ? Math.sin((clock - foundT) * 12) * 5 : 0;
    const R = phase === 'dark' ? torch.r : torch.r0 + pulse + ease(w) * Math.hypot(W, H);
    if (!full) {
      ctx.fillStyle = FLOOR; ctx.fillRect(0, 0, W, H); paintType(dimType());
      for (const p of people) if (!p.flying) put(p, 'dark');
      const glow = ctx.createRadialGradient(torch.x, torch.y, R, torch.x, torch.y, R * 1.9);
      glow.addColorStop(0, 'rgba(255,232,190,.20)'); glow.addColorStop(1, 'rgba(255,232,190,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    if (!full) { ctx.beginPath(); ctx.arc(torch.x, torch.y, R, 0, 7); ctx.clip(); }
    const up = full && Stage.journey && Stage.journey.lift0 ? Stage.journey.lift0() : 0; Stage.lift = up;
    if (up !== sayUp) { sayUp = up; const el = $('say'); if (el) el.style.translate = up ? `0 ${up}px` : ''; }
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); ctx.translate(0, up); paintType(INK); ctx.translate(0, -up);
    for (const p of people) if (!p.flying && (full || Math.hypot(p.x - torch.x, p.y - PH / 2 - torch.y) < R + PH)) put(p, 'lit');
    if (!w) {
      const v = ctx.createRadialGradient(torch.x, torch.y, R * 0.55, torch.x, torch.y, R);
      v.addColorStop(0, 'rgba(90,62,20,0)'); v.addColorStop(1, 'rgba(90,62,20,.34)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    if (!full) {
      const h = phase === 'dark' ? heat() : 1, mix = (a, b) => Math.round(a + (b - a) * h * h);
      ctx.strokeStyle = `rgb(${mix(244, RING[0])},${mix(240, RING[1])},${mix(230, RING[2])})`; ctx.lineWidth = 3 + 5 * h; ctx.beginPath(); ctx.arc(torch.x, torch.y, R, 0, 7); ctx.stroke();
    }
    if (HIM) paintMan(R, !full && (phase === 'dark' || !w || Math.hypot(man.x - torch.x, man.y - man.h * 0.5 - torch.y) > R));
    if (speaker !== told.p || speaker && speaker.line !== told.line) { if (told.p) went = { p: told.p, line: told.line, t: clock }; told = { p: speaker, line: speaker && speaker.line, t: clock }; }
    if (went && clock - went.t < 0.16 && !still) bubble(went.p, went.line, false, 1 - (clock - went.t) / 0.16); else went = null;
    if (speaker) { const u = clamp((clock - told.t - (went ? 0.1 : 0)) / 0.26, 0, 1) - 1; talkBox = bubble(speaker, speaker.line, false, still ? 1 : Math.max(0.02, 1 + 2.7 * u * u * u + 1.7 * u * u)); } else talkBox = null;
    ctx.translate(0, up); cueWas = !!cueBox; cueBox = null;
    if (hero.flying) {
      paintHero();
      if (clock - foundT < HOLD + 0.3) askBox = bubble(hero, ASK, true);
      else if (hero.landed && !Stage.scrolled && (still || clock - landT > 2.2)) {
        const no = !still && (!!flight || mum(hero.spot)); if (no !== mute) { mute = no; muteT = no && !cueWas ? -99 : clock; }
        const praise = alone && !still && clock - landT < 4.6;
        const z = still ? 1 : mute ? 1 - (clock - muteT) / 0.12 : pop(clock - Math.max(landT + (alone && !praise ? 4.6 : 2.2), muteT)); if (z > 0.02) cueBox = praise ? bubble(hero, `${seconds} second${seconds === 1 ? '' : 's'}!`, true, z) : bubble(hero, SAYS, true, z, true);
      }
    }
    else if (calling) askBox = bubble(hero, ASK, true, pop(clock - CALL));
    ctx.translate(0, -up);
    handX = 0; if (full && hero.landed && Stage.journey && Stage.journey.sign) handX = Stage.journey.sign(ctx, clock - landT - (alone ? 2.4 : 0) , HIM ? brow().x1 : 0, textEnd) || 0;
  }
  const SHARP = [2, 1.5, 1.2]; let level = 0, last1 = 0, late = 0, count = 0, before = 0, calm = 1000, fixed = false, ratio = devicePixelRatio;
  const coarser = () => { const now = Math.min(devicePixelRatio || 1, SHARP[level]); for (let n = level + 1; n < SHARP.length; n++) if (SHARP[n] <= now * 0.9) return n; return 0; };
  function pace(ms) {
    if (fixed || phase !== 'lit' || !hero.landed || flight) return; if (ms > 1000 || document.hidden) { late = count = 0; return; }
    if (calm > 0) { calm -= ms; return; } late += Math.min(ms, 250); if (++count < 70 && late < 2600) return; const mean = late / count, was = before; late = count = before = 0;
    if (was && mean > was * 0.88) { level = last1; fixed = true; } else if (mean > 25 && coarser()) { before = mean; last1 = level; level = coarser(); } else return;
    calm = 900; size();
  }
  function turn(now) {
    if (devicePixelRatio !== ratio) size();
    const ms = now - last, dt = Math.min(0.05, ms / 1000 || 0); last = now; clock += dt; pace(ms);
    if ((phase === 'lit' || (phase === 'found' && clock - foundT > HOLD + WIPE)) && Stage.journey && Stage.journey.turn(dt)) return;
    if (phase === 'dark' && clock > 26) seek = true;
    const k = 1 - Math.exp(-dt * 11), hx = hero.x, hy = hero.y - PH * 0.5;
    if (phase === 'dark') {
      if (!calling && clock > CALL) { calling = true; hero.cheer = 1e9; }
      if (!auto && !seek && clock - touched > (down ? 6 : byTouch ? 3 : 4)) { auto = true; homeT = clock; homeX = torch.x; homeY = torch.y; }
      if (seek) { torch.tx = hx; torch.ty = hy; }
      else if (finger.on && !auto) {
        const up = finger.drag ? ease(clamp((clock - finger.dragT) / 0.18, 0, 1)) * torch.r * 1.2 : 0;
        torch.tx = clamp(finger.x, 0, W); torch.ty = clamp(finger.y - up, 0, H);
      }
      else if (auto) {
        if (homeT === null && clock > CALL + GO) { homeT = clock; homeX = torch.tx; homeY = torch.ty; }
        if (homeT === null) { const p = wander(clock); torch.tx = p.x; torch.ty = p.y; }
        else { const e = ease(clamp((clock - homeT) / RIDE, 0, 1)); torch.tx = homeX + (hx - homeX) * e; torch.ty = homeY + (hy - homeY) * e; }
      }
      torch.x += (torch.tx - torch.x) * k; torch.y += (torch.ty - torch.y) * k;
      const on = Math.hypot(torch.x - hx, torch.y - hy) < torch.r * 0.8 && (!auto || homeT !== null);
      holdT = on ? holdT + dt : 0; if (holdT > (seek ? 0.1 : 0.28)) find(!auto && !skipped);
    } else {
      torch.x += (torch.tx - torch.x) * k; torch.y += (torch.ty - torch.y) * k;
      if (clock - foundT > HOLD && !stage.classList.contains('lit')) { stage.classList.add('lit'); clear(); open(); }
      moveHero();
    }
    if (phase === 'dark' || clock - foundT > HOLD) step(dt);
    listen(); frame();
  }
  function fail(e) {
    dead = true; root.className = ''; stage.style.minHeight = ''; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = PAPER;
    try { const sy = $('say'); if (sy) sy.removeAttribute('style'); const J = window.Stage && window.Stage.journey; if (J && J.plain) J.plain(); } catch (e2) {}
    if (window.console) console.error(e);
  }
  const safely = f => () => { if (dead) return; try { f(); } catch (e) { fail(e); } };
  let bad = 0;
  function tick(now) {
    if (dead) return;
    try { turn(now); bad = 0; } catch (e) { console.error(e); if (++bad > 2) return fail(e); cv.width = cv.width; }
    requestAnimationFrame(tick);
  }

  const dab = () => { const g = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }).getContext('2d'); g.fillRect(0, 0, 16, 16); return g; }, seenIn = g => g.getImageData(8, 8, 1, 1).data[3] > 0;
  let dot = null;
  function again() {
    if (dead) return; const sh = $('sheet'); if (sh && sh.open) { setTimeout(again, 1000); return; }
    try { const [at, times] = JSON.parse(sessionStorage.getItem('crowd-again') || '[0,0]'), n = Date.now(), left = at + 15000 * Math.pow(4, Math.min(times - 1, 4)) - n; if (left > 0) { setTimeout(again, left + 50); return; } sessionStorage.setItem('crowd-again', JSON.stringify([n, times + 1])); } catch (e) { return; }
    location.reload();
  }
  function look() { try { if (dead || document.hidden || !dot || seenIn(dot)) return; dot = dab(); if (seenIn(dot)) again(); else dot = null; } catch (e) { dot = null; } }
  if ('oncontextlost' in cv) cv.addEventListener('contextrestored', again);
  else {
    dot = dab(); const back = () => { if (!document.hidden) for (const ms of [0, 400, 1500]) setTimeout(look, ms); };
    document.addEventListener('visibilitychange', back); addEventListener('pageshow', back);
    setInterval(() => { const J = window.Stage && window.Stage.journey; if (!J || J.resting) look(); }, 3000);
  }

  const least = () => W >= 520 ? 270 : 400;
  function size() {
    const oldW = W, oldH = H, oldTop = bandTop, was = sprites.length ? PH * dpr : 0; W = boxW = stage.clientWidth; boxH = stage.clientHeight; H = Math.max(boxH, least()); cv.style.height = H > boxH ? H + 'px' : '';  ratio = devicePixelRatio; const most = Math.max(1, Math.sqrt(9e6 / (W * H || 1))); dpr = Math.min(devicePixelRatio || 1, SHARP[level], most);
    if (H === boxH && Math.min(SHARP[0], most) >= devicePixelRatio) { const r = stage.getBoundingClientRect(); H = r.height; W = r.width; }
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); PH = clamp(W * 0.056, 54, 84); torch.r = clamp(Math.min(W, H) * 0.19, 84, 165);
    if (PH * dpr !== was) makeSprites();
    setType(); seat(); flight = null;
    if (oldW && hero) {
      const kx = W / oldW, ky = H / oldH; torch.x *= kx; torch.tx *= kx; torch.y *= ky; torch.ty *= ky;
      if (hero.flying && !hero.landed) { hero.x0 *= kx; hero.y0 *= ky; if (hero.fly) { const q = type.perch, s = q.spots[q.home]; hero.fly = arc(hero.y0, s.y, Math.min(q.h * 0.4, s.y - q.h - 6)); } }
    }
    if (oldW) for (const p of people) {
      p.x *= W / oldW; p.tx = null;
      if (phase === 'lit' && !p.hot && oldH - 4 > oldTop) p.y = bandTop + clamp((p.y - oldTop) / (oldH - 4 - oldTop), 0, 1) * (H - 4 - bandTop);
      else p.y *= H / oldH;
    }
    if (hero && hero.landed) hero.spot = type.perch.home;
    if (Stage.journey) Stage.journey.size();
  }
  const show = yes => { const el = $('say'); if (el) el.classList.toggle('on', yes); };
  function begin() {
    phase = 'dark'; clock = 0; man.t0 = man.move = man.q = null; man.arm = man.ta = 0; holdT = 0; lineKick = -9; kickBy = 1; speaker = null; speakT = -9; taps = 0;
    auto = true; homeT = null; seek = false; skipped = false; down = false; touched = -9; calling = false; askBox = null; flight = null; mute = false; muteT = -99; trickN = 0; nextMove = 0;
    finger.on = finger.drag = false; nudge = null; mouse.x = mouse.y = -999;
    act = Hero.actor(thud);
    stage.classList.remove('lit', 'found'); show(false); cv.style.cursor = ''; cv.setAttribute('aria-label', LABEL.dark); cast();
    const p = wander(0); torch.x = torch.tx = p.x; torch.y = torch.ty = p.y;
  }
  function settle() {
    phase = 'lit'; clock = 99; foundT = 0; calling = false; speaker = null; stage.classList.add('lit'); hero.flying = hero.landed = true; tell(FOUND);
    for (const p of people) if (!p.hot) { choose(p); p.x = p.tx; p.y = p.ty; p.run = p.moving = false; p.dir = type.perch.x > p.x ? 1 : -1; }
    const q = type.perch; hero.spot = q.home; hero.x = q.x; hero.y = q.y; hero.h = q.h; hero.face = openSide(q.x);
    show(true); cv.setAttribute('aria-label', LABEL.still); open(); frame();
  }
  function arrive() {
    phase = 'lit'; foundT = clock - 60; landT = clock; calling = false; speaker = null; stage.classList.add('lit', 'found'); hero.flying = hero.landed = true; tell(FOUND);
    for (const p of people) if (!p.hot) { choose(p); p.x = p.tx; p.y = p.ty; p.tx = null; p.run = p.moving = false; p.wait = rnd(0, 5); p.dir = type.perch.x > p.x ? 1 : -1; }
    const q = type.perch; hero.spot = q.home; hero.x = q.x; hero.y = q.y; hero.h = q.h; hero.face = openSide(q.x);
    torch.x = torch.tx = hero.x; torch.y = torch.ty = hero.y; torch.r0 = torch.r;
    show(true); cv.setAttribute('aria-label', LABEL.lit); later(); open();
  }
  const where = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function take(x, y) { if (phase !== 'dark' || seek) return; auto = false; touched = clock; torch.tx = clamp(x, 0, W); torch.ty = clamp(y, 0, H); }
  function onHim(x, y) {
    y -= Stage.lift || 0;
    const h = hero.flying ? hero.h : PH * depth(hero.y), wide = Math.max(h * 0.4, 36), b = phase === 'dark' && calling && askBox;
    return (Math.abs(x - hero.x) < wide && y > hero.y - h * 1.15 - 8 && y < hero.y + 14) || !!b && x > b.x - 10 && x < b.x + b.w + 10 && y > b.y - 10 && y < b.y + b.h + 10;
  }
  const send = quick => { if (phase === 'dark') { seek = true; auto = false; skipped = !!quick; } };
  stage.addEventListener('pointermove', e => {
    if (e.isPrimary === false || e.target.closest('button,a')) return;
    const [x, y] = where(e);
    if (phase === 'dark') {
      if (e.pointerType === 'mouse') {
        if (!nudge) nudge = [x, y];
        if (nudge === true || Math.hypot(x - nudge[0], y - nudge[1]) > 12) { nudge = true; byTouch = false; take(x, y); }
      } else if (finger.on) {
        finger.x = x; finger.y = y; byTouch = true;
        if (!seek && Math.hypot(x - finger.rx, y - finger.ry) > 8) { auto = false; touched = clock; finger.rx = x; finger.ry = y; }
        if (e.timeStamp - finger.qt >= 40) { finger.py = finger.qy; finger.pt = finger.qt; finger.qy = y; finger.qt = e.timeStamp; }
        if (!finger.moved && Math.hypot(x - finger.x0, y - finger.y0) > 10) { finger.moved = true; if (!finger.drag) { finger.drag = true; finger.dragT = clock; } }
      }
    } else { mouse.x = x; mouse.y = y; if (!away()) cv.style.cursor = phase === 'lit' && !still && (onHim(x, y) || onMan(x, y) || onCue(x, y)) ? 'pointer' : ''; }
    if (still && phase === 'lit' && !away()) { listen(); frame(); }
  });
  cv.addEventListener('contextmenu', e => { if (e.pointerType ? e.pointerType === 'touch' : byTouch) e.preventDefault(); });
  cv.addEventListener('pointerdown', e => {
    const [x, y] = where(e);
    if (e.isPrimary === false) { if (phase === 'dark' && onHim(x, y)) send(); return; }
    byTouch = e.pointerType !== 'mouse'; down = true; touched = clock;
    if (phase === 'dark') {
      if (onHim(x, y)) send();
      else if (byTouch) {
        const grip = finger.drag && Math.hypot(x - torch.tx, y - torch.r * 1.2 - torch.ty) < 60;
        Object.assign(finger, { on: true, x, y, x0: x, y0: y, t0: e.timeStamp, moved: false, drag: grip, dragT: clock - 1, py: y, pt: e.timeStamp, qy: y, qt: e.timeStamp, rx: x, ry: y });
        if (!seek) auto = false;
      } else { nudge = true; take(x, y); }
    } else if (phase === 'lit') { if (onHim(x, y)) trick(); else { mouse.x = x; mouse.y = y; if (onMan(x, y) && !still && !away()) { man.move = man.move === 'cheer' ? 'salute' : 'cheer'; man.m0 = clock; man.was = man.last; } } }
    if (still && phase === 'lit' && !away()) { listen(); frame(); }
  });
  function lifted(e) {
    if (e && e.isPrimary === false) return;
    if (finger.on && phase === 'dark' && e && e.type === 'pointerup') {
      const [x, y] = where(e), dx = x - finger.x0, dy = y - finger.y0;
      const held = e.timeStamp - finger.t0, upright = Math.abs(dx) < -dy * 0.6, speed = (y - finger.py) / Math.max(16, e.timeStamp - finger.pt);
      if (upright && ((held < 320 && dy < -70) || (held < 700 && dy < -50 && speed < -0.5))) send(true);
      else if (!finger.moved) { finger.drag = false; take(finger.x0, finger.y0); if (++taps > 2 && Math.hypot(finger.x0 - hero.x, finger.y0 - hero.y + PH * 0.5) > torch.r * 0.8) send(true); }
    }
    finger.on = false; down = false; touched = clock;
  }
  addEventListener('pointerup', lifted); addEventListener('pointercancel', lifted);
  addEventListener('blur', () => lifted()); document.addEventListener('visibilitychange', () => { if (document.hidden) lifted(); });
  stage.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; mouse.x = mouse.y = -999; if (still && phase === 'lit' && !away()) { listen(); frame(); } });
  let roll = 0, rollT = 0;
  stage.addEventListener('wheel', e => { if (phase !== 'dark') return; if (e.timeStamp - rollT > 400) roll = 0; rollT = e.timeStamp; roll += e.deltaY; if (roll > 60) send(true); }, { passive: true });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') return find(false);
    if (e.target !== cv && e.target !== document.body && e.target !== document.documentElement) return;
    if (e.key === 'Enter' || (e.key === ' ' && !e.shiftKey)) {
      if (phase === 'dark') { e.preventDefault(); send(); } else if (!still && !away() && phase === 'lit' && e.key === 'Enter' && e.target === cv) { e.preventDefault(); trick(); }
      return;
    }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || phase !== 'dark') return;
    e.preventDefault(); byTouch = false; nudge = true; take(torch.tx + d[0] * 46, torch.ty + d[1] * 46);
  });
  const click = (id, f) => { const el = $(id); if (el) el.onclick = f; return el; };
  const skip = click('skip', () => find(false));
  if (skip && /[?&]skip\b/.test(location.search)) skip.hidden = false;

  const Stage = window.Stage = {
    fail, gap,
    stage, cv, ctx, still, withCall, HOT, HOTPAL, INK, PAPER, FLOOR, U, FR, clamp, ease, bell, rnd, arc,
    get W() { return W; }, get H() { return H; }, get room() { return boxH; }, get dpr() { return dpr; }, get PH() { return PH; },
    get people() { return people; }, get hero() { return hero; }, get act() { return act; }, get sprites() { return sprites; },
    get clock() { return clock; }, get phase() { return phase; }, get type() { return type; }, get bandTop() { return bandTop; }, get textEnd() { return textEnd; },
    onCue, get kick() { return hero && hero.landed ? kickAt(clock - lineKick) : 0; },
    im, pal, depth, s0, pill, paintType, paint: () => frame(), letterTops, thud, back, openSide, finish, tidy, settle: () => { if (still) settle(); },
    journey: null, busy: false, scrolled: false, lift: 0,
  };

  let fontsIn = false;
  const fonts = Promise.all([document.fonts.load('800 100px Bricolage'), document.fonts.load('600 18px Sans')]).catch(() => {}).then(() => { fontsIn = true; });
  Promise.race([fonts, new Promise(r => setTimeout(r, 1200))]).then(safely(() => {
    const late = !fontsIn;
    size(); begin();
    let seen = location.hash.length > 1; try { seen = seen || !!sessionStorage.getItem('crowd-seen'); } catch (e) {}
    if (still) settle(); else { if (seen) arrive(); requestAnimationFrame(t => { last = t; tick(t); }); }
    if (late) fonts.then(safely(() => { setType(); seat(); if (hero.landed) hero.spot = type.perch.home; if (Stage.journey) Stage.journey.size(); if (still && !away()) settle(); }));
    const typing = () => stage.clientWidth === boxW && stage.clientHeight < boxH && document.activeElement && document.activeElement.id === 'tel' && matchMedia('(pointer:coarse)').matches;
    let w; const fit = () => { clearTimeout(w); if (typing()) { cv.style.height = H + 'px'; return; } w = setTimeout(safely(() => { if (stage.clientWidth === boxW && stage.clientHeight === boxH) { cv.style.height = H > boxH + 1 ? H + 'px' : ''; return; } size(); if (still && !away()) settle(); }), 120); };
    if (window.ResizeObserver) new ResizeObserver(fit).observe(stage); else addEventListener('resize', fit);
    let tallest = 0, across = 0; const reach = () => { if (dead) return; const w = document.documentElement.clientWidth, h = innerHeight, z = window.visualViewport; if (z && Math.abs(z.scale - 1) > 0.01) return;  if (w !== across || h < tallest - 160) { across = w; tallest = 0; stage.style.minHeight = ''; } tallest = Math.max(tallest, h); if (stage.clientHeight < tallest - 20) stage.style.minHeight = tallest + 'px'; };
    if (matchMedia('(pointer:coarse)').matches) { reach(); addEventListener('resize', reach); }
  }));
  window.sceneOn = true;
  window.__scene = { get s() { return { phase, clock, hero: hero && { x: hero.x, y: hero.y, h: hero.h, face: hero.face, spot: hero.spot }, n: people.length, torch, seconds, W, H, bandTop, PH, size: type.size, auto, calling, seek, move: act && act.now, perch: type.perch, askBox, talkBox, cueBox, brow: HIM ? brow() : null, textEnd }; } };
}
