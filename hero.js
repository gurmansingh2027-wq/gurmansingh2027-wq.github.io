(() => {
  const { sin, cos, abs, min, max, floor, round, sqrt, hypot, PI } = Math;
  const clamp = (v, a, b) => max(a, min(b, v));
  const ease = t => t * t * (3 - 2 * t);
  const bell = t => sin(PI * clamp(t, 0, 1));
  const thin = v => abs(v) < 0.1 ? (v < 0 ? -0.1 : 0.1) : v;

  const REST = {
    y: 0, rot: 0, sx: 1, sy: 1,
    hip: 0, lean: 0, head: 0,
    aN: 0.12, eN: 0.31,
    aF: -0.12, eF: 0.28,
    nx: 14, ny: 0, fx: -10, fy: 0,
    smile: 0.3, oh: 0, eye: 1,
  };
  const KEYS = Object.keys(REST);
  const pose = o => Object.assign({}, REST, o);
  const mix = (a, b, t) => { const o = {}; for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * t; return o; };
  const keys = (u, list) => {
    let i = 0; while (i < list.length - 2 && u >= list[i + 1][0]) i++;
    const [ta, a] = list[i], [tb, b] = list[i + 1];
    return mix(pose(a), pose(b), ease(clamp((u - ta) / (tb - ta), 0, 1)));
  };

  const TEE = new Path2D('M-30 -212 C-28 -230 28 -230 32 -210 L31 -112 C30 -104 -28 -104 -29 -112 Z');
  const SHADE = new Path2D('M-70 -240 L-10 -240 C-14 -160 -18 -80 -30 0 L-70 0 Z');
  const HAIR = new Path2D('M34 -274 C24 -302 -24 -300 -23 -258 C-14 -260 -10 -268 -8 -276 C6 -270 22 -270 34 -274 Z');
  const HELM = new Path2D('M37 -276 C35 -297 14 -297 4 -296 C-16 -294 -26 -280 -25 -260 C-24 -245 -18 -237 -7 -236 C1 -236 5 -243 6 -253 C7 -265 13 -273 23 -274 Z');
  const THIGH = 51.4, UPPER = 49;

  function draw(c, q, p) {
    const line = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const limb = (x0, y0, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(2 * x1 - (x0 + x2) / 2, 2 * y1 - (y0 + y2) / 2, x2, y2); };
    const leg = (hx, ax, lift, col) => {
      const hy = q.hip - 118, ay = lift - 16, dx = ax - hx, dy = ay - hy, d = hypot(dx, dy) || 1, k = sqrt(max(0, THIGH * THIGH - d * d / 4));
      limb(hx, hy, (hx + ax) / 2 + dy / d * k, (hy + ay) / 2 - dx / d * k, ax, ay); line(25, col);
      const t = clamp(-lift / 50, 0, 1) * 0.5, co = cos(t), si = sin(t), at = (x, y) => [ax + x * co - y * si, ay + x * si + y * co];
      c.beginPath(); c.moveTo(...at(-4, 8)); c.lineTo(...at(17, 9)); line(14, p.shoe);
      if (p.sole) { c.beginPath(); c.moveTo(...at(-8, 13)); c.lineTo(...at(21, 13)); line(5, p.sole); }
    };
    const arm = (a, e, col) => {
      const ex = UPPER * sin(a), ey = UPPER * cos(a) - 204, hx = ex + UPPER * sin(a + e), hy = ey + UPPER * cos(a + e);
      limb(0, -204, ex, ey, hx, hy); line(20, col); dot(hx, hy, 9, p.skin2);
    };
    const body = () => { c.translate(0, q.hip - 118); c.rotate(q.lean); c.translate(0, 118); };

    c.save(); c.lineCap = c.lineJoin = 'round';
    c.translate(0, q.y); c.scale(q.sx, q.sy); c.translate(0, -150); c.rotate(q.rot); c.translate(0, 150);
    c.save(); body(); arm(q.aF, q.eF, p.arm2 || p.arm); c.restore();
    leg(-6, q.fx, q.fy, p.bottom2); leg(6, q.nx, q.ny, p.bottom);
    body();
    c.fillStyle = p.top; c.fill(TEE);
    c.save(); c.clip(TEE); c.fillStyle = p.shade; c.fill(SHADE); c.restore();
    c.beginPath(); c.moveTo(1, -220); c.lineTo(4, -238); line(23, p.skin2);
    c.save(); c.translate(3, -226); c.rotate(q.head); c.translate(-3, 226);
    c.translate(6, -218); c.scale(1.22, 1.22); c.translate(-6, 229);
    dot(6, -264, 28, p.skin); dot(34, -258, 5, p.skin); dot(-3, -259, 6, p.skin2);
    if (q.eye > 0.5) dot(20, -266, 3.6, p.eye);
    else { c.beginPath(); c.moveTo(15.5, -264.5); c.quadraticCurveTo(20, -270, 24.5, -264.5); line(3, p.eye); }
    if (q.oh > 0.5) { c.beginPath(); c.ellipse(23, -247.4, 3.3, 4.7, -0.12, 0, Math.PI * 2); c.fillStyle = p.eye; c.fill(); }
    else {
      const m = clamp(q.smile, 0, 1);
      c.beginPath(); c.moveTo(20 - 3 * m, -249 - m); c.quadraticCurveTo(25 - m, -246 + 6 * m, 29, -249 - m);
      if (m > 0.75) { c.closePath(); c.fillStyle = p.eye; c.fill(); }
      line(3, p.eye);
    }
    c.fillStyle = p.helm || p.hair; c.fill(p.helm ? HELM : HAIR); if (p.helm) dot(-1, -266, 2.2, '#F4F3EE');
    c.restore();
    arm(q.aN, q.eN, p.arm);
    c.restore();
  }

  const UP = { aN: 2.75, eN: 0.12, aF: -2.75, eF: -0.12 };
  const TUCK = { lean: 0.55, head: 0.3, aN: 0.85, eN: 1.5, aF: 0.6, eF: 1.5, nx: 18, ny: -54, fx: 2, fy: -46 };
  const MOVES = {
    idle: { d: 0, f: (u, t) => pose({ hip: 1.5 + 1.5 * sin(t * 2.4), aN: 0.12 + 0.05 * sin(t * 2.4 + 1), aF: -0.12 - 0.05 * sin(t * 2.4 + 1), eye: t * 0.37 % 1 < 0.04 ? 0 : 1, smile: 0.45 }) },

    call: { d: 0, f: (u, t) => { const h = abs(sin(t * 9)); return pose({ y: -h * 30, hip: (1 - h) * 12, aN: 2.3 + sin(t * 18) * 0.2, eN: 0.55 + sin(t * 18 + 1) * 0.35, aF: -0.5, smile: 1 }); } },

    leap: { d: 1.25, f: u => {
      const p = keys(u, [
        [0, { hip: 6, aN: 0.6, aF: -0.5, smile: 1 }],
        [0.11, { hip: 40, lean: 0.42, head: 0.15, aN: -0.9, eN: 0.25, aF: -1.2, eF: 0.2, smile: 0.7 }],
        [0.19, { hip: -6, lean: 0.12, aN: 2.9, eN: 0.1, aF: 2.6, eF: 0.1, sy: 1.12, sx: 0.92, smile: 1 }],
        [0.36, { ...TUCK, smile: 1 }],
        [0.76, { ...TUCK, smile: 1 }],
        [0.9, { lean: -0.08, aN: 2.3, eN: 0.2, aF: -2.1, eF: -0.2, nx: 20, ny: 5, fx: -14, fy: 5, oh: 1 }],
        [1, { hip: 4, aN: 2.0, eN: 0.2, aF: -1.8, eF: -0.2, nx: 20, fx: -16, oh: 1 }],
      ]);
      p.rot = PI * 2 * ease(clamp((u - 0.27) / 0.55, 0, 1));
      return p;
    } },

    land: { d: 0.5, f: u => keys(u, [
      [0, { hip: 4, aN: 2.0, eN: 0.2, aF: -1.8, eF: -0.2, nx: 20, fx: -16, oh: 1 }],
      [0.22, { hip: 44, lean: 0.34, head: 0.2, aN: 1.1, eN: 0.3, aF: -1.3, eF: -0.2, nx: 24, fx: -20, sx: 1.13, sy: 0.86, eye: 0, oh: 1 }],
      [0.6, { hip: -4, lean: -0.05, aN: 0.5, aF: -0.5, sx: 0.96, sy: 1.05, oh: 1 }],
      [1, { oh: 1 }],
    ]) },

    teeter: { d: 1.05, f: u => {
      const p = keys(u, [
        [0, { oh: 1 }],
        [0.28, { lean: 0.52, head: -0.2, hip: 4, fx: -46, fy: -40, oh: 1 }],
        [0.6, { lean: -0.26, head: 0.1, hip: 8, nx: 30, ny: -22, oh: 1 }],
        [0.84, { lean: 0.1, smile: 0.8 }],
        [1, { smile: 1 }],
      ]);
      const round2 = PI * 4 * ease(u); p.aN += round2; p.aF -= round2; p.eN = 0.2; p.eF = -0.2;
      return p;
    } },

    tada: { d: 0.9, hit: [0.74, 0.4], f: u => {
      const p = keys(u, [
        [0, { smile: 1 }],
        [0.2, { hip: 24, lean: 0.15, aN: -0.5, aF: -0.8, smile: 1 }],
        [0.46, { hip: -4, ...UP, nx: 36, fx: -32, sy: 1.06, smile: 1, eye: 0 }],
        [0.76, { hip: 20, ...UP, nx: 24, fx: -20, sx: 1.06, sy: 0.94, smile: 1, eye: 0 }],
        [1, { ...UP, nx: 22, fx: -18, smile: 1, eye: 0 }],
      ]);
      p.y = -54 * bell((u - 0.2) / 0.54);
      return p;
    } },

    spin: { d: 0.8, hit: [0.94, 0.3], f: u => {
      const p = keys(u, [
        [0, {}],
        [0.18, { hip: 24, aN: 0.9, aF: -0.9 }],
        [0.4, { ...UP, nx: 8, ny: -42, smile: 1, eye: 0 }],
        [0.8, { ...UP, nx: 8, ny: -42, smile: 1, eye: 0 }],
        [1, { hip: 20, aN: 1.4, aF: -1.4, smile: 1 }],
      ]);
      p.y = -40 * bell((u - 0.18) / 0.76);
      p.sx *= thin(cos(PI * 2 * ease(clamp((u - 0.2) / 0.7, 0, 1))));
      return p;
    } },

    dance: { d: 1.8, f: u => {
      const b = u * 4, odd = floor(b) % 2, s = sin(PI * (b % 1)), side = odd ? 1 : -1;
      return pose({
        hip: 16 * (1 - s), lean: 0.08 * side * s, head: 0.18 * side * s,
        aN: 2.0 + 0.45 * s, eN: 1.1 - 0.7 * s, aF: -2.0 - 0.45 * s, eF: -1.1 + 0.7 * s,
        nx: odd ? 14 : 26, ny: odd ? 0 : -46 * s, fx: odd ? 6 : -10, fy: odd ? -46 * s : 0, smile: 1, eye: 0,
      });
    } },

    bow: { d: 1.25, f: u => keys(u, [
      [0, { smile: 0.8 }],
      [0.16, { aN: 1.55, eN: 0.1, aF: -1.55, eF: -0.1, smile: 1 }],
      [0.42, { lean: 1.2, head: 0.25, hip: 6, aN: 0.5, eN: 1.9, aF: -2.3, eF: -0.2, fx: -30, eye: 0, smile: 0.6 }],
      [0.68, { lean: 1.2, head: 0.25, hip: 6, aN: 0.5, eN: 1.9, aF: -2.3, eF: -0.2, fx: -30, eye: 0, smile: 0.6 }],
      [1, {}],
    ]) },

    wave: { d: 1.5, f: u => mix(pose({}), pose({ aN: 2.05, eN: 0.74 + sin(u * PI * 7) * 0.4, hip: 3, head: -0.08, smile: 1 }), ease(clamp(min(u, 1 - u) * 6, 0, 1))) },

    look: { d: 2.3, f: u => {
      const p = mix(pose({}), pose({ aN: 2.03, eN: 1.31, lean: 0.2, hip: 5, head: -0.06, smile: 0.5 }), ease(clamp(min(u, 1 - u) * 8, 0, 1)));
      p.sx = thin(cos(PI * (ease(clamp((u - 0.4) / 0.09, 0, 1)) - ease(clamp((u - 0.8) / 0.09, 0, 1)))));
      return p;
    } },

    heel: { d: 0.75, hit: [0.86, 0.35], f: u => {
      const p = keys(u, [
        [0, {}],
        [0.2, { hip: 30, lean: 0.2, aN: -0.6, aF: -0.8 }],
        [0.5, { lean: 0.26, aN: 2.5, eN: 0.25, aF: -2.6, eF: -0.2, nx: -30, ny: -30, fx: -44, fy: -36, smile: 1, eye: 0 }],
        [0.8, { nx: 18, fx: -14, smile: 1 }],
        [1, { hip: 26, sx: 1.08, sy: 0.92, smile: 1 }],
      ]);
      p.y = -74 * bell((u - 0.2) / 0.66);
      return p;
    } },

    flip: { d: 0.95, hit: [0.9, 0.55], f: u => {
      const p = keys(u, [
        [0, {}],
        [0.16, { hip: 38, lean: 0.3, aN: -0.9, aF: -1.1 }],
        [0.27, { hip: -6, lean: -0.2, ...UP, sy: 1.1, sx: 0.93 }],
        [0.42, TUCK],
        [0.7, TUCK],
        [0.86, { aN: 1.8, aF: -1.8, nx: 20, fx: -16 }],
        [1, { hip: 32, lean: 0.25, aN: 1.0, aF: -1.0, nx: 22, fx: -18, sx: 1.1, sy: 0.9 }],
      ]);
      p.y = -94 * bell((u - 0.2) / 0.7); p.rot = -PI * 2 * ease(clamp((u - 0.26) / 0.56, 0, 1)); p.smile = 1;
      return p;
    } },

    stomp: { d: 1.0, hits: [[0.2, 0.3], [0.44, 0.45], [0.77, 0.95]], f: u => keys(u, [
      [0, { smile: 0.6 }],
      [0.11, { head: 0.3, hip: 2, nx: 18, ny: -40, aN: -0.6, aF: 0.8, eF: 0.7 }],
      [0.2, { head: 0.3, hip: 12, aN: 0.5, eN: 0.5, aF: -0.5 }],
      [0.35, { head: 0.3, hip: 2, nx: 18, ny: -46, aN: -0.7, aF: 0.9, eF: 0.7 }],
      [0.44, { head: 0.3, hip: 14, aN: 0.5, eN: 0.5, aF: -0.6 }],
      [0.64, { head: 0.22, hip: -4, nx: 20, ny: -66, aN: -1.0, eN: 0.2, aF: 1.4, eF: 0.8, sy: 1.05, sx: 0.96, oh: 1 }],
      [0.77, { head: 0.3, hip: 24, lean: 0.12, nx: 20, aN: 1.0, eN: 0.4, aF: -1.1, sx: 1.09, sy: 0.9, oh: 1 }],
      [0.9, { hip: -2, sy: 1.03, smile: 1 }],
      [1, { smile: 1 }],
    ]) },

    sweep: { d: 1.5, f: u => {
      const go = ease(clamp((u - 0.16) / 0.62, 0, 1)), on = ease(clamp(min(u / 0.16, (1 - u) / 0.14), 0, 1));
      return mix(pose({ smile: 0.8 }), pose({ aN: go < 1 ? -1.3 - 3.68 * go : PI * 2 - 4.98, eN: -0.08, aF: -0.5, eF: -0.3, lean: -0.14 + 0.34 * go, head: -0.24 + 0.46 * go, hip: 5, nx: 20, fx: -18, smile: 1 }), on);
    } },

    tap: { d: 1.5, f: u => {
      const on = ease(clamp(min(u, 1 - u) * 6, 0, 1));
      return mix(pose({}), pose({ aN: -0.55, eN: 1.5, aF: -0.75, eF: 1.55, head: 0.12, hip: 2, nx: 22, ny: -18 * abs(sin(PI * 5 * clamp((u - 0.18) / 0.64, 0, 1))), smile: 0.2 }), on);
    } },

    wrist: { d: 1.5, f: u => mix(pose({}), pose({ aN: 0.35, eN: 2.2, head: 0.34, lean: 0.06, hip: 3, smile: 0.15, eye: u > 0.44 && u < 0.5 ? 0 : 1 }), ease(clamp(min(u, 1 - u) * 5, 0, 1))) },

    hop: { d: 0.6, f: u => keys(u, [
      [0, {}],
      [0.2, { hip: 32, lean: 0.32, aN: -0.8, aF: -1.0 }],
      [0.42, { hip: -4, lean: 0.14, aN: 2.4, eN: 0.2, aF: 2.0, eF: 0.2, nx: 24, ny: -24, fx: -2, fy: -34, sy: 1.07 }],
      [0.82, { lean: -0.06, aN: 1.6, aF: -1.6, nx: 20, ny: 3, fx: -14, fy: 3 }],
      [1, { hip: 28, lean: 0.2, aN: 0.9, aF: -0.9, nx: 20, fx: -16, sx: 1.08, sy: 0.92 }],
    ]) },

    settle: { d: 0.3, f: u => keys(u, [
      [0, { hip: 28, lean: 0.2, aN: 0.9, aF: -0.9, sx: 1.08, sy: 0.92 }],
      [0.55, { hip: -3, sx: 0.98, sy: 1.03 }],
      [1, {}],
    ]) },

    turn: { d: 0.26, f: u => pose({ sx: thin(cos(PI * ease(u))), hip: 8 * bell(u) }) },
  };

  function actor(onHit) {
    const wrap = a => a - PI * 2 * round(a / (PI * 2));
    let list = [], cur = 'idle', t0 = 0, from = pose({}), was = pose({}), then = null, struck = 0;
    const start = (name, now) => { from = Object.assign({}, was, { aN: wrap(was.aN), aF: wrap(was.aF), rot: wrap(was.rot) }); cur = name; t0 = now; struck = 0; };
    const hits = m => m.hits || (m.hit ? [m.hit] : []);
    return {
      get now() { return cur; },
      at(now) { const m = MOVES[cur]; return m.d ? clamp((now - t0) / m.d, 0, 1) : 0; },
      play(names, now, after) { list = [].concat(names); then = after || null; start(list.shift(), now); },
      mirror() { from.sx = -from.sx; was.sx = -was.sx; },
      pose(now) {
        let m = MOVES[cur], t = now - t0;
        while (m.d && t >= m.d) {
          was = m.f(1, m.d);
          for (const h of hits(m).slice(struck)) if (onHit) onHit(h[1]);
          const done = !list.length, after = then;
          start(done ? 'idle' : list.shift(), t0 + m.d);
          if (done && after) { then = null; after(); }
          m = MOVES[cur]; t = now - t0;
        }
        for (const hs = hits(m); struck < hs.length && t >= hs[struck][0] * m.d; struck++) if (onHit) onHit(hs[struck][1]);
        const p = m.f(m.d ? t / m.d : 0, t), k = clamp(t / 0.16, 0, 1);
        return was = k < 1 ? mix(from, p, ease(k)) : p;
      },
    };
  }

  window.Hero = { draw, pose, mix, moves: MOVES, actor };
})();
