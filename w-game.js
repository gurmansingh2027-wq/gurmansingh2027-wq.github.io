(() => {
  const S = window.Stage, K = window.Kit; if (!S || !K) return;
  const { TAU, clamp, lerp, smooth, bell, seg, hash, poly, box } = K, { sin, cos, abs, min, max, PI, hypot, floor, ceil, sign, exp } = Math;

  const Rules = (() => {
    const { min, max, floor } = Math, COLS = 6, WALL = 3;
    const ADS = { dear: [1, '###'], blast: [2, '#', '#'], fake: [1, '##'], buy: [2, '##', '#.'], posts: [3, '#', '#', '#'], made: [2, '##', '#.'], fast: [2, '###', '###'], unread: [3, '##', '##', '#.'], voice: [3, '###', '#..', '#..'], bots: [3, '##', '##', '##'], model: [1, '##'], last: [1, '#'] };
    const RING = 'dear+2 buy+0 posts+5 fake+0 made+4 unread+0 model+4 blast+0 bots+4 last+0 fast+3 voice+0'.split(' ');
    const wide = g => max(...g.map(p => p[0])) + 1, high = g => max(...g.map(p => p[1])) + 1, has = (g, x, y) => g.some(p => p[0] === x && p[1] === y);
    function ad(name) {
      const [id, x] = name.split('+'), [rows, ...lines] = ADS[id], gap = lines.flatMap((r, y) => [...r].map((q, i) => q === '#' ? [i, y] : null).filter(Boolean));
      return { name, id, rows, x: +x, gap, w: wide(gap), open: (i, j) => has(gap, i - x, j), deep: Array.from({ length: COLS }, (_, i) => gap.filter(p => p[0] === i - x).length) };
    }
    function sink(c, g, x) { const h = high(g); let k = 0; while (k < c.rows && g.every(([a, b]) => { const r = b - h + k + 1; return r < 0 || c.open(a + x, r); })) k++; return k; }

    function play(list, o, say) {
      const m = { list, o, p: null, ph: 'next', t: 0, wait: 0, n: 0, idle: 0, quiet: 0 }, free = () => m.ph === 'fall' || m.ph === 'up', go = ph => { m.ph = ph; m.t = 0; };
      m.fits = () => !!m.p && !!list[0] && m.p.x === list[0].x; m.floor = () => sink(list[0], m.p.g, m.p.x); m.free = () => free() && !m.p.go; m.more = wait => { m.wait = wait; go('next'); };
      m.enter = there => {
        const c = list[0], g = c.gap, p = m.p = { g, x: there ? c.x : floor((COLS - c.w) / 2), y: 0, hold: 0, rest: 0, tries: 0, t: 0, go: 0, spin: 0 }; if (!there && m.fits()) p.x += p.x > 0 ? -1 : 1;
        p.y = p.y0 = min(-0.6, high(g) - m.o.air()); go('fall'); say('in', p);
      };
      const hand = by => { if (by !== 'auto') m.idle = 0; };
      m.to = (x, by) => { if (!free()) return false; const p = m.p; if (p.go) return true; hand(by); x = max(0, min(COLS - wide(p.g), x)); if (x !== p.x) { p.x = x; p.y = min(p.y, m.floor()); p.dive = false; p.hold = p.rest = 0;  say('step', p); } return true; };
      m.turn = () => { if (!free()) return false; m.idle = 0; if (!m.p.go && !m.p.spin) { m.p.spin = 4; say('turn', m.p); } return true; };
      m.put = by => { if (!free()) return false; const p = m.p, c = list[0]; if (p.go) return true; hand(by); p.x = c.x; p.y = min(p.y, 0); p.go = m.o.go; if (m.ph === 'up') go('fall'); say('step', p); return true; };
      m.drop = by => { if (!free()) return false; const p = m.p; if (p.go) return true; hand(by); if (m.ph === 'up') return true;  if (m.fits() && m.quiet <= 0) pull(); else if (p.tries > 1) return m.put(by); else p.dive = true; return true; };
      const pull = () => { const p = m.p; p.from = p.y; p.long = 0.09 + 0.026 * (list[0].rows - p.y); go('pull'); say('pull', p); };
      const bounce = () => { const p = m.p; p.tries++; p.dive = false; p.from = p.y; go('up'); say('bounce', p); };
      m.step = dt => {
        const p = m.p, c = list[0]; m.t += dt; m.quiet = max(0, m.quiet - dt); if (p) { p.t += dt; p.spin = max(0, p.spin - dt / 0.1); }
        if (m.ph === 'next') { if (m.t >= m.wait && c) m.enter(); }
        else if (free()) {
          if (p.go) { p.go = max(1e-6, p.go - dt); if (p.go <= 1e-6 && m.quiet <= 0) { p.go = 0; return pull(); } if (m.ph === 'fall') p.y = min(-0.25, p.y - p.y0 / m.o.fall(m.n) * dt * 0.5); return; }
          m.idle += dt; if (m.o.idle && m.idle > m.o.idle) { m.idle = 0; return say('idle'); }
          if (m.ph === 'up') { const k = min(1, m.t / 0.5); p.y = min(m.floor(), p.from + (p.y0 - p.from) * (1 - (1 - k) * (1 - k))); if (k < 1) return; go('fall'); p.rest = p.hold = 0; if (p.tries > 1) m.put('auto'); return; }
          if (m.fits()) { p.hold += dt; if (m.quiet <= 0 && (p.hold >= m.o.hold || p.dive)) return pull(); } else p.hold = 0;
          const f = m.floor(); p.y += (p.dive ? 26 : -p.y0 / m.o.fall(m.n)) * dt; if (p.y >= f) { p.y = f; p.rest += dt; if (p.rest > (p.dive ? 0.09 : m.o.rest) && !m.fits()) bounce(); }
        } else if (m.ph === 'pull') { const k = min(1, m.t / p.long); p.y = p.from + (c.rows - p.from) * k * k; if (k >= 1) { p.y = c.rows; m.n++; go('set'); say('fit', p); } }
        else if (m.ph === 'set') { if (m.t < m.o.set) return; list.shift(); m.p = null; say('gone', c); m.quiet = m.o.quiet; if (list[0]) m.enter(); else { go('over'); say('over'); } }
      };
      return m;
    }
    return { COLS, WALL, ADS, RING, wide, high, has, ad, sink, play };
  })();
  const { COLS, WALL } = Rules, INK = '#15130F', HOT = '#FF4A1C', SKY = '#121A47', HAZE = '#18225A', MOON = '#212D6E', MOON2 = '#2C3A85', NEAR = '#0B0D22', WELL = '#070A1F', PIT = '#0D1236';
  const SEA = '#3C9C8B', SEA2 = '#2F8E7F', MINT = '#52B9A3', CREAM = '#FBF4E4', CREAM2 = '#DCCBA6', RED = '#C7303C', RED2 = '#8E1B28', NAVY = '#26315E', LAMP = '#FFE9A8', BEAM = '#171F56';

  const TONE = { pink: ['#FF8CBB', '#FF6FA9'], lemon: ['#FBE74A', '#EBD22F'], lime: ['#C2EF55', '#A5D836'], aqua: ['#85E4E0', '#60D2CD'], lilac: ['#C3AEFF', '#AB90F6'], pale: ['#D9D6E8', '#C3BFDA'] };
  const M = {
    dear: { bad: ['Dear'], good: ['Write to one person'], tone: 'pale' }, blast: { bad: ['Blast', 'everyone'], good: ['Test small first'], tone: 'pink' }, fake: { bad: ['Fake reviews'], good: ['Use the customer’s words'], tone: 'lemon' },
    buy: { bad: ['Buy', 'followers'], good: ['Find who', 'will buy'], tone: 'lime' }, posts: { bad: ['100 posts a day', '100 posts a day', '100 posts a day'], rows: 1, good: ['Post', 'what works'], tone: 'pink' }, made: { bad: ['Made-up', 'numbers'], good: ['Show the', 'real number'], tone: 'aqua' },
    fast: { bad: ['In today’s', 'fast-paced', 'world'], good: ['Get to', 'the point'], tone: 'pale' }, unread: { bad: ['Post it', 'unread'], good: ['A person', 'checks it'], tone: 'lilac' }, voice: { bad: ['Copy a', 'voice,', 'don’t ask'], rows: 1, good: ['Ask first'], tone: 'lilac' },
    bots: { bad: ['Bots', 'that', 'comment'], good: ['Reply', 'yourself'], tone: 'lime' }, model: { bad: ['As an AI model, I'], good: ['Say when it’s AI'], tone: 'pale' }, last: { bad: ['LAST CHANCE!!!'], good: ['Say it once'], tone: 'pink' },
  };

  let v = null, G = null, last = null, w = null, el = null;
  const pen = document.createElement('canvas').getContext('2d'), rnd = seed => { let n = seed; return () => hash(n += 1.73); }, MK = () => Worlds.marks = Worlds.marks || {};

  function lay(v0) {
    v = v0; const { W, H, VH, wide, short, bot } = v, b = w.beats[0], was = G; b.top = wide ? (short ? VH * 0.06 : VH * 0.12) : max(12, VH * 0.024);
    const u = short ? clamp(bot / 480, 0.5, 0.72) : wide ? clamp(min(W / 900, VH / 560), 0.9, 1.75) : clamp(min(W / 380, VH / 600), 0.8, 1.6), crowd = bot - (short ? 3 : 13) * u, foot = crowd - (short ? 24 : 34) * u;
    const top = wide ? (short ? 5 : VH * 0.036) : b.top + b.h + 9, fr = z => max(7, z * 0.38), size = rows => min((foot - top) / (rows + 0.76), (wide ? W * 0.36 : W - 100) / (COLS + 0.76)); let up = 5, low = 6.7;
    while (up < 8 && size(up + low + 1) > size(up + low) - 0.01) up++;  while (up > 4 && size(up + low) < 33) up--; for (const n of [6, 5]) if (size(up + low) < 29) low = n; while (up > 3 && size(up + low) < 28) up--;
    const q = floor(size(up + low) * 2) / 2, f = fr(q), rows = up + low, ww = q * COLS, wh = q * rows, x = Math.round((wide ? W * (short ? 0.6 : 0.64) : W / 2) - ww / 2), y = Math.round(wide || foot - top - wh - f * 2 < 30 ? foot - f - wh : lerp(top + f, foot - f - wh, 0.75));
    G = { W, H, VH, bot, u, q, f, up, low, rows, x, y, ww, wh, face: y + up * q, floor: y + wh, crowd, ex: wide ? 60 : 100 * u, mid: x + ww / 2, hh: 3.3 * q, rh: min(5, rows - 3.7) * q };
    const bk = document.getElementById('go'), bb = document.getElementById('book'), r0 = wide && bk ? bk.getBoundingClientRect() : null, r1 = wide && bb ? bb.getBoundingClientRect() : null; G.keep = wide ? (r0 && r0.width ? [r0.left - 14 * u, (r1 && r1.right || W) + 14 * u] : [W - v.pad - 360, W]) : null; G.words = wide ? null : b.top + b.h + 6;
    if (wide && !short && !TOUCH) { const kw = min(10.4 * q, (W - G.mid - 20) * 2), ky = G.floor - 2.5 * q; G.key = { x: G.mid - kw / 2, w: kw, top: ky, h: 2.5 * q, lip: 0.62 * q, go: 0.42 * q, deep: 0.17 * q, hop: clamp(ky - G.rh - G.hh * 1.2 - 8, 0.2 * q, 0.8 * q) }; if (el) for (const [k, n] of [['x', G.key.x - v.pad], ['y', ky - b.top], ['w', kw], ['h', G.key.h + G.key.lip * 0.35]]) el.style.setProperty('--k' + k, Math.round(n) + 'px'); }
    if (el) el.style.setProperty('--gm', Math.round(x - f - v.pad - (short ? 14 : 30)) + 'px');
    crowd0(was); if (!was || was.q !== G.q) { g.late = null; g.sl = { v: 0, t: 0, d: 1 }; } if (!g.m) fresh(); else if (S.still && g.m.p && g.m.ph === 'fall') g.m.p.y = air(); g.rev++;
  }

  const LOOKS = People.LOOKS.filter(l => !l.size).map(l => ({ hair: l.hair, top: l.top, item: l.item === 'pack' || l.item === 'headphones' ? l.item : undefined })), NL = LOOKS.length, pick = (r, a) => a[floor(r() * a.length)];
  const FACES = LOOKS.map((l, i) => i).filter(i => !['cap', 'turban'].includes(LOOKS[i].hair) && !LOOKS[i].item);
  const PAL = {
    dark: LOOKS.map((_, i) => { const r = rnd(i * 5.3 + 2), top = pick(r, ['#242544', '#1E1F3B', '#2A2B4D', '#20213F']); return { skin: '#3D3B5D', skin2: '#33314F', eye: '#12122A', hair: '#17172F', top, top2: '#2D2E52', arm: top, bottom: '#1A1B34', bottom2: '#16172D', shoe: '#12122A', item: pick(r, ['#1A1A35', '#2F2F55', '#34335C']), shade: 'rgba(5,6,24,.25)' }; }),
    dim: LOOKS.map(() => ({ skin: '#6A668F', skin2: '#57537B', eye: '#6A668F', hair: '#2A2A4C', top: '#444677', top2: '#52558A', arm: '#3D3F6C', bottom: '#2C2D52', bottom2: '#262747', shoe: '#1D1E3B', item: '#44446F', shade: 'rgba(5,6,24,.25)' })),
    hot: LOOKS.map((_, i) => { const r = rnd(i * 3.1 + 9), s = pick(r, [['#A8653A', '#8F5230'], ['#C98B5C', '#AF7347'], ['#8A5532', '#704425'], ['#B9774A', '#9E6038']]); return { skin: s[0], skin2: s[1], eye: INK, hair: INK, top: HOT, top2: '#D8370F', arm: '#E63C10', bottom: '#2C2820', bottom2: INK, shoe: HOT, item: '#D8370F', shade: 'rgba(120,20,0,.16)' }; }),
  };
  const HB = [-66, -350, 156, 139], BB = [-72, -238, 170, 210], FB = [-80, -362, 190, 366], ROWS = [[-50, 0.335], [-25, 0.39], [4, 0.45]];
  function piece(kind, i, tone) {
    const B = kind === 'h' ? HB : BB, z = 0.47 * G.u; return K.art('gm-' + kind + i + tone, B[2] * z, B[3] * z, q => { q.scale(z, z); q.translate(-B[0], -B[1]); q.save(); q.beginPath(); if (kind === 'h') q.rect(-90, -360, 220, 133); else q.rect(-90, -229, 220, 320); q.clip(); const pal = PAL[tone][i], beard = LOOKS[i].hair === 'turban'; People.draw(q, beard && kind === 'b' ? Object.assign({}, LOOKS[i], { hair: 'short' }) : LOOKS[i], 'stand', 0, pal); q.restore(); if (kind !== 'h' || !beard) return; q.translate(6, -218); q.scale(1.22, 1.22); q.translate(-6, 229); q.fillStyle = pal.hair; q.fill(new Path2D('M-6 -254 C2 -246 14 -244 33 -254 C35 -236 22 -226 8 -229 C-2 -232 -8 -242 -6 -254 Z')); });
  }
  const whole = (i, tone, pose) => { const z = (pose === 'cheer' ? 0.42 : 0.3) * G.u * (v.wide ? 1.2 : 1); return K.art('gm-f' + i + tone + pose, FB[2] * z, FB[3] * z, q => { q.scale(z, z); q.translate(-FB[0], -FB[1]); People.draw(q, LOOKS[i], pose, 0.6, PAL[tone][i]); }); };
  function crowd0(was) {
    const { W, u, ex } = G, P = []; let n = 0; ROWS.forEach(([dy, s], r) => { const gap = 92 * s * u, m = ceil((W + ex * 2) / gap) + 1; for (let k = 0; k < m; k++, n++) { const h = hash(n * 3.17 + 5), i = r ? FACES[floor(hash(n * 1.31 + 3) * FACES.length)] : floor(hash(n * 1.31 + 3) * NL); P.push({ n, r, x: -ex + (k + 0.5 * (r & 1) + (h - 0.5) * 0.3) * gap, y: G.crowd + dy * u + (hash(n + 60) - 0.5) * 8 * u, k: s * u * (0.95 + 0.1 * hash(n + 90)), i, f: h > 0.5 ? 1 : -1, tilt: 0.4, hot: 0, t0: -9, back: -9, h, out: null }); } });
    G.P = P; if (was && was.P) for (const p of was.P) if (p.hot) { const b = was.W === W && was.u === u ? P[p.n] : goalFor(p.x / was.W * W); if (b) { b.hot = 1; b.t0 = p.t0; b.i = p.i; } }
    if (g.leaps) for (const l of g.leaps) { l.p = goalFor(l.x0); if (l.p) l.p.taken = true; }
  }
  function front(c) {
    const { W, H, u, ex } = G, y0 = G.crowd - 14 * u, h = H - y0 + 30 * u; if (h < 4) return; const a = K.art('gm-front', W + ex * 2, h, q => { const d = 27 * u, top = G.crowd + 20 * u - y0; q.fillStyle = '#17182F'; q.fillRect(0, top + d * 0.4, W + ex * 2, h); q.beginPath(); for (let x = 0, i = 0; x < W + ex * 2 + d; x += d, i++) { const r = d * (0.6 + 0.12 * hash(i + 70)), yy = top + r - (hash(i + 31) - 0.4) * 5 * u; q.moveTo(x + r, yy); q.arc(x, yy, r, 0, TAU); } q.fill(); let n = 400, r = 0; for (let y = G.crowd + 36 * u; y < H + 40 * u; y += 34 * u, r++) { const s = min(0.62, 0.52 + r * 0.05), gap = 92 * s * u; for (let x = -20 * u + (r & 1) * gap * 0.5; x < W + ex * 2 + 40 * u; x += gap, n++) someone(q, x + (hash(n) - 0.5) * 9 * u, y - y0 + (hash(n + 7) - 0.5) * 8 * u, s * u, floor(hash(n * 1.7) * NL), hash(n + 3) > 0.5 ? 1 : -1, 0.34 + 0.2 * hash(n + 4), 'dark'); } });
    c.drawImage(a, -ex, y0, W + ex * 2, h);
  }
  function someone(c, x, y, k, i, f, tilt, tone) {
    const h = piece('h', i, tone), b = piece('b', i, tone); c.save(); c.translate(x, y + 261 * k); c.scale(k * f, k); c.drawImage(b, BB[0], BB[1], BB[2], BB[3]); c.translate(2, -232); c.rotate(-tilt); c.translate(-2, 232); c.drawImage(h, HB[0], HB[1], HB[2], HB[3]); c.restore();
  }

  const cells = c => { const L = []; for (let j = 0; j < c.rows; j++) for (let i = 0; i < COLS; i++) if (!c.open(i, j)) L.push([i, j]); return L; };
  const squares = (q, L, z, d = 0) => { q.beginPath(); for (const [i, j] of L) { const a = (x, y) => L.some(p => p[0] === i + x && p[1] === j + y), l = a(-1, 0) ? 0 : d, r = a(1, 0) ? 0 : d, t = a(0, -1) ? 0 : d, b = a(0, 1) ? 0 : d; q.rect(i * z + l, j * z + t, z - l - r + (r ? 0 : 0.4), z - t - b + (b ? 0 : 0.4)); } };
  function folds(q, L, z, col, e = 0) {
    const has = (x, y) => L.some(p => p[0] === x && p[1] === y); q.strokeStyle = col; q.lineWidth = max(1.2, z * 0.035); q.lineCap = 'butt'; q.beginPath(); for (const [i, j] of L) { if (has(i + 1, j)) { q.moveTo((i + 1) * z, j * z + e); q.lineTo((i + 1) * z, (j + 1) * z - e); } if (has(i, j + 1)) { q.moveTo(i * z + e, (j + 1) * z); q.lineTo((i + 1) * z - e, (j + 1) * z); } } q.stroke();
  }
  const size = (q, T, W, most) => { let z = most; for (let i = 0; i < 6; i++) { const m = max(...T.map(t => K.width(q, t, z))); if (m <= W) break; z = floor(z * W / m * 9.95) / 10; } return z; };
  const shout = {
    rays(q, W, H, cx, cy, col) { q.fillStyle = col; for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + 0.05; poly(q, [[cx, cy], [cx + cos(a) * W * 1.5, cy + sin(a) * W * 1.5], [cx + cos(a + 0.13) * W * 1.5, cy + sin(a + 0.13) * W * 1.5]]); q.fill(); } },
    blast(q, W, H, z, c, col) { shout.rays(q, W, H, c.x > 2 ? 0 : W, H, col); }, last(q, W, H, z, c, col) { shout.rays(q, W, H, W * 0.58, H * 0.5, TONE.lemon[0]); },
    fake(q, W, H, z, c, col) { q.fillStyle = col; for (let i = 0; i < 9; i++) { const x = (i + 0.4) * W / 8, p = []; for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, r = z * (k & 1 ? 0.2 : 0.46); p.push([x + cos(a) * r, H / 2 + sin(a) * r]); } poly(q, p); q.fill(); } },
    made(q, W, H, z, c, col) { q.fillStyle = col; [0.3, 0.52, 0.4, 0.78, 0.64, 1].forEach((h, i) => q.fillRect(i * z + z * 0.15, H - H * h, z * 0.7, H * h)); },
    voice(q, W, H, z, c, col) { q.fillStyle = col; for (let i = 0; i < 26; i++) { const h = z * (0.3 + 2 * abs(sin(i * 0.9)) * hash(i * 3)); box(q, (i + 0.3) * W / 26, H * 0.55 - h / 2, W / 48, h, 3); q.fill(); } },
    buy(q, W, H, z, c, col) { q.fillStyle = col; for (let i = 0; i < 12; i++) { const x = (i % 6 + 0.5) * z, y = (floor(i / 6) + 0.5) * z; q.beginPath(); q.arc(x, y - z * 0.12, z * 0.17, 0, TAU); q.fill(); q.beginPath(); q.arc(x, y + z * 0.36, z * 0.28, PI, TAU); q.fill(); } },
    posts(q, W, H, z, c, col) { q.fillStyle = col; q.fillRect(0, z, W, z); }, unread(q, W, H, z, c, col) { q.fillStyle = col; for (let i = 0; i < 6; i++) { box(q, z * 0.2, z * (0.22 + i * 0.5), W * (0.5 + 0.46 * hash(i + 2)), z * 0.2, 4); q.fill(); } },
    bots(q, W, H, z, c, col) { q.fillStyle = col; for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { box(q, (k * 3 + 0.3 + (i & 1) * 0.35) * z, (i + 0.16) * z, z * 2.2, z * 0.62, z * 0.24); q.fill(); } },
  };
  function badly(q, c) {
    const z = G.q, W = G.ww, H = c.rows * z, m = M[c.id], [col, col2] = TONE[m.tone], L = cells(c); q.save(); squares(q, L, z); q.clip(); q.fillStyle = col; q.fillRect(0, 0, W, H); if (shout[c.id]) shout[c.id](q, W, H, z, c, col2); q.restore();
    folds(q, L, z, 'rgba(30,14,40,.2)'); const pad = z * 0.16;
    const runs = Array.from({ length: c.rows }, (_, j) => { let best = [0, 0]; for (let a = 0; a < COLS; a++) { let b = a; while (b < COLS && !c.open(b, j)) b++; if (b - a > best[1] - best[0]) best = [a, b]; } return best; }), put = (t, x, y, s, o) => K.type(q, t, x, y, s, Object.assign({ col: INK }, o));
    if (c.id === 'dear') { put('Dear', pad, z * 0.78, size(q, ['Dear'], z * 2 - pad * 1.6, z * 0.8)); put(',', z * 5 + z * 0.1, z * 0.78, z * 0.9); return; }
    if (m.rows) { m.bad.forEach((t, j) => { const [a, b] = runs[j], s = size(q, [t], (b - a) * z - pad * 2, z * 0.8); put(t, a * z + pad, (j + 0.5) * z + s * 0.34, s); }); return; }
    const a = max(...runs.map(r => r[0])), b = min(...runs.map(r => r[1])), room = (b - a) * z - pad * 2;
    const n = m.bad.length, s = size(q, m.bad, room, min((H - pad * 1.1) / n / 0.94, z * 1.05)), lh = s * 0.94, y0 = H / 2 - (n - 1) * lh / 2 + s * 0.33; m.bad.forEach((t, i) => put(t, a * z + pad, y0 + i * lh, s));
  }
  const stripes = (q, x, y, W, e, st, up) => { q.save(); q.beginPath(); q.rect(x, y, W, e); q.clip(); for (let i = -1, n = 0; i * st < W + st; i++, n++) { q.fillStyle = n & 1 ? SEA : NAVY; const a = x + i * st; poly(q, up ? [[a, y], [a + st * 0.6, y], [a + st * 0.6 + e, y + e], [a + e, y + e]] : [[a + e, y], [a + e + st * 0.6, y], [a + st * 0.6, y + e], [a, y + e]]); q.fill(); } q.restore(); };
  function goodly(q, c) {
    const z = G.q, W = G.ww, H = c.rows * z, T = M[c.id].good, e = max(2.5, z * 0.11); q.fillStyle = CREAM; q.fillRect(0, 0, W, H + 0.4); stripes(q, 0, 0, W, e, z * 0.42); stripes(q, 0, H - e, W, e, z * 0.42); const n = T.length, s = size(q, T, W - z * 0.44, min((H - e * 2 - z * 0.1) / n / 0.94, z * 2)), lh = s * 0.94, y0 = H / 2 - (n - 1) * lh / 2 + s * 0.33; T.forEach((t, i) => K.type(q, t, W / 2, y0 + i * lh, s, { align: 'center', col: INK }));
  }
  const badPic = c => K.art('gm-a' + c.name, G.ww, c.rows * G.q, q => badly(q, c)), goodPic = c => K.art('gm-g' + c.id, G.ww, c.rows * G.q, q => goodly(q, c));
  function hole(c, ad, x, y, lit, call, t) {
    const z = G.q, L = ad.gap.map(([i, j]) => [i + ad.x, j]); c.save(); c.translate(x, y); squares(c, L, z); c.fillStyle = lit > 0.5 ? LAMP : PIT; c.fill();
    const D = max(...ad.deep), cs = ad.deep.map((d, i) => d === D ? i : -1).filter(i => i >= 0), px = (cs.reduce((a, b) => a + b, 0) / cs.length + 0.5) * z, k = z / 150, feet = max(3 + 349 * k, D * z) - (ad.id === 'dear' && lit <= 0.5 ? z * 0.3 : 0), n = ad.n || 0, b = (t + n * 1.7) % 4.3, hop = lit > 0.5 ? abs(sin(t * 9)) * z * 0.07 : 0, f = n & 1 ? 1 : -1;
    if (!ad.out) { c.save(); squares(c, L, z); c.clip(); const pic = whole(ad.who, lit > 0.5 ? 'hot' : 'dim', 'stand'); c.translate(px, feet - hop); c.scale(k * f, k); c.drawImage(pic, FB[0], FB[1], FB[2], FB[3]); if (lit <= 0.5 && b < 4.05) {  c.fillStyle = '#FFF6DC'; c.beginPath(); c.ellipse(24.4, -265, 8.6, 9.6, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(26.5, -268, 4.6, 0, TAU); c.fill(); } c.restore(); }
    if (ad.id === 'dear') { const a = 1 - lit; if (a > 0.02) { c.globalAlpha = a; const s = size(pen, ['{first_name}'], z * 2.7, z * 0.62); K.type(c, '{first_name}', (ad.x + 1.5) * z, z * 0.78, s, { align: 'center', col: '#C9CFF6' }); c.globalAlpha = 1; } }
    const e = (a, b0) => L.some(p => p[0] === a && p[1] === b0), d = 1.6; c.strokeStyle = lit > 0.5 ? '#FFFFFF' : `rgba(201,207,246,${0.34 + 0.5 * call})`; c.lineWidth = lit > 0.5 ? max(2.4, z * 0.075) : max(1.5, z * 0.045); c.lineCap = 'round'; c.beginPath(); for (const [i, j] of L) { const X = i * z, Y = j * z, up = e(i, j - 1), dn = e(i, j + 1), le = e(i - 1, j), ri = e(i + 1, j); if (!le) { c.moveTo(X + d, Y + (up ? 0 : d)); c.lineTo(X + d, Y + z - (dn ? 0 : d)); } if (!ri) { c.moveTo(X + z - d, Y + (up ? 0 : d)); c.lineTo(X + z - d, Y + z - (dn ? 0 : d)); } if (!dn) { c.moveTo(X + (le ? 0 : d), Y + z - d); c.lineTo(X + z - (ri ? 0 : d), Y + z - d); } } c.stroke(); c.restore();
  }
  const standsAt = (ad, x, y) => { const z = G.q, D = max(...ad.deep), cs = ad.deep.map((d, i) => d === D ? i : -1).filter(i => i >= 0), k = z / 150; return [x + (cs.reduce((a, b) => a + b, 0) / cs.length + 0.5) * z, y + max(3 + 349 * k, D * z), k]; };
  const paper = g => K.art('gm-p' + g.map(p => p.join('')).join('-'), (Rules.wide(g) + 0.3) * G.q, (Rules.high(g) + 0.3) * G.q, q => {
    const z = G.q, has = (a, b) => Rules.has(g, a, b), e = z * 0.13; q.translate(z * 0.08, z * 0.04); q.save(); q.translate(z * 0.07, z * 0.11); squares(q, g, z, 1); q.fillStyle = 'rgba(3,5,22,.55)'; q.fill(); q.restore(); squares(q, g, z, 1); q.fillStyle = CREAM; q.fill(); q.save(); squares(q, g, z, 1); q.clip();
    for (const [i, j] of g) { const X = i * z, Y = j * z; if (!has(i, j - 1)) stripes(q, X, Y, z + 0.4, e, z * 0.42); if (!has(i, j + 1)) stripes(q, X, Y + z - e, z + 0.4, e, z * 0.42); for (const s of [-1, 1]) if (!has(i + s, j)) { q.save(); q.translate(X + (s < 0 ? 0 : z), Y); q.rotate(PI / 2); if (s > 0) q.translate(0, 0); else q.scale(1, -1); stripes(q, 0, 0, z + 0.4, e, z * 0.42); q.restore(); } } q.restore();
    folds(q, g, z, 'rgba(38,49,94,.26)', e);
  });
  function drawPiece(c, g, x, y, turn = 0) {
    const z = G.q, W = Rules.wide(g) * z, H = Rules.high(g) * z, a = paper(g); c.save(); c.translate(x + W / 2, y - H / 2); if (turn) c.rotate(-turn * PI / 2); c.drawImage(a, -W / 2 - z * 0.08, -H / 2 - z * 0.04, a.w, a.h); c.restore();
  }
  const wellPic = () => K.art('gm-well', G.ww + G.f * 2 + 16, G.wh + G.f * 2 + 16, q => {
    const { f, ww, wh, up, rows } = G, z = G.q; q.translate(4, 4); q.fillStyle = 'rgba(3,5,22,.5)'; q.fillRect(6, 8, ww + f * 2, wh + f * 2); q.fillStyle = WELL; q.fillRect(0, 0, ww + f * 2, wh + f * 2); q.translate(f, f); q.fillStyle = '#0B0F2C'; for (let i = 0; i < COLS; i++) for (let j = 0; j < rows; j++) q.fillRect(i * z + 1, j * z + 1, z - 2, z - 2);
  });
  const bricks = () => { const W = G.ww + G.f * 2, H = G.wh + G.f * 2, nx = Math.round(W / G.f), ny = Math.round(H / G.f); return { W, H, nx, ny, bx: W / nx, by: H / ny }; };
  const framePic = open => K.art('gm-frame' + (open ? 0 : 1), G.ww + G.f * 2, G.wh + G.f * 2, q => {
    const { f } = G, { W, H, nx, ny, bx, by } = bricks(), T = ['#8B90B8', '#9EA3CB', '#7D82AB', '#9297BF'];
    const brick = (i, j) => { const x = i * bx, y = j * by, a = 0.6; q.fillStyle = T[floor(hash(i * 7.3 + j * 3.1) * 4)]; q.fillRect(x + a, y + a, bx - a * 2, by - a * 2); };
    q.fillStyle = '#23284F'; if (!open) q.fillRect(0, 0, W, f); q.fillRect(0, H - f, W, f); q.fillRect(0, 0, f, H); q.fillRect(W - f, 0, f, H); for (let i = 0; i < nx; i++) { if (!open || !i || i === nx - 1) brick(i, 0); brick(i, ny - 1); } for (let j = 1; j < ny - 1; j++) { brick(0, j); brick(nx - 1, j); }
  });
  const dayPic = () => K.art('gm-day', G.ww, G.wh + G.f, q => { const { ww, wh, f, rows } = G, z = G.q; q.fillStyle = '#F8DC8C'; q.fillRect(0, 0, ww, wh + f); q.fillStyle = LAMP; q.fillRect(0, 0, ww, f - 1); for (let i = 0; i < COLS; i++) for (let j = 0; j < rows; j++) q.fillRect(i * z + 1, f + j * z + 1, z - 2, z - 2); });

  function missile(c, x, y, h, a = 0) {
    const k = h / 42; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const f = (col, d) => { c.fillStyle = col; c.beginPath(); d(); c.fill(); };
    f(MINT, () => { c.moveTo(-6, 3); c.quadraticCurveTo(-14, 9, -14, 21); c.lineTo(-5, 15); c.closePath(); }); f(SEA2, () => { c.moveTo(6, 3); c.quadraticCurveTo(14, 9, 14, 21); c.lineTo(5, 15); c.closePath(); });
    f(NAVY, () => c.rect(-4.4, 13, 8.8, 6)); f('#F6EAD0', () => { c.moveTo(-7, -8); c.lineTo(7, -8); c.lineTo(6.2, 14); c.quadraticCurveTo(0, 17, -6.2, 14); c.closePath(); }); f(CREAM2, () => { c.moveTo(2.2, -8); c.lineTo(7, -8); c.lineTo(6.2, 14); c.quadraticCurveTo(4, 15.4, 2, 15.6); c.closePath(); });
    f(RED, () => { c.moveTo(-7, -8); c.bezierCurveTo(-7, -15, -3.4, -19.6, 0, -21); c.bezierCurveTo(3.4, -19.6, 7, -15, 7, -8); c.closePath(); }); f(RED2, () => { c.moveTo(2.2, -8); c.bezierCurveTo(2.4, -14, 1.6, -18.6, 0, -21); c.bezierCurveTo(3.4, -19.6, 7, -15, 7, -8); c.closePath(); }); f(NAVY, () => c.rect(-7, -8.4, 14, 2.6)); f(SEA2, () => c.rect(-1.3, 5, 2.6, 13)); c.restore();
  }

  const g = { mode: 'demo', m: null, it: 0, rev: 0, at: 0, serial: 0, hits: 0, won: null, day: 0, roof: 0, sl: { v: 0, t: 0, d: 1 }, late: null, mouse: null, parked: null, press: -9, hold: false, sent: -9, go: false, dn: 0 }, N = {}, TOUCH = !(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches);
  const DEMO = { air: () => G.up, fall: () => 6, hold: 9, go: 0.5, rest: 9, set: 1.35, quiet: 0.45 }, SHOW = 6.8;
  const ROUND = { air: () => G.up, fall: n => n > 0 ? 3.6 : 5, hold: 0.35, go: 0.14, rest: 0.8, set: 1, quiet: 0.42, idle: 9 };
  const make = c => { const n = ++g.serial; return Object.assign(c, { n, who: FACES[floor(hash(n * 2.9 + 1) * FACES.length)], out: false }); };
  function fresh() {
    Object.assign(g, { mode: 'demo', at: 0, leaps: [], bits: [], flip: null, old: null, won: null, lit: 0, no: -9, thud: 0, thudV: 0, day: 0, roof: 0, sl: { v: 0, t: 0, d: 1 }, late: null, done: 0, want: false, endT: -9, au: {}, tapT: -9 }); g.m = Rules.play([], DEMO, said); add(Rules.WALL); g.late = null; g.sl.v = 0; for (const p of G.P) { p.hot = 0; p.out = null; p.taken = false; }
    g.m.enter(); g.m.p.y = -G.up * 0.52; g.au.wait = 0.7; if (S.still) pose();
  }
  const air = () => max(-min(2.4, G.up - 1.4), Rules.high(g.m.p.g) - G.up), hang = () => { g.m.enter(true); g.m.p.y = air(); g.m.p.spin = 0; g.lit = 1; };
  function pose() {
    hang(); g.it = 20; [0.12, 0.86].forEach((k, i) => { let b = null, d = 1e9; for (const p of G.P) { const e = abs(p.x - G.W * k); if (p.r && !p.hot && e < d) { d = e; b = p; } } if (b) { b.hot = 1; b.i = FACES[(i * 5 + 1) % FACES.length]; b.f = i ? -1 : 1; b.t0 = g.it - 3 - i; } });
  }
  function said(what, p) {
    const m = g.m, c = m.list[0];
    if (what === 'in') { g.lit = 0; if (g.mode === 'round') { if (g.want) m.put(); else follow(); } g.want = false; }
    else if (what === 'pull') { c.out = true; leap(c); }
    else if (what === 'fit') { g.flip = { c, t: 0, x: c.x + c.w / 2, y: Rules.high(c.gap) / 2 }; g.thudV += 60; }
    else if (what === 'gone') { g.old = { c: p, t: 0 }; crumbs(p); }
    else if (what === 'bounce') { g.no = g.it; g.thudV += 26; if (drag) Object.assign(drag, { row: undefined, held: false, moved: true });  }
    else if (what === 'idle') close();
    else if (what === 'over') finish();
  }

  const top = () => G.face + (g.old ? g.old.c.rows * G.q * (1 - smooth(g.old.t / 0.3)) : 0), wallEnd = () => top() + g.m.list.reduce((s, c) => s + c.rows * G.q, 0);
  const stand = () => g.won !== null ? (G.key ? G.key.top + G.key.deep : G.floor) - G.rh : wallEnd() + G.hh * 0.885;
  const foot = () => { const s = g.sl, k = clamp(s.t / s.d, 0, 1); return stand() + s.v * (1 - (s.back ? K.back(k, 1.5) : smooth(k))); }, slip = (a, d, back, t = 0) => { g.sl = { v: S.still ? 0 : a - stand(), t, d, back }; };
  function add(k) {
    const L = g.m.list, a = foot(), Y = wallEnd(), news = Array.from({ length: k }, () => make(Rules.ad(Rules.RING[g.at++ % Rules.RING.length]))); g.won = null; L.push(...news); slip(a, 0.45); g.late = S.still ? null : { news, t: 0, d: max(0, G.floor + G.q * 0.2 - Y) };
  }

  function goalFor(x0) {
    const u = G.u, L = G.P.filter(p => p.r && !p.hot && !p.taken && !p.out && p.x > 22 * u && p.x < G.W - 22 * u && !(G.keep && p.x > G.keep[0] && p.x < G.keep[1]) && !(G.key && abs(p.x - G.mid) < G.key.w / 2 + 16 * u) ), busy = G.P.filter(p => p.hot || p.taken); let best = null, d = 1e9;
    for (const p of L) { const near = busy.reduce((m, q) => min(m, abs(q.x - p.x) + (q.r === p.r ? 0 : 15 * u)), 1e3), words = p.r === 1 && p.x > G.x - 14 * u && p.x < G.x + G.ww + 14 * u ? 60 * u : 0 , e = abs(p.x - x0) * (v.wide ? 0.3 : 0.12) - min(near, 74 * u) * 3.4 + words + 8 * u * hash(p.n + g.serial); if (e < d) { d = e; best = p; } } return best;
  }
  function leap(c) { const [x, y, k] = standsAt(c, G.x, top()), p = goalFor(x); if (p) p.taken = true; g.leaps.push({ c, i: c.who, x0: x, y0: y, k0: k, p, t: 0, d: 0.74, f: p && p.x < x ? -1 : 1, gone: !!c.show }); }
  function land(l) {
    let p = l.p; if (!p || p.hot) p = goalFor(l.x0); if (p) { p.taken = false; p.i = l.i; p.f = l.f; if (l.gone) p.out = { t: g.it }; else { p.hot = 1; p.t0 = g.it; } } if (g.mode === 'round' && !l.gone) { g.done++; tell(); }
  }
  const leave = p => { p.hot = 0; if (!S.still) p.out = { t: g.it }; }, alone = mine => { for (const p of G.P) { if (p.hot) leave(p); p.taken = false; } for (const l of g.leaps) if (l.c !== mine) l.gone = true; else if (l.p) l.p.taken = true; };
  const cheer = () => G.P.forEach(p => { p.jump = g.it + (0.1 + 0.9 * p.x / G.W) * 0.6; });
  function crumbs(c) { const [a, b] = TONE[M[c.id].tone], u = G.u; for (let i = 0; i < 9; i++) { const s = i & 1 ? 1 : -1; g.bits.push({ x: s < 0 ? G.x : G.x + G.ww, y: G.face + hash(i + c.n) * c.rows * G.q, vx: s * (60 + 190 * hash(i * 3 + c.n)) * u, vy: -(60 + 170 * hash(i * 5 + c.n)) * u, r: hash(i) * TAU, vr: (hash(i + 2) - 0.5) * 14, f: hash(i + 9) * TAU, vf: 6 + 9 * hash(i + 4), w: (5 + 6 * hash(i + 12)) * u, h: (4 + 4 * hash(i + 13)) * u, col: [a, b, CREAM][i % 3], t: 0, d: 0.9 + 0.7 * hash(i + 14) }); } }
  function party() { cheer(); const u = G.u, C = [TONE.pink[0], TONE.lemon[0], TONE.lime[0], TONE.aqua[0], TONE.lilac[0], CREAM], z = v.wide ? 1.5 : 1; for (let i = 0; i < 56; i++) { const s = i & 1 ? 1 : -1, k = hash(i * 2.2); g.bits.push({ x: G.mid + s * k * G.ww * 0.5, y: G.y - G.f, vx: s * (30 + 330 * hash(i * 3)) * u * z, vy: -(160 + 400 * hash(i * 5)) * u, r: hash(i) * TAU, vr: (hash(i + 2) - 0.5) * 14, f: hash(i + 9) * TAU, vf: 6 + 9 * hash(i + 4), w: (6 + 7 * hash(i + 12)) * u, h: (5 + 5 * hash(i + 13)) * u, col: C[i % 6], t: -0.3 - 0.25 * k, d: 1.8 + 1.2 * hash(i + 14) }); } }

  function step(dt, run) {
    const m = g.m, k = m.ph === 'pull' || m.ph === 'set' || m.free() && m.fits() || (m.p && m.p.go > 0) ? 1 : 0; g.lit += (k - g.lit) * min(1, dt * 16); g.thudV += (-420 * g.thud - 26 * g.thudV) * dt; g.thud += g.thudV * dt;
    if (run) { if (g.mode === 'demo') auto(dt); if (drag && drag.row !== undefined && drag.p === m.p && m.ph === 'fall' && m.free()) m.p.y = clamp(drag.row, m.p.y0, m.floor());  m.step(dt); } const won = g.won !== null, a = won ? g.it - g.won : 0; g.day = clamp(g.day + (won ? dt / 0.5 : -dt / 0.3), 0, 1); g.roof = clamp(g.roof + (won ? a > 0.16 ? dt / 0.7 : 0 : -dt / 0.35), 0, 1); g.sl.t += dt; if (g.late && (g.late.t += dt) > 0.5) g.late = null;
    if (g.flip) g.flip.t += dt; if (g.old && (g.old.t += dt) > 0.3) g.old = null; for (const l of g.leaps) l.t += dt; for (const l of g.leaps.filter(l => l.t >= l.d)) land(l); g.leaps = g.leaps.filter(l => l.t < l.d);
    const kx = exp(-2 * dt), ky = exp(-1.7 * dt); for (const b of g.bits) { b.t += dt; if (b.t < 0) continue; b.vy = (b.vy + 420 * G.u * dt) * ky; b.vx *= kx; b.x += (b.vx + sin(b.f * 0.7) * 16 * G.u) * dt; b.y += b.vy * dt; b.r += b.vr * dt * 0.8; b.f += b.vf * dt; } g.bits = g.bits.filter(b => b.t < b.d && b.y < G.crowd + 40 * G.u);
    g.dn += ((g.hold || g.it - g.sent < 1 ? 1 : 0) - g.dn) * min(1, dt * 40); for (const p of G.P) if (p.out && g.it - p.out.t > 0.6) { p.out = null; p.back = g.it; } if (N.keys) for (const k in N.keys) if (g.it - (N.keys[k].t || -9) > 0.2 && N.keys[k].on) { N.keys[k].on = false; N.keys[k].e.classList.remove('dn'); }
  }
  const press = k => { const q = N.keys && N.keys[k]; if (!q || !q.e) return; q.t = g.it; if (!q.on) { q.on = true; q.e.classList.add('dn'); } };
  function auto(dt) {
    const m = g.m, a = g.au, p = m.p, c = m.list[0]; if (g.won !== null) { if (g.it - g.won > SHOW && !g.go) { alone(); add(Rules.WALL); m.more(0.5); } return; } if (a.p !== p) { a.p = p; a.t = -(a.wait || 0); a.wait = 0; a.next = 0.75; a.tap = false; } a.t += dt; if (!m.free()) return;
    if (TOUCH) { if (a.t > 1.15 && !a.tap) { a.tap = true; m.put('auto'); } return; } if (a.t < a.next) return; if (p.x !== c.x) { const d = sign(c.x - p.x); m.to(p.x + d, 'auto'); press(d < 0 ? 'left' : 'right'); a.next = a.t + (p.x === c.x ? 0.5 : 0.28); } else { press('drop'); m.drop('auto'); }
  }

  const seen = e => { try { return e.matches(':focus-visible'); } catch (x) { return false; } };
  let pointed = false; addEventListener('pointerdown', () => { pointed = true; }, true); addEventListener('keydown', e => { if (e.key === 'Tab') pointed = false; }, true);
  const stale = f => !!G.key && f !== N.fire && f !== N.pad && f.id !== 'go' && (pointed || !el.contains(f) && !f.closest('#dock'));
  function take() { const f = document.activeElement; if (!f || !f.closest || !f.closest('#dock,#cv,.gm-again')) return; const b = stands() ? !pointed && N.pad : N.fire; if (b && seen(f)) { if (el.classList.contains('on')) b.focus({ preventScroll: true });  } else f.blur(); }
  function give() { const b = document.getElementById('go'); if (b && document.activeElement && [N.fire, N.pad].includes(document.activeElement)) b.focus({ preventScroll: true }); }
  function pressed(e) {
    const f = N.fire, r = f.getBoundingClientRect(), far = hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) > 2; if (e.detail && far && !seen(f)) { f.blur(); S.cv.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: e.clientX, clientY: e.clientY })); return; } if (soon()) return; if (g.mode === 'end') launch(); else if (S.still) calm(); else if (g.mode === 'round' || !start('mine')) { if (e.detail) best(); else hit(); } S.journey.redraw();
  }
  const clock = () => S.still ? performance.now() / 1000 : g.it, stands = () => g.mode === 'end' || !!G.key && g.mode === 'demo' && g.won !== null && g.it - g.won > 1;
  const soon = () => { if (g.mode !== 'end') return false; const t = clock(), a = t - g.endT, again = t - g.press < 0.6; g.press = t; return a < 1 || a < 2.5 && again; };

  function tell() { if (!N.good) return; const n = g.done; if (+N.good.textContent !== n) { N.good.textContent = n; if (!S.still && n) { N.good.classList.remove('gm-bump'); void N.good.offsetWidth; N.good.classList.add('gm-bump'); } } if (N.say) N.say.textContent = n ? `${n} of ${Rules.WALL} customers` : ''; if (n) S.journey.found('game', n); }
  const show = () => { if (S.journey && S.journey.firm) S.journey.firm(w.on && g.mode === 'round'); page.toggle('gm-ready', w.on && g.mode === 'end'); if (el) { el.classList.toggle('gm-play', g.mode === 'round'); el.classList.toggle('gm-done', g.mode === 'end'); } };
  function start(how) {
    if (g.mode === 'round') return false; const m = g.m, p = m.p, c = m.list[0], going = !!p && (m.ph === 'pull' || m.ph === 'set' || p.go > 0), mine = going && how === 'mine' && (m.ph !== 'set' || g.leaps.some(l => l.c === c)), empty = m.ph === 'over'; alone(mine ? c : null); m.o = ROUND; m.n = going && !mine ? -1 : 0; m.idle = 0;
    if (going) { if (!mine) c.show = true; if (p.go) p.go = min(p.go, 0.1); } else if (p) { Object.assign(p, { tries: 0, rest: 0, hold: 0, dive: false }); if (!how && m.fits()) p.x += p.x > 0 ? -1 : 1; }
    const miss = Rules.WALL + (going && !mine ? 1 : 0) - m.list.length; if (miss > 0) add(miss); if (empty) m.more(0.4); Object.assign(g, { mode: 'round', done: 0, want: false, no: -9, back: false, go: false }); tell(); if (N.end) N.end.textContent = ''; show(); S.journey.label('game', 'Skip'); take(); if (!going && p) follow(); return mine;
  }
  function finish() {
    const a = foot(); g.won = g.it; g.left = false; slip(a, 0.7, true, -0.14); if (!S.still) party(); if (g.mode !== 'round') return; Object.assign(g, { mode: 'end', endT: clock(), press: -9, want: false });
    if (N.end) { const n = g.done, b = document.createElement('b'), rest = document.createElement('span'); b.textContent = n; rest.textContent = ` ${n === 1 ? 'customer' : 'customers'} found.`; N.end.textContent = ''; N.end.append(b, rest); } show(); S.journey.label('game', 'Launch'); give();
  }
  function launch() {
    if (!G.key || S.still || g.won === null || page.contains('away') ) return S.journey.to('end', false); if (g.go) return; g.go = true; g.sent = g.it; g.thudV += 46;
  }
  function close() { if (g.mode !== 'round') return; if (g.turn) { clearTimeout(g.turn); nextUp(); if (g.mode !== 'round') return; } Object.assign(g, { mode: 'demo', au: {}, want: false }); g.m.o = DEMO; show(); S.journey.label('game', 'Play'); give(); }

  const onGap = (c, x, y, y0) => { const z = G.q; y -= nod; if (!c || y < y0 - z * 0.8 || y > y0 + (max(...c.deep) + 0.9) * z) return false; return c.deep.some((d, i) => d && x > G.x + (i - 0.6) * z && x < G.x + (i + 1.6) * z); };
  const onPiece = (x, y, any) => { const p = g.m.p, z = G.q; y -= nod; if (!p || !(any ? g.m.ph !== 'set' : g.m.free())) return false; const X = G.x + p.x * z, Y = G.face + p.y * z; return x > X - z * 0.3 && x < X + (Rules.wide(p.g) + 0.3) * z && y > Y - (Rules.high(p.g) + 0.3) * z && y < Y + z * 0.3; };
  const onWell = (x, y) => x > G.x - G.f && x < G.x + G.ww + G.f && y - nod > G.y - G.f * 2 && y - nod < G.floor + G.f * 2;
  const capAt = (x, y) => { const o = S.cv.getBoundingClientRect(); for (const k in N.keys) { if ((k === 'launch') !== stands()) continue; const r = N.keys[k].e.getBoundingClientRect(); if (r.width && x > r.left - o.left - 4 && x < r.right - o.left + 4 && y > r.top - o.top - 4 && y < r.bottom - o.top + 9) return k; } return null; }, CAP = { left: 'ArrowLeft', right: 'ArrowRight', drop: ' ' };
  function tap(x, y) {
    g.back = false; const cap = capAt(x, y); if (cap && cap !== 'launch') return void keyed(CAP[cap], false);  if (soon()) return; if (cap) return launch(); if (g.won !== null && onWell(x, y) && (g.mode === 'end' || g.it - g.won > 0.8)) return launch();  if (g.mode === 'end') return; if (S.still) return calm();
    if (g.mode !== 'round' && start(onGap(g.m.list[0], x, y, top()) ? 'mine' : 'keep')) { g.tapT = g.it; return; } const m = g.m, c = m.list[0], z = G.q, y0 = top(), quick = g.it - g.tapT < 0.28; g.tapT = g.it; m.idle = 0; if (!c) return;
    if (!m.free()) { if (m.ph === 'next') g.want = onGap(c, x, y, G.face); else if (!quick && m.p && !m.p.go && (onGap(m.list[1], x, y, y0 + c.rows * z) || onGap(m.list[1], x, y, G.face))) g.want = true; return; }
    if (onGap(c, x, y, y0)) return void m.put(); if (x < G.x - G.f * 1.5 || x > G.x + G.ww + G.f * 1.5) { const a = m.p.x; m.to(a + (x < G.mid ? -1 : 1)); if (m.p.x === a) g.no = g.it; return; }
    if (!onPiece(x, y)) m.to(Math.round((x - G.x) / z - c.w / 2)); if (m.fits()) m.put(); else m.drop();
  }
  function follow() {
    const q = g.mouse, m = g.m; if (!q || S.still || !m.free() || !onWell(q.x, q.y)) return; const c = m.list[0], i = (q.x - G.x) / G.q, to = clamp(i > c.x - 0.2 && i < c.x + c.w + 0.2 ? c.x : Math.round(i - c.w / 2), 0, COLS - c.w); if (to !== m.p.x) m.to(to);
  }
  const hit = () => { g.hits++;  g.m.drop(); }, best = () => { if (g.m.free()) g.m.put(); };
  function calm() {
    if (g.mode === 'end') return; if (g.mode !== 'round') start2(); else if (g.turn) { clearTimeout(g.turn); nextUp(); if (g.mode !== 'round') return; } const m = g.m, c = m.list[0]; if (!c) return; c.out = true; const p = goalFor(standsAt(c, G.x, G.face)[0]); if (p) { p.i = c.who; p.hot = 1; p.t0 = g.it - 3; }
    g.done++; tell(); m.p.y = c.rows; m.ph = 'set'; g.flip = { c, t: 9, x: 0, y: 0 }; g.lit = 0; g.turn = setTimeout(() => { nextUp(); S.journey.redraw(); }, 1100);
  }
  function nextUp() { const m = g.m; g.turn = 0; if (g.mode !== 'round') return; m.list.shift(); g.flip = null; if (m.list[0]) return hang(); m.p = null; m.ph = 'over'; finish(); g.day = g.roof = 1; }
  function start2() { clearTimeout(g.turn); const m = g.m; for (const p of G.P) p.hot = 0; Object.assign(g, { turn: 0, leaps: [], bits: [], flip: null, old: null, day: 0, roof: 0, mode: 'round', done: 0 }); m.o = ROUND; if (m.list.length < Rules.WALL) { m.list.length = 0; add(Rules.WALL); } hang(); tell(); if (N.end) N.end.textContent = ''; show(); S.journey.label('game', 'Skip'); take(); }
  let drag = null; function hands() {
    const at = e => { const r = S.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, turn = (dx, dy) => { if (drag.grab && !drag.way && hypot(dx, dy) > 4) drag.way = -dy > abs(dx) ? -1 : 1; };
    const down = e => { const [x, y] = at(e), p = g.m && g.m.p; if (e.pointerType !== 'mouse') g.mouse = null; drag = null; if (!w.on || S.still || e.isPrimary === false || e.pointerType === 'mouse' || g.won !== null) return; const held = !g.back && onPiece(x, y, true);  drag = { id: e.pointerId, x, y: e.clientY, x0: e.clientX, tap: [x, y], went: false, moved: false, done: false, grab: held, held, way: 0, p: held ? p : null, c: held ? p.x : 0, r: held ? p.y : 0, row: undefined, low: 0 }; };
    const move = e => {
      if (!drag || e.pointerId !== drag.id || !w.on) return; const d = drag, [x] = at(e), dx = e.clientX - d.x0, dy = e.clientY - d.y; turn(dx, dy); if (d.grab ? d.way < 1 : !d.went && (abs(dx) < 11 || abs(dx) < abs(dy))) return; if (!d.went) { d.went = true; g.back = false; if (g.mode !== 'round') d.done = start(d.grab ? 'mine' : 'keep'); }
      const m = g.m; if (!m.free()) return; if (d.p !== m.p) { Object.assign(d, { p: m.p, x, c: m.p.x, row: undefined, held: false }); return; } const to = d.c + Math.round((x - d.x) / (G.q * 0.92)); if (to !== m.p.x) d.moved = true; m.to(to); if (d.held && m.ph === 'fall') { if (d.row === undefined) d.r = m.p.y - dy / G.q;  d.row = d.r + dy / G.q; d.low = max(d.low, dy); }
    };
    const up = e => {
      if (!drag || e.pointerId !== drag.id) return; const d = drag, m = g.m; drag = null; if (!d.went) return; g.dragT = performance.now(); if (d.done || e.type !== 'pointerup' || !w.on || g.won !== null) return;
      if (d.row !== undefined && d.low > G.q * 0.4) { if (!m.free() || d.p !== m.p) return; if (!m.fits() && onGap(m.list[0], ...at(e), top())) m.put(); else m.drop();  } else if (!d.moved) tap(...d.tap);
    };
    for (const e of [S.cv, N.fire]) if (e) { e.addEventListener('pointerdown', down); e.addEventListener('pointermove', move); e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); }
    N.hold = e => { if (!drag || !drag.grab || e.touches.length > 1) return; const q = e.touches[0]; turn(q.clientX - drag.x0, q.clientY - drag.y); if (drag.way > 0 && e.cancelable) e.preventDefault(); };
  }
  function padded(p) {
    p.addEventListener('pointerdown', () => { g.hold = true; S.journey.redraw(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) p.addEventListener(k, () => { g.hold = false; S.journey.redraw(); });
    p.addEventListener('click', e => { if (e.detail) p.blur(); if (soon()) return; if (stands()) { press('launch'); launch(); } });
  }
  const holding = on => { if (N.hold) window[on ? 'addEventListener' : 'removeEventListener']('touchmove', N.hold, { passive: false }); };
  function keyed(k, busy, held) {
    let f = busy ? document.activeElement : null; if (f && k === ' ' && stale(f)) { f.blur(); f = null; } const play = !!f && f.id === 'go', on = g.mode === 'round', side = k === 'ArrowLeft' || k === 'ArrowRight', space = k === ' ' || k === 'Enter', lift = k === 'ArrowUp' || k === 'ArrowDown', way = k === 'ArrowUp' && g.won !== null && !g.left;
    if (k === 'Escape' && on) { close(); return true; } if (!side && !space && !lift) return false; if (held && !side && (g.mode !== 'demo' || way || stands())) return true;  if ((!space || !f || play || f === N.fire) && soon()) return true;  if (way) { launch(); return true; } if (lift && !on) return false;
    if (space && f && f !== N.fire && !(k === ' ' && f.tagName === 'A')) return false;  if (g.mode === 'end' || space && stands()) { if (space) { press('launch'); launch(); } return space; }
    if (S.still) { if (play && !on && !side) start2(); else calm(); return true; }
    if (g.mouse || !g.parked) g.parked = g.mouse || true; g.mouse = null;
    if (!on) { if (play && space) { start(); return true; } if (start(space ? 'mine' : 'keep')) { press('drop'); return true; } }
    if (side) { press(k === 'ArrowLeft' ? 'left' : 'right'); g.m.idle = 0; if (g.m.free()) { const a = g.m.p.x; g.m.to(a + (k === 'ArrowLeft' ? -1 : 1)); } return true; }
    if (k === 'ArrowUp') { g.m.turn(); g.no = g.it; return true; } press('drop'); hit(); return true;
  }

  function paint(c, o) {
    const up = o.up > 0.002 ? o.up : 0, t = g.it, lean = o.nod || 0, dy = up * up * G.VH * 0.62 + up * G.VH * 0.36 + lean; PM = pump(up); const R = ride(up, dy, lean); c.fillStyle = SKY; c.fillRect(o.x0 - 2, o.y0 - 2, o.x1 - o.x0 + 4, o.y1 - o.y0 + 4); sky(c, up, t, o); c.save(); c.translate(0, dy); people(c, o, t, 0); c.save(); c.translate(0, S.still ? 0 : g.thud); well(c, t, up, R, dy); c.restore();
    for (const b of g.bits) scrap(c, b); people(c, o, t, 1); people(c, o, t, 2); for (const l of g.leaps) flight(c, l, t); says(c, t, up); hand(c, t, up); c.restore(); MK().ship = { x: R.x, y: R.y + dy, h: R.h }; MK().rider = rider;
  }
  function sky(c, up, t, o) {
    const { W, u, crowd } = G, wide = v.wide, mx = lerp(wide ? min(W * 0.86, G.x + G.ww + G.f + 70 * u) : W * 0.9, wide ? W * 0.7 : W / 2, smooth(up)), my = lerp(wide ? G.VH * 0.3 : G.y + G.wh * 0.3, G.VH * 0.47, up), R = (wide ? 180 : 138) * u;
    const a = K.art('gm-moon', R * 2 + 4, R * 2 + 4, q => { q.fillStyle = MOON; q.beginPath(); q.arc(R + 2, R + 2, R, 0, TAU); q.fill(); q.save(); q.clip(); q.fillStyle = MOON2; const d = 11 * u; for (let j = 0, y = 0; y < R * 2 + d; y += d * 0.87, j++) for (let x = (j & 1) * d / 2; x < R * 2 + d; x += d) { const k = clamp((R * 0.75 - x * 0.62 - (y - R) * 0.36 + R * 0.35) / (R * 1.35), 0, 1); if (k > 0.05) { q.beginPath(); q.arc(x, y, d * 0.6 * k, 0, TAU); q.fill(); } } q.restore(); }); c.drawImage(a, mx - R - 2, my - R - 2, R * 2 + 4, R * 2 + 4);
    const st = K.art('gm-stars', W + 200, G.VH, q => { for (let i = 0; i < 46; i++) { const r = (0.8 + 1.5 * hash(i * 3)) * min(1.3, u); q.fillStyle = i % 3 ? '#4B58A8' : '#8C98E0'; const y = hash(i * 5.1 + 2) * G.VH * 0.72, x = hash(i * 7.7) * (W + 200), b = w.beats[0]; if (wide ? x - 100 < G.x - G.f && y > b.top - 12 && y < b.top + b.h + 20 : y < G.words + 4) continue;  q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); } }); c.drawImage(st, -100, up * 60 * u, W + 200, G.VH);
    const bar = (x, y, l, h) => { c.fillStyle = HAZE; box(c, x, y, l, h, h / 2); c.fill(); }, d = S.still ? 0 : sin(t * 0.14) * 14 * u, y0 = G.VH * 0.5 + up * 200 * u; bar(-120 * u + d, y0, W * 0.5 + 60 * u, 26 * u); bar(-120 * u + d * 1.3, y0 + 22 * u, W * 0.36 + 60 * u, 30 * u); bar(W * 0.62 - d, y0 + 74 * u, W * 0.5 + 120 * u, 28 * u); bar(W * 0.74 - d * 1.2, y0 + 50 * u, W * 0.4 + 110 * u, 28 * u);
    kite(c, wide ? W * 0.3 : W * 0.085, wide ? G.VH * 0.62 : G.y + G.wh * 0.27, (wide ? 24 : 19) * u, 0.12, t, 0, up); kite(c, wide ? W * 0.93 : W * 0.93, wide ? G.VH * 0.55 : G.y + G.wh * 0.52, (wide ? 18 : 15) * u, -0.14, t, 2, up); if (wide) kite(c, W * 0.09, G.VH * 0.7, 20 * u, 0.2, t, 4, up);
  }
  function kite(c, x, y, r, lean, t, n, up) {
    const u = G.u, X = x + (S.still ? 0 : sin(t * 0.7 + n) * 6 * u), Y = y + (S.still ? 0 : sin(t * 0.9 + n * 2) * 5 * u) + up * G.VH * 0.4, a = lean + (S.still ? 0 : 0.12 * sin(t * 0.8 + n)); c.strokeStyle = '#2F3B80'; c.lineWidth = 1.1 * u; c.beginPath(); c.moveTo(X, Y + r * 0.4); c.quadraticCurveTo(X + lean * 50 * u, lerp(Y, G.crowd, 0.6), x + lean * 160 * u, G.crowd + up * 400 * u); c.stroke();
    c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = ['#3A3F8F', '#3A6190', '#5A3F86'][(n / 2) % 3]; poly(c, [[0, -r * 1.1], [r * 0.95, 0], [0, r * 1.15], [-r * 0.95, 0]]); c.fill(); c.fillStyle = 'rgba(8,12,40,.28)'; poly(c, [[0, -r * 1.1], [r * 0.95, 0], [0, r * 1.15]]); c.fill(); poly(c, [[0, r * 1.05], [r * 0.34, r * 1.6], [-r * 0.34, r * 1.6]]); c.fill(); c.restore();
  }
  function well(c, t, up, R, dy) {
    const { x, y, ww, wh, q: z, f } = G, m = g.m, bg = wellPic(), y0 = top(), day = max(g.day, smooth(seg(up, 0, 0.14))), roof = roofAt(up), loose = [], edge = y - f, yb = g.old ? G.face : y0, p = m.p, c0 = m.list[0], going = m.ph === 'pull' || m.ph === 'set';
    c.drawImage(bg, x - f - 4, y - f - 4, bg.w, bg.h); if (roof > 0) shaft(c, high(up, dy)); c.save(); c.beginPath(); c.rect(x, edge, ww, wh + f); if (up || day > 0) c.rect(-1e4, -1e4, 2e4, edge + 1e4); c.clip();
    if (day > 0) { const a = dayPic(), k = smooth(day); c.drawImage(a, 0, 0, a.width, max(1, a.height * k), x, edge, ww, (wh + f) * k); c.save(); c.beginPath(); c.rect(x, edge - high(up, dy), ww, high(up, dy) + (wh + f) * k); c.clip();  arrows(c, t, smooth(seg(day, 0.4, 1)) * (1 - seg(up, 0.3, 0.7))); c.restore(); } if (!MK().taken && !(G.key && g.won !== null)) { rocket(c, R, up, t); rider(c, R.x, R.y, R.h, R.a, stance(t, up)); }
    if (g.old) { const h = y0 - G.face; if (h > 3 * G.u) c.drawImage(goodPic(g.old.c), x, G.face, ww, h); }
    let Y = y0; const late = g.late ? g.late.d * (1 - K.out(g.late.t / 0.5)) : 0; m.list.forEach((ad, i) => { const h = ad.rows * z, Y1 = Y - R.r + (late && g.late.news.includes(ad) ? late : 0), out = R.r > 0 ? clamp((edge - Y1 - h) / (5 * z), 0, 1) : 0; Y += h; if (out > 0) loose.push([ad, i, Y1, out]); else if (Y1 < G.floor + 1) card(c, ad, i, x, Y1, t); });
    if (p && c0 && !(g.flip && g.flip.c === c0)) {
      const H = Rules.high(p.g), X = x + (p.sx === undefined ? p.x : p.sx) * z, wide = Rules.wide(p.g); let by = G.face + p.y * z; if (R.r > 0) by = p.y >= 0 ? by - R.r : min(by, y0 - R.r); const out = R.r > 0 ? clamp((edge - by) / (5 * z), 0, 1) : 0;
      if (!(going && m.ph === 'set') && !R.r) for (const [col, al] of [[BEAM, 1], [LAMP, g.lit]]) { if (al < 0.02) continue; c.globalAlpha = al; c.fillStyle = col; for (let i = 0; i < wide; i++) { const low = max(...p.g.filter(q => q[0] === i).map(q => q[1])) + 1, a = by - (H - low) * z - 2; if (yb > a) c.fillRect(X + i * z + (i ? 0 : 1.5), a, z - (i ? 0 : 1.5) - (i === wide - 1 ? 1.5 : 0) + 0.3, yb - a); } } c.globalAlpha = 1;
      const come = !S.still && p.t < 0.16 && m.ph !== 'pull' ? (1 - K.out(p.t / 0.16)) * H * z : 0; if (out > 0) loose.push([null, -1, by, out, X]); else drawPiece(c, p.g, X, by - come, p.spin);
    } c.restore(); const fr = framePic(roof > 0); c.drawImage(fr, x - f, y - f, fr.w, fr.h); if (roof > 0 && roof < 1) lid(c, roof);
    for (const [ad, i, Y1, u, X] of loose) { const s = i & 1 ? 1 : -1, h = ad ? ad.rows * z : Rules.high(p.g) * z, w1 = ad ? ww : Rules.wide(p.g) * z, X0 = ad ? x : X, e = u * u; c.save(); c.translate(X0 + w1 / 2 + s * (0.25 * u + 0.75 * e) * (G.W * 0.5 + ww * 0.6), Y1 + (ad ? h / 2 : -h / 2) + e * u * 9 * z); c.rotate(s * (0.5 * u + 1.1 * e)); if (ad) card(c, ad, i, -w1 / 2, -h / 2, t); else drawPiece(c, p.g, -w1 / 2, h / 2); c.restore(); }
    if (G.key) pad(c, t, up, R);
  }
  function card(c, ad, i, x, Y, t) {
    const h = ad.rows * G.q, flip = g.flip && g.flip.c === ad ? g.flip : null; if (flip) turnOver(c, ad, x, Y, flip); else { const wrong = !i && g.mode === 'round' && t - g.no < 0.7, lit = i ? 0 : wrong ? 1 : g.lit; hole(c, ad, x, Y, lit, i ? 0 : 0.35 + 0.35 * sin(t * 4.2), t); c.drawImage(badPic(ad), x, Y, G.ww, h); } c.fillStyle = WELL; c.fillRect(x, Y - 0.6, G.ww, 1.6);
  }
  const roofAt = up => max(g.roof, smooth(seg(up, 0, 0.18))), reach = up => smooth(roofAt(up)) * (1 - smooth(seg(up, 0.02, 0.24)));
  const high = (up, dy) => (G.y - G.f + dy + 9 * G.u) * reach(up);
  function shaft(c, h) { if (h < 0.5) return; const n = G.ww / 2, Y = G.y - G.f, e = w.beats[0].top + min(52, max(24, v.W * 0.076)), k = v.wide ? 1.84 : min(5, max(1.84, (v.W / 2 - v.pad + 2 - n) / max(8, Y - e))) ; c.fillStyle = LAMP; poly(c, [[G.mid - n, Y + 2], [G.mid + n, Y + 2], [G.mid + n + h * k, Y - h], [G.mid - n - h * k, Y - h]]); c.fill(); }
  function lamp(up) {
    const Y = G.y - G.f, b = w.beats[0], open = !v.wide && g.roof > 0, lit = open && Y * (1 - smooth(g.roof)) < b.top + b.h * 0.4, off = up > 0.03, key = !!G.key && (g.mode === 'end' || stands()); for (const [k, on] of [['gm-open', open], ['gm-lit', lit], ['gm-off', off], ['gm-key', key], ['gm-gone', off && !!G.key && g.mode === 'end']]) if (on !== N[k]) { N[k] = on; page.toggle(k, on); }
  }
  function arrows(c, t, a) {
    if (a <= 0.01) return; const { q: z, f } = G, w2 = 2.15 * z, th = 0.92 * z, gap = 2.7 * z, top0 = !G.words ? G.y - f - th * 2 : g.mode === 'end' ? max(G.words + 4, G.y - f - th * 2) : -th - 2.2 * z , far = G.floor + th - top0, n = ceil(far / gap), run = n * gap, d = S.still ? 0.4 * gap : t * 2.3 * z; c.fillStyle = '#FFC93C'; for (let i = 0; i < n; i++) { const u = (i * gap + d) % run, y = G.floor + th - u, k = min(1, (far - u) / (2.2 * z), u / z + 0.2); if (k <= 0) continue; c.globalAlpha = a * k; const X = G.mid, b = w2 * 0.58; poly(c, [[X, y], [X + w2, y + b], [X + w2, y + b + th], [X, y + th], [X - w2, y + b + th], [X - w2, y + b]]); c.fill(); } c.globalAlpha = 1;
  }
  function lid(c, k0) {
    const { x, y, f, u } = G, fr = framePic(false), { nx, bx, by } = bricks(), kx = fr.width / fr.w, ky = fr.height / fr.h; for (let i = 1; i < nx - 1; i++) { const o = (i - (nx - 1) / 2) / nx, k = seg(k0, abs(o) * 0.7, abs(o) * 0.7 + 0.62); if (k >= 1) continue; const h = hash(i * 3.3), s = (sign(o) || 1), X = x - f + (i + 0.5) * bx + (o * 150 + s * 26 * h) * u * k, Y = y - f + by / 2 - (52 + 60 * h) * u * sin(k * PI * 0.72) + 26 * u * k * k * k, z = 1 - k * k * k; c.save(); c.translate(X, Y); c.rotate(s * k * (2 + 3 * h)); c.scale(z, z); c.drawImage(fr, i * bx * kx, 0, bx * kx, by * ky, -bx / 2, -by / 2, bx, by); c.restore(); }
  }
  function turnOver(c, ad, x, y, f) {
    const z = G.q, B = badPic(ad), A = goodPic(ad), kx = A.width / G.ww, ky = A.height / (ad.rows * z); if (f.t > 0.5) { c.drawImage(A, x, y, G.ww, ad.rows * z); return; } c.fillStyle = WELL; c.fillRect(x, y, G.ww, ad.rows * z);
    for (let j = 0; j < ad.rows; j++) for (let i = 0; i < COLS; i++) { const u = seg(f.t, 0.028 * hypot(i + 0.5 - f.x, j + 0.5 - f.y), 0.028 * hypot(i + 0.5 - f.x, j + 0.5 - f.y) + 0.24), open = ad.open(i, j), good = u >= 0.5, s = abs(cos(u * PI)); if (!good && open) { c.fillStyle = CREAM; c.fillRect(x + (i + 0.5 - s / 2) * z, y + j * z, z * s, z + 0.4); continue; } const P = good ? A : B; if (s > 0.02) c.drawImage(P, i * z * kx, j * z * ky, z * kx, min(z * ky, P.height - j * z * ky), x + (i + 0.5 - s / 2) * z, y + j * z, z * s + 0.3, z + 0.3); }
  }
  const rise = p => (p.x > G.x - 14 * G.u && p.x < G.x + G.ww + 14 * G.u ? 6 : 19) * G.u;
  function people(c, o, t, part) {
    const { u, P } = G, y = (o.low || 0) * 24 * u, seen = P.filter(p => p.x > o.x0 - 50 * u && p.x < o.x1 + 50 * u); if (!part) { c.fillStyle = NEAR; c.fillRect(o.x0 - 2, G.crowd - 14 * u + y, o.x1 - o.x0 + 4, G.H - G.crowd + 400 * u); }
    const draw = (p, tone) => { const j = p.jump !== undefined ? t - p.jump : 9, hop = !S.still && j > 0 && j < 0.7 ? abs(sin(j / 0.7 * PI * 2)) * 11 * u * (1 - j) : 0, br = (S.still ? 0 : sin(t * 1.4 + p.n) * 0.8 * u) + (t - p.back < 0.6 ? 70 * u * (1 - K.out((t - p.back) / 0.6)) : 0), f = p.x < G.mid ? 1 : -1; someone(c, p.x, p.y + y + br - hop, p.k, p.i, f, p.tilt, tone); };
    if (part === 2) { for (const p of seen) if (p.out) { const a = smooth((t - p.out.t) / 0.6); someone(c, p.x, p.y + y - rise(p) + 90 * u * a, p.k, p.i, p.f, 0.3, 'hot'); } for (const k of [0, 1]) for (const p of seen) if (p.hot) customer(c, p, y, t, k); c.save(); c.translate(0, y); front(c); c.restore(); return; }
    for (let r = part ? 1 : 0; r < (part ? 3 : 1); r++) { if (r === 1 && part) { c.fillStyle = NEAR; c.fillRect(o.x0 - 2, G.crowd + 6 * u + y, o.x1 - o.x0 + 4, 60 * u); } for (const p of seen) if (p.r === r && !p.hot && !p.out) draw(p, 'dark'); }
  }
  function arm(c, p, f, y, r, wave = 0) {
    const k = p.k, e = smooth(r), pal = PAL.hot[p.i], ex = lerp(34, 66, e), ey = lerp(-160, -236, e), hx = lerp(46, 72 + wave * 22, e), hy = lerp(-146, -320, e); c.save(); c.translate(p.x, p.y + y + 261 * k); c.scale(k * f, k); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#D8370F'; c.lineWidth = 21; c.beginPath(); c.moveTo(12, -203); c.quadraticCurveTo(lerp(28, 50, e), lerp(-188, -205, e), ex, ey); c.lineTo(hx, hy); c.stroke(); c.fillStyle = pal.skin; c.beginPath(); c.arc(hx, hy - 4, 12.5, 0, TAU); if (e > 0.3) { c.moveTo(hx - 6, hy); c.ellipse(hx - 12.5, hy - 6, 8.4, 4.6, 0.85, 0, TAU); } c.fill(); c.restore();
  }
  function customer(c, p, y, t, part) {
    const u = G.u, a = max(0, t - p.t0), beat = (a + p.h * 3) % 3.4, j = p.jump !== undefined ? t - p.jump : 9, cheer = !S.still && j > 0 && j < 1.6 ? abs(sin(j / 0.4 * PI)) * 13 * u * (1 - j / 1.7) : 0, dip = a < 0.35 && !S.still ? bell(a / 0.35) * 7 * u : 0, hop = !S.still && a > 1.2 && beat < 0.36 ? sin(beat / 0.36 * PI) * 7 * u : 0, dy = y - rise(p) - hop - cheer + dip, turn = (a + p.h * 6.4) % 6.4, lift = S.still ? 1 : g.won !== null || cheer ? 1 : max(1 - smooth(seg(a, 1.7, 2.1)), a > 2.1 ? smooth(seg(turn, 0, 0.3)) * (1 - smooth(seg(turn, 1.3, 1.6))) : 0), wv = S.still ? 0.4 : lift > 0.5 ? sin(t * 11 + p.n) : 0, f = p.f, k = a / 0.45;
    if (!part) { if (k < 1 && !S.still) { c.strokeStyle = '#FFF6DC'; c.lineCap = 'round'; c.lineWidth = 5 * u * (1 - k * k) + 0.3; c.beginPath(); for (let i = 0; i < 9; i++) { const an = -PI / 2 + (i - 4) * 0.42, a0 = (27 + 27 * K.out(k)) * u, a1 = a0 + 17 * u * bell(0.2 + 0.8 * k); c.moveTo(p.x + cos(an) * a0, p.y + dy + sin(an) * a0); c.lineTo(p.x + cos(an) * a1, p.y + dy + sin(an) * a1); } c.stroke(); } arm(c, p, f, dy, lift, wv); }
    else someone(c, p.x, p.y + dy, p.k, p.i, f, 0.26, 'hot');
  }
  function flight(c, l, t) {
    const k = clamp(l.t / l.d, 0, 1); if (k >= 1) return; const p = l.p || { x: G.W / 2, y: G.crowd, k: 0.42 * G.u }, y1 = p.y - rise(p) + 261 * p.k, e = smooth(k * 0.9 + 0.1 * k), x = lerp(l.x0, p.x, e), z = lerp(l.k0, p.k, smooth(k)), y = lerp(l.y0, y1, k * k * 0.55 + k * 0.45) - bell(k) * (v.wide ? 120 : 96) * G.u, a = l.f * 0.32 * sin(k * PI * 2) ; const pic = whole(l.i, 'hot', 'cheer'); c.save(); c.translate(x, y); c.rotate(a); c.scale(z * l.f, z); c.drawImage(pic, FB[0], FB[1], FB[2], FB[3]); c.restore();
  }
  const keyTop = () => foot() + G.rh - G.key.deep;
  const capPic = () => K.art('gm-cap', G.key.w, G.key.h, q => {
    const { w, h } = G.key, z = G.q; q.fillStyle = CREAM2; box(q, 0, 0, w, h, z * 0.5); q.fill(); q.fillStyle = '#FFFDF6'; box(q, 0, 0, w - z * 0.16, h - z * 0.2, z * 0.5); q.fill(); q.fillStyle = '#F6EFDF'; box(q, z * 0.2, z * 0.36, w - z * 0.52, h - z * 0.68, z * 0.34); q.fill();
    const s = K.fit(q, 'SPACE', w * 0.7, h * 0.72), cap = capHigh(q, s); K.type(q, 'SPACE', w / 2 - z * 0.04, z * 0.36 + (h - z * 0.68 + cap) / 2, s, { align: 'center', col: INK, track: 0.02 });
  });
  const capHigh = (q, s) => { q.font = `800 ${s}px Bricolage, sans-serif`; return q.measureText('E').actualBoundingBoxAscent; };
  const basePic = () => K.art('gm-base', G.key.w, G.key.h + G.key.lip, q => { const { w, h, lip } = G.key, z = G.q; q.fillStyle = '#6F749F'; box(q, 0, z * 0.7, w, h + lip - z * 0.7, z * 0.5); q.fill(); q.fillStyle = '#8B90B8'; box(q, 0, z * 0.7, w - z * 0.16, h + lip - z * 0.9, z * 0.5); q.fill(); });
  const BEAT = 1.9; let PM = { down: 0, y: 0, air: 0, knee: 0, fire: 0, age: -1, lit: 0, puff: -1 };
  function pump(up) {
    const P = { down: 0, y: 0, air: 0, knee: 0, fire: 0, age: -1, lit: 0, puff: -1 }; if (!G.key || g.won === null) return P;
    const { go, hop } = G.key, dn = S.still ? (g.hold ? 1 : 0) : g.dn, calm = (1 - smooth(seg(up, 0, 0.04))) * (1 - dn), b = g.it - g.won - 1.05, w = S.still || b < 0 ? -1 : b % BEAT;
    if (w >= 0) {
      const k = seg(w, 0.07, 0.56), air = 4 * k * (1 - k), land = bell(seg(w, 0.56, 0.86)), in_ = smooth(w / 0.07); P.air = air * calm; P.knee = max(land, w < 0.07 ? in_ : 0) * calm; P.fire = seg(w, 0.03, 0.09) * (1 - smooth(seg(w, 0.3, 0.6))) * calm; P.age = w - 0.05;
      P.down = ((w < 0.2 ? in_ : 1 - K.back(seg(w, 0.2, 0.5), 2.2)) + 0.22 * land) * calm; P.y = ((in_ * (1 - k) + 0.22 * land) * go - air * hop) * calm;
    }
    const since = g.it - g.sent; if (!S.still && since < 1.5) { P.puff = since; P.lit = smooth(seg(since, 0, 0.3)) * (1 - seg(up, 0.02, 0.14)); P.knee = max(P.knee, 0.9 * P.lit); }
    P.fire = max(P.fire, (0.6 + 0.4 * P.lit) * dn * (1 - seg(up, 0.1, 0.2))); P.y += dn * go * (1 - smooth(seg(up, 0, 0.04))); P.down = max(P.down, dn, smooth(seg(up, 0, 0.05))); return P;
  }
  function fire(c, x, y, h, k, t, ground, far) {
    if (k <= 0.01) return; const y0 = y + h * lerp(0.44, 0.36, far), full = h * (0.66 + 0.12 * sin(t * 40)) * k * lerp(0.92, 1, far), room = max(1, ground - y0), over = clamp((full - room) / full, 0, 1), flat = min(1, over / 0.2), T = h * 0.1 * Math.sqrt(k) * flat;
    for (const [col, q] of [['#F6A21C', lerp(1, 0.9, far)], ['#FFD23F', lerp(0.76, 1, far)], [CREAM, lerp(0.42, 0.55, far)]]) {
      const w1 = h * 0.1 * q; c.fillStyle = col; c.beginPath(); c.moveTo(x - w1, y0); if (!over) { const e = full * q; c.quadraticCurveTo(x - w1 * 1.9, y0 + e * 0.5, x, y0 + e); c.quadraticCurveTo(x + w1 * 1.9, y0 + e * 0.5, x + w1, y0); c.closePath(); c.fill(); continue; }
      const l = [-1, 1].map(s => (h * 0.2 * flat + h * 0.42 * over * Math.sqrt(k) * (1 + 0.09 * sin(t * 33 + s * 2))) * (0.3 + 0.7 * q)), b = T * q, g0 = ground;
      c.bezierCurveTo(x - w1 * 1.25, y0 + room * 0.5, x - w1 * 1.25, g0 - b * 1.1, x - l[0] * 0.55, g0 - b * 0.8); c.quadraticCurveTo(x - l[0] * 0.86, g0 - b * 0.62, x - l[0], g0 - b * 1.9); c.quadraticCurveTo(x - l[0] * 1.02, g0, x - l[0] * 0.62, g0);
      c.lineTo(x + l[1] * 0.62, g0); c.quadraticCurveTo(x + l[1] * 1.02, g0, x + l[1], g0 - b * 1.9); c.quadraticCurveTo(x + l[1] * 0.86, g0 - b * 0.62, x + l[1] * 0.55, g0 - b * 0.8); c.bezierCurveTo(x + w1 * 1.25, g0 - b * 1.1, x + w1 * 1.25, y0 + room * 0.5, x + w1, y0); c.closePath(); c.fill();
    }
  }
  function smoke(c, x, y, k, m0) {
    if (k <= 0 || k >= 1 || m0 <= 0) return; const z = G.q, P = []; for (let i = 0; i < 16; i++) {
      const s = i & 1 ? 1 : -1, far = 1 - (i >> 1) / 8, h = hash(i * 3.7 + 3), h2 = hash(i * 5.3 + 3), a = clamp(k * 1.16 - 0.16 * (1 - far), 0, 1), r = m0 * z * (0.3 + 0.3 * h) * (0.75 + 0.5 * bell(far)) * K.out(a / 0.22) * (1 - smooth(seg(a, 0.34 + 0.3 * far, 0.82 + 0.18 * far))); if (r < 0.07 * z) continue;
      P.push([x + s * z * (0.9 + (0.5 + 3.3 * far) * K.out(a)), y - r * 0.62 - z * (0.04 + 0.42 * h2 * bell(far)) * a, r]);
    }
    for (const [col, m, dy] of [['#A5A5CB', 1, 0], ['#DBD3E6', 0.8, 0.3]]) { c.fillStyle = col; c.beginPath(); for (const [X, Y, r] of P) { c.moveTo(X + r * m, Y + dy * r); c.arc(X, Y + dy * r, r * m, 0, TAU); } c.fill(); }
  }
  function clouds(c, y, up) {
    if (up < 0.04 || up > 0.95) return; const z = G.q, P = []; for (let i = 0; i < 20; i++) {
      const s = i % 5 < 2 ? 1 : i % 5 < 4 ? -1 : hash(i) > 0.5 ? 1 : -1, d = (floor(i / 2) + hash(i * 3.1)) / 10, a = seg(up, 0.04 + 0.05 * hash(i * 2.3 + 1), 0.36 + 0.14 * d); if (a <= 0) continue;
      P.push([G.mid + s * z * (0.75 + 0.5 * hash(i * 9.1) + 2.9 * d + (0.1 + 3.3 * d) * a * (2 - a)), y + z * (0.7 * d * a - 0.3 - (0.2 + 0.8 * hash(i * 7.9)) * smooth(a) * (1 - 0.6 * d)), z * (0.6 + 0.8 * hash(i * 5.7)) * K.out(a * 2.2) * (1 - 0.3 * d), s]);
    }
    for (let i = 0; i < 6; i++) { const h = hash(i * 4.9 + 7), a = seg(up, 0.13 + 0.05 * h, 0.42); if (a > 0) P.push([G.mid + (i - 2.5) * z * 0.85, y + z * (0.35 - 0.5 * a * h), z * (0.6 + 0.5 * h) * K.out(a * 1.7), i & 1 ? 1 : -1]); }
    for (const [col, k, dx, dy] of [['#A5A5CB', 1, 0, 0], ['#DBD3E6', 0.8, 0.12, 0.44], ['#F3EDF2', 0.56, 0.2, 0.86]]) { c.fillStyle = col; c.beginPath(); for (const [X, Y, r, s] of P) { c.moveTo(X + s * dx * r + r * k, Y + dy * r); c.arc(X + s * dx * r, Y + dy * r, r * k, 0, TAU); } c.fill(); }
  }
  function pad(c, t, up, R) {
    const { x, go, deep } = G.key, top = keyTop(); if (top > G.crowd + 10 * G.u) return;  const b = basePic(), a = capPic(), Y = top + go * PM.down;
    c.drawImage(b, x, top, b.w, b.h); c.drawImage(a, x, Y, a.w, a.h); if (g.won === null || MK().taken) return;
    c.save(); if (top > G.floor) { c.beginPath(); c.rect(-1e4, -1e4, 2e4, 1e4 + G.floor); c.clip(); } fire(c, R.x, R.y, R.h, max(PM.fire, smooth(seg(up, 0.004, 0.1))), t, Y + deep, smooth(seg(up, 0.35, 0.8))); const low = 1 - smooth(seg(up, 0.12, 0.3));  smoke(c, G.mid, Y + deep, PM.age / 1.15, low); smoke(c, G.mid, Y + deep, PM.puff / 1.15, 1.3 * low); missile(c, R.x, R.y, R.h, R.a); rider(c, R.x, R.y, R.h, R.a, stance(t, up)); c.restore(); clouds(c, Y + deep, up);
  }

  function ride(up, dy, lean) {
    const y0 = foot() + G.rh / 2 + PM.y, won = g.won !== null && !S.still, a = won ? g.it - g.won : 0, buzz = won && !up ? (G.key ? PM.fire * (1.4 + 1.8 * PM.lit) : smooth(seg(a, 0.9, 1.6))) : 0; if (up < 0.0005) return { x: G.mid + buzz * sin(g.it * 47) * 0.022 * G.q, y: y0, h: G.rh, a: buzz * sin(g.it * 39) * 0.006, r: 0 };
    const to = MK().rocket || { x: G.W / 2, y: G.VH * 0.4 }, e = smooth(up), h = G.rh * lerp(1, 0.82, e), x = lerp(G.mid, lerp(G.mid, to.x, 0.6), smooth(seg(up, 0.42, 1))), Y = lerp(y0 + lean, clamp(to.y + G.VH * 0.22, G.VH * 0.56, G.VH * 0.74), e) - 16 * up * up * (1 - up) * (1 - up) * G.VH * 0.15; return { x, y: Y - dy, h, a: 0.03 * sin(up * 11) * (1 - up), r: max(0, foot() - (Y - h / 2 - dy)) };
  }
  function rocket(c, R, up, t) {
    const { x, y, h } = R;
    if (up > 0.02) { const w0 = h * 0.1, e = h * (0.66 + 0.12 * sin(t * 40)) * smooth(seg(up, 0.02, 0.16)); for (const [col, q] of [['#FFD23F', 1], [CREAM, 0.55]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w0 * q, y + h * 0.36); c.quadraticCurveTo(x - w0 * 1.9 * q, y + h * 0.36 + e * 0.5 * q, x, y + h * 0.36 + e * q); c.quadraticCurveTo(x + w0 * 1.9 * q, y + h * 0.36 + e * 0.5 * q, x + w0 * q, y + h * 0.36); c.closePath(); c.fill(); } } missile(c, x, y, h, R.a);
  }
  function rider(c, x, y, h, a, p) { const k = h / G.rh * G.hh / 300; c.save(); c.translate(x, y); c.rotate(a); c.translate(0, -h * 0.485); c.scale(k, k); Hero.draw(c, p || stance(g.it, 1), S.HOTPAL); c.restore(); }
  function stance(t, up) {
    const { pose, mix } = Hero, blink = S.still ? 1 : (t * 0.31) % 1 < 0.035 ? 0 : 1, s = S.still ? 0 : sin(t * 8), a = g.won !== null ? t - g.won : 9, push = g.old ? bell(g.old.t / 0.3) : 0;
    let q = pose({ hip: 9 + 2.4 * s - 8 * push, aN: 2.05, eN: 0.75 + 0.03 * s, aF: -2.05, eF: -0.75 - 0.03 * s, nx: 12, fx: -11, head: S.still ? 0 : 0.09 * sin(t * 1.7), smile: 0.2 + 0.7 * push, eye: blink });
    if (g.day > 0) { const hop = S.still ? 0 : abs(sin(max(0, a - 0.55) * PI / 0.42)) * (a < 0.55 || a > 1.39 ? 0 : 1), on = S.still ? 1 : smooth(seg(a, 1.25, 1.6)), wag = S.still || G.key ? 0 : sin(t * 7.5); q = mix(q, mix(pose({ y: -26 * hop, hip: (1 - hop) * 12, aN: 2, eN: 0.45, aF: -2.2, eF: -0.45, nx: 13, fx: -11, smile: 1 }) , pose({ y: -9 * max(0, wag) - 16 * PM.air, hip: 3 + 5 * max(0, -wag) + 20 * PM.knee, aF: 0.5 + 0.9 * PM.air, eF: 0.3, aN: 2.35 + 0.1 * wag, eN: 0.05, nx: 12, fx: -11, head: -0.32, smile: 1, eye: blink }), on), smooth(g.day)); }
    const fly = smooth(seg(up, 0.02, 0.2)) * (up && g.m.list.length ? smooth(seg(up, 0.5, 0.8)) : 1); return fly > 0 && up ? mix(q, pose({ hip: 15 + 4 * sin(t * 23), lean: 0.05 * sin(t * 6), aN: 2 + 0.16 * sin(t * 17), eN: 0.42, aF: -2.2 - 0.2 * sin(t * 15 + 1), eF: -0.35, nx: 12, fx: -11, head: -0.1, smile: 1 }), fly) : q;
  }
  function says(c, t, up) {
    if (g.won === null || up > 0.12 || G.key) return;  const k = S.still ? 1 : K.back(seg(t - g.won, 0.75, 1.05)) * (1 - smooth(seg(up, 0.02, 0.1))); if (k <= 0.02) return; K.bubble(c, G.mid + G.hh * 0.245, foot() - G.hh * 0.86, 'This way.', { side: 1, pop: k, bg: '#15130F', ink: '#F4F0E6', size: v.wide && !v.short ? clamp(G.q * 0.4, 16, 24) : v.short ? 14 : 16 });
  }
  function scrap(c, b) { const f0 = cos(b.f), f = (f0 < 0 ? -1 : 1) * (0.2 + 0.8 * abs(f0)), k = min(1, (b.d - b.t) / 0.25); if (k <= 0 || b.t < 0) return; c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(k, f * k); c.fillStyle = b.col; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); c.restore(); }
  function hand(c, t, up) {
    const a = g.au, m = g.m, z = G.q; if (!TOUCH || S.still || up) return; let k, d, mx, my, ring = 0, far = 1; const s0 = z / 38 * 0.46;
    if (g.won !== null) { const w = t - g.won - 1.9, b = w % 2.4, end = smooth(seg(b, 1.25, 1.6)); if (w < 0) return; k = K.out(seg(b, 0, 0.35)) * (1 - end); if (k <= 0.01) return; far = end ? 0 : 0.6; d = smooth(seg(b, 0.32, 0.46)) * (1 - smooth(seg(b, 1.15, 1.35))); mx = G.mid + 1.75 * z; my = lerp(G.floor - 1.4 * z, G.floor - 7 * z, smooth(seg(b, 0.46, 1.36))); }
    else { if (g.mode !== 'demo' || a.t === undefined || !m.list[0]) return; k = K.out(seg(a.t, 0.45, 0.95)) * (1 - smooth(seg(a.t, 1.5, 1.95))); if (k <= 0.01) return; const ad = a.ad && a.t > 1.2 ? a.ad : a.ad = m.list[0]; mx = G.x + (ad.x + ad.w - 0.42) * z; my = G.face + 0.62 * z; d = bell(seg(a.t, 1.02, 1.32)); ring = seg(a.t, 1.08, 1.45); }
    const s = s0 * (1 - 0.1 * d); c.save(); c.globalAlpha = min(1, k * 1.6); c.translate(mx + (1 - k) * far * 80 * G.u, my + (1 - k) * far * 90 * G.u);
    if (d > 0 && ring > 0) { c.strokeStyle = `rgba(255,246,220,${1 - d * 0.4})`; c.lineWidth = 3 * G.u; c.beginPath(); c.arc(0, 0, (10 + 22 * ring) * G.u, 0, TAU); c.stroke(); } c.rotate(-0.42); c.scale(s, s); const f = (col, q) => { c.fillStyle = col; c.beginPath(); q(); c.fill(); }, palm = () => { c.moveTo(-13, 12); c.quadraticCurveTo(-13, -4, 0, -4); c.quadraticCurveTo(13, -4, 13, 12); c.lineTo(13, 62); c.quadraticCurveTo(36, 54, 44, 66); c.quadraticCurveTo(62, 64, 64, 82); c.lineTo(62, 120); c.quadraticCurveTo(60, 138, 46, 144); c.lineTo(0, 144); c.quadraticCurveTo(-10, 136, -18, 116); c.quadraticCurveTo(-40, 100, -44, 84); c.quadraticCurveTo(-42, 70, -28, 74); c.lineTo(-13, 86); c.closePath(); };
    c.save(); c.translate(14, 12); f('rgba(3,5,22,.38)', () => { palm(); c.rect(0, 140, 46, 48); c.rect(-8, 184, 64, 30); }); c.restore(); f('#D79B6B', () => { palm(); c.rect(0, 140, 46, 48); });
    c.strokeStyle = '#A86E42'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(13, 64); c.lineTo(13, 92); c.moveTo(30, 66); c.lineTo(31, 92); c.moveTo(47, 70); c.lineTo(47, 94); c.stroke();
    c.lineCap = 'butt'; for (const [dy, wd, col] of [[2.5, 12, '#8F98AC'], [0, 9, '#DDE1E5']]) { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.ellipse(23, 158 + dy, 26, 7, 0, 0.12, PI - 0.12); c.stroke(); } f(CREAM, () => c.rect(-8, 184, 64, 30)); c.restore();
  }

  const END = 0.12, LEN = 0.52, SLACK = 0.05, PAST = 1.045, FY = 0.6;
  const lens = (w0, h0) => { const k = max(w0 / G.W, h0 / G.VH), e = h0 / k / 2; return { k, fy: clamp(G.bot + 26 * G.u - e, e, max(e, G.H - e)) }; };
  function through(c, X, Y, r, w0, h0, k, fy) { const { W } = G, a = w0 / k / 2, b = h0 / k / 2; c.save(); c.translate(X, Y); c.rotate(r); c.beginPath(); c.rect(-w0 / 2, -h0 / 2, w0, h0); c.clip(); c.scale(k, k); c.translate(-W / 2, -fy); paint(c, { x0: max(-G.ex, W / 2 - a), x1: min(W + G.ex, W / 2 + a), y0: fy - b, y1: fy + b, low: 1 }); c.restore(); }
  function enter(c, p, t, v0, A) {
    tick(t, p > 0.62 && g.mode !== 'round' && !(v.wide && !v.short));  const { W, H } = v, mk = MK().dark, d = mk && mk.w > 4 ? mk : { x: W * 0.2, y: H * 0.5, w: W * 0.6, h: H * 0.3 }, end = max(W / d.w, H / d.h) * 1.04, q = seg(p, 0, 0.98), Z = Math.pow(end, q), z = (Z - 1) / (end - 1), cx = d.x + d.w / 2, cy = d.y + d.h / 2, X = lerp(cx, W / 2, z), Y = lerp(cy, H / 2, z), lean = d.r || 0, l = lens(d.w, d.h);
    if (q < 1) { c.save(); c.translate(X, Y); c.rotate(-lean * q); c.scale(Z, Z); c.translate(-cx, -cy); A(c); c.restore(); }
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.globalAlpha = 1; through(c, X, Y, lean * (1 - q), d.w * Z + 1, d.h * Z + 1, Math.pow(l.k / PAST, 1 - q) * PAST, lerp(l.fy, H * FY - H * (FY - 0.5) / PAST, q));
  }
  function night(c, x, y, w0, h0) { if (!G || !g.m) return; const l = lens(w0, h0), a = K.art('gm-night' + g.rev, w0, h0, q => { through(q, w0 / 2, h0 / 2, 0, w0, h0, l.k, l.fy); }); c.drawImage(a, x, y, w0, h0); }

  const page = document.documentElement.classList;
  function tick(t, run) { const dt = last === null ? 0 : clamp(t - last, 0, 0.05); last = t; if (dt <= 0 || !g.m) return; if (g.mode !== 'demo' && page.contains('sheet')) { g.m.idle = 0; g.go = false; return; }  g.it += dt; if (S.still) return; step(dt / 2, run); step(dt / 2, run); const p = g.m.p; if (p) { if (p.sx === undefined) p.sx = p.x; p.sx += (p.x - p.sx) * min(1, dt * 24); if (abs(p.sx - p.x) < 0.01) p.sx = p.x; } }
  let led = false, nod = 0; const here = s => s <= END + (led ? SLACK + 0.009  : 0.012), aloft = s => seg(s, led ? END + SLACK : END, LEN);
  function lie(k) {
    if (!N.pad || !G.key) return; const x = (G.key.x - v.W / 2) * (k - 1), y = (G.key.top - v.H * FY) * (k - 1) + nod, m = k === 1 && !nod ? '' : `matrix(${k.toFixed(4)},0,0,${k.toFixed(4)},${x.toFixed(1)},${y.toFixed(1)})`; if (m !== N.lie) N.pad.style.transform = N.lie = m;
  }
  MK().night = night; MK().missile = missile;
  w = {
    id: 'game', name: 'The game', inn: 1, len: LEN, sec: 1.75, far: 1.8, bar: SKY, edge: [[-0.08, SKY]], on: false,
    beats: [{ id: 'game', from: 0, to: LEN, hold: END, rest: [END - 0.07, END + SLACK], on(t, dir) { g.back = dir < 0 && !!g.gone; g.gone = false;  w.on = true; if (g.m) g.m.idle = 0; show(); holding(true); if (g.mode === 'round') take(); }, off() { w.on = false; show(); holding(false); } }],
    tint: (s, c) => !v.wide && reach(aloft(s)) > 0.96 ? LAMP : c,
    dom() {
      led = !page.contains('swipe'); el = w.beats[0].el; for (const k of ['good', 'end', 'say']) N[k] = document.getElementById('gm-' + k); const f = N.fire = el && el.querySelector('.gm-fire'), b = el && el.querySelector('.gm-again'); N.pad = el && el.querySelector('.gm-pad'); if (N.pad) padded(N.pad); if (f) f.addEventListener('click', pressed); if (b) b.addEventListener('click', () => { if (S.still) start2(); else start(); S.journey.redraw(); });
      N.keys = {}; if (el) for (const e of el.querySelectorAll('kbd[data-k]')) N.keys[e.dataset.k] = { e, t: -9, on: false }; hands(); show(); const sh = document.getElementById('sheet'); if (sh) sh.addEventListener('close', () => setTimeout(() => { if (w.on && (g.mode === 'round' || G.key && stands())) take(); }, 0));
    },
    size: lay, enter,
    ahead: () => [...Array.from({ length: NL }, (_, i) => () => { piece('h', i, 'dark'); piece('b', i, 'dark'); }), ...FACES.map(i => () => { piece('h', i, 'hot'); piece('b', i, 'hot'); whole(i, 'dim', 'stand'); whole(i, 'hot', 'stand'); whole(i, 'hot', 'cheer'); }), ...Rules.RING.map(n => () => { const c = Rules.ad(n); badPic(c); goodPic(c); paper(c.gap); }), () => { wellPic(); framePic(false); framePic(true); dayPic(); }, () => { if (G.key) { capPic(); basePic(); } }, () => front(pen), () => paint(pen, { x0: 0, x1: v.W, y0: 0, y1: v.H })],
    draw(c, s, t) { tick(t, here(s)); if (g.go) { if (s < END - (led ? 0.078 : 0.02)) g.go = false;  else if (g.it - g.sent > 0.32 || !here(s)) { g.go = false; S.journey.to('end', false); } } const { W, H } = v, up = aloft(s), k = max(1, lerp(PAST, 1, s / END)); nod = led ? seg(s, END, END + SLACK) * 0.03 * G.VH : 0; lie(k > 1.0005 ? k : 1); if (S.still && g.m.p && g.m.p.sx !== g.m.p.x) g.m.p.sx = g.m.p.x; lamp(up); if (k > 1.0005) { c.save(); c.translate(W / 2, H * FY); c.scale(k, k); c.translate(-W / 2, -H * FY); paint(c, { x0: 0, x1: W, y0: 0, y1: H, low: 1 - s / END }); c.restore(); } else paint(c, { x0: 0, x1: W, y0: 0, y1: H, up, nod }); },
    off() { g.rev++; g.left = g.gone = true; g.go = w.on = false; g.sent = -9; show(); holding(false); give(); },
    tap(x, y, s) { if (!here(s)) return false; S.cv.blur(); if (g.dragT && performance.now() - g.dragT < 90) return false; tap(x, y); return true; },
    move(x, y, s) { if (!here(s) || !g.m) return false; if (g.parked === true) g.parked = { x, y }; const q = g.parked; if (!q || hypot(x - q.x, y - q.y) > G.q * 0.5) { g.parked = null; g.mouse = { x, y }; if (g.mode === 'round') follow(); } return !!capAt(x, y) || onWell(x, y); },
    key(k, s, t, busy, held) { return here(s) ? keyed(k, busy, held) : false; },
    act(name) { if (name !== 'play') return; if (g.mode !== 'demo') return launch(); if (S.still) start2(); else start(); if (page.contains('away')) S.journey.to('game', false);  },
    get g() { return g; }, get G() { return G; }, get lab() { return { Rules, M, missile, badPic, goodPic, paper }; },
  };
  Worlds.add(w);
})();
