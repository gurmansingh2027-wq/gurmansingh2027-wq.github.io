(() => {
  if (!window.Worlds || !window.Kit) return;
  const K = window.Kit, S = window.Stage, { TAU, clamp, lerp, ease, out, back, bell, seg, smooth, hash } = K;
  const C = { green: '#3DDC84', road: '#2FC673', pale: '#5FE39A', win: '#33CB79', ink: '#0E1A14', dk: '#24382D', dk2: '#143925', deep: '#0F7A45', deep2: '#0A5C34', amber: '#F5A524', amber2: '#D98F1B', white: '#F4F3EE', white2: '#DDE3DB', lamp: '#FFE7AE', tail: '#EC4A4F', blue: '#2B5CE8', blue2: '#1D43B4' };
  const SK = ['#B4774B', '#8E5836', '#C98F62'], SK2 = ['#9A6239', '#744528', '#AE774C'];

  const paths = new Map(), P = d => { let p = paths.get(d); if (!p) paths.set(d, p = new Path2D(d)); return p; };
  const fill = (c, col, d) => { c.fillStyle = col; c.fill(P(d)); };
  const line = (c, col, w, d, cap = 'round') => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = 'round'; c.stroke(P(d)); };
  const dot = (c, col, x, y, r, r2) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0, r), Math.max(0, r2 || r), 0, 0, TAU); c.fill(); };
  const rect = (c, col, x, y, w, h, r) => { c.fillStyle = col; if (r) { K.box(c, x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h); };
  function soft(c, p) {
    const n = p.length, T = p.map((b, i) => {
      const a = p[(i + n - 1) % n], d = p[(i + 1) % n]; if (b[2]) return null;
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(d[0] - b[0], d[1] - b[1]) || 1, x = (b[0] - a[0]) / l1 * l2 + (d[0] - b[0]) / l2 * l1, y = (b[1] - a[1]) / l1 * l2 + (d[1] - b[1]) / l2 * l1, m = Math.hypot(x, y) || 1; return [x / m, y / m];
    });
    c.moveTo(p[0][0], p[0][1]);
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = d * 0.35, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], s = T[i] || u, e = T[(i + 1) % n] || u; c.bezierCurveTo(a[0] + s[0] * m, a[1] + s[1] * m, b[0] - e[0] * m, b[1] - e[1] * m, b[0], b[1]); }
    c.closePath();
  }
  const blob = (c, col, p) => { c.beginPath(); soft(c, p); c.fillStyle = col; c.fill(); }, inside = (c, p, f) => { c.save(); c.beginPath(); soft(c, p); c.clip(); f(); c.restore(); };
  function fold(c, col, p, w) { const n = p.length, A = [], B = []; for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], d = p[Math.min(n - 1, i + 1)], x = d[0] - a[0], y = d[1] - a[1], m = Math.hypot(x, y) || 1, e = i === 0 || i === n - 1 ? 1 : 0, k = e ? 0.1 : Math.sin(Math.PI * i / (n - 1)) * w / 2; A.push([p[i][0] + y / m * k, p[i][1] - x / m * k, e]); B.unshift([p[i][0] - y / m * k, p[i][1] + x / m * k, e]); } blob(c, col, A.concat(B)); }
  function taper(c, a, b, r1, r2) { const g = Math.atan2(b[1] - a[1], b[0] - a[0]), q = Math.acos(clamp((r1 - r2) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), -1, 1)); c.moveTo(a[0] + Math.cos(g + q) * r1, a[1] + Math.sin(g + q) * r1); c.arc(a[0], a[1], r1, g + q, g - q + TAU); c.lineTo(b[0] + Math.cos(g - q) * r2, b[1] + Math.sin(g - q) * r2); c.arc(b[0], b[1], r2, g - q, g + q); c.closePath(); }
  const limb = (c, col, a, b, d, ra, rb, rd) => { c.fillStyle = col; c.beginPath(); taper(c, a, b, ra, rb); taper(c, b, d, rb, rd); c.fill(); };

  const GY = 1115, MID = 435, R = 125;
  const on = (c, x, gy, k, f) => { c.save(); c.translate(x, gy); c.scale(k, k); c.translate(-MID, -GY); f(); c.restore(); };
  const PAL = {
    amber: { b: C.amber, d: C.amber2, s: '#FFC055', pipe: 1 }, white: { b: C.white, d: C.white2, s: '#FFFFFF', pipe: 1 },
    green: { b: C.deep, d: C.deep2, s: C.white, f: C.white, fd: C.white2 }, mint: { b: C.white, d: C.white2, s: C.green }, far: { b: C.deep, d: C.deep2, s: C.deep }, job: { b: '#2B5CE8', d: '#1D43B4', s: '#DCE1E6', f: '#DCE1E6', fd: '#AEB7C0' }, work: { b: '#DCE1E6', d: '#AEB7C0', s: '#2B5CE8', f: '#F4F3EE', fd: '#C3CAD1' }, ink: { b: C.dk, d: C.ink, s: C.green },
    dusk: { b: '#3A2F2A', d: '#2F2622', s: '#4A3D36', pipe: 1 },
  };
  let rubber = C.ink, rim = C.white2, glow = C.lamp;
  function wheel(c, x, a, y = 990, r = R) {
    c.save(); c.translate(x, y); c.scale(r / R, r / R); dot(c, rubber, 0, 0, R); dot(c, rim, 0, 0, 84); c.rotate(a);
    for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.fillStyle = C.ink; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-6, -88); c.lineTo(6, -88); c.lineTo(10, 0); c.fill(); }
    dot(c, C.ink, 0, 0, 25); dot(c, rim, 0, 0, 9); c.restore();
  }
  function wheels(c, a) { line(c, rubber, 30, 'M95 990 L330 1002'); wheel(c, 95, a); wheel(c, 775, a); line(c, C.dk, 26, 'M716 760 L775 990'); }
  function body(c, name) {
    const p = PAL[name] || PAL.green;
    if (p.pipe) { line(c, C.dk, 26, 'M330 1012 L170 1030'); rect(c, C.dk, -62, 1000, 236, 52, 26); rect(c, '#8C938D', -44, 1010, 150, 12, 6); }
    fill(c, rubber, 'M-44 676 C-56 628 -14 606 60 610 L250 626 C330 632 420 646 450 676 L450 704 L-34 704 Z');
    fill(c, p.b, 'M-70 760 C-78 700 -36 672 40 672 L424 676 C470 692 480 742 472 802 C464 880 480 940 522 976 L640 976 L640 1034 L404 1034 C330 1034 272 1012 252 960 C228 882 168 840 95 840 C38 840 -8 866 -30 910 C-54 872 -66 816 -70 760 Z');
    fill(c, p.d, 'M250 954 C330 942 398 890 418 776 C424 744 446 730 470 738 C478 762 474 790 472 802 C464 880 480 940 522 976 L640 976 L640 1034 L404 1034 C330 1034 268 1006 250 954 Z');
    line(c, p.s, 15, 'M20 752 C120 734 250 736 352 752');
    fill(c, C.tail, 'M-72 752 C-73 716 -58 696 -38 686 L-16 690 C-26 716 -30 736 -30 760 L-70 766 Z');
    line(c, C.dk, 18, 'M436 978 L600 978', 'butt');
    fill(c, p.fd || p.d, 'M626 520 C612 660 612 830 574 976 L574 1034 L684 1034 C700 960 700 700 690 520 Z');
    fill(c, p.f || p.b, 'M650 520 C642 660 646 860 612 1034 L690 1034 C752 968 770 810 742 664 C732 612 722 560 718 520 Z');
    fill(c, p.f || p.b, 'M640 972 C646 888 702 838 778 838 C864 838 922 890 932 962 C904 930 850 908 792 908 C736 908 700 936 690 990 Z');
    line(c, rubber, 13, 'M664 452 C668 420 654 380 640 350'); c.save(); c.translate(628, 332); c.rotate(-0.28); dot(c, rubber, 0, 0, 42, 27); c.restore();
    line(c, rubber, 30, 'M536 490 L660 502'); line(c, '#C6CDC6', 9, 'M644 528 C610 540 580 536 548 540');
    fill(c, rubber, 'M632 470 C632 446 652 440 676 440 L728 444 C762 450 774 474 774 500 C774 532 754 552 722 552 L664 552 C640 550 632 534 632 512 Z');
    fill(c, glow, 'M736 446 C764 452 775 474 775 500 C775 528 760 548 734 551 Z');
  }

  const SKIN = { t: '#D79B6B', s: '#C88B5B', d: '#A9703F' };
  function gripHand(c, k) {
    blob(c, k.s, [[552, 483, 1], [578, 486], [598, 498], [611, 516], [616, 533], [611, 547], [598, 552], [586, 546], [584, 530], [566, 512], [544, 506, 1]]);
    blob(c, k.t, [[549, 483, 1], [570, 484], [588, 494], [601, 510], [607, 528], [604, 543], [592, 551], [577, 549], [566, 541], [568, 533], [579, 529], [574, 519], [561, 514], [538, 514, 1]]);
    fold(c, k.s, [[590, 499], [599, 513], [602, 529]], 3.6);
    dot(c, rubber, 548, 521, 17); dot(c, rubber === C.ink ? C.dk : '#221C19', 548, 521, 10.5); dot(c, rubber, 548, 521, 4);
  }
  const TILT = -0.085, tilted = (c, f, more = 0) => { c.save(); c.translate(200, 640); c.rotate(TILT + more); c.translate(-200, -640); const r = f(); c.restore(); return r; };
  function openHand(c, x, y, a, k) {
    c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = k.t; c.lineCap = 'round'; c.beginPath(); c.lineWidth = 16; for (const [u, v, w, z] of [[-17, -20, -27, -54], [-6, -26, -9, -66], [7, -26, 10, -64], [18, -20, 27, -52]]) { c.moveTo(u, v); c.lineTo(w, z); } c.stroke(); c.beginPath(); c.lineWidth = 17; c.moveTo(-16, 6); c.lineTo(-40, -18); c.stroke(); dot(c, k.t, 0, -6, 28, 30); c.restore();
  }

  function rider(c, o) {
    const sk = o.sk || SK[o.skin || 0], sk2 = o.sk2 || SK2[o.skin || 0], top = o.top || C.dk, top2 = o.top2 || C.ink, leg = o.leg || C.ink, leg2 = o.leg2 || '#09110D', shoe = o.shoe || C.ink, up = o.up || 0, sc = o.sc || 1, tuck = (1 - sc) * 0.95;
    if (tuck) o = Object.assign({}, o, { lean: (o.lean || 0) + tuck, nod: (o.nod || 0) - tuck });
    c.save(); if (o.seat) c.translate(o.seat, -6);
    if (!o.pill) { limb(c, leg2, [220, 650], [480, 700], [468, 912], 46, 43, 35); fill(c, C.ink, 'M432 906 L518 906 C552 918 580 938 584 966 L432 966 Z'); }
    c.save(); c.translate(180, 640); c.rotate((o.lean || 0)); c.scale(sc, sc); c.translate(-180, -640);
    if (o.pill) limb(c, top2, [214, 372], [296, 470], [372, 520], 36, 32, 26);
    line(c, sk2, 62, 'M200 372 L226 270', 'butt');
    fill(c, top, 'M58 662 C42 540 66 418 128 340 C156 304 252 298 280 338 C306 388 286 520 306 662 Z');
    if (o.vest) fill(c, o.vest, 'M58 662 C42 540 66 418 128 340 C140 324 162 316 186 313 C196 420 180 540 190 662 Z');
    head(c, o, sk, sk2);
    c.restore();
    limb(c, leg, [176, 656], [440, 706], [422, 914], 52, 48, 38); fill(c, shoe, 'M374 900 L468 900 C506 914 536 938 540 972 L374 972 Z'); if (o.sole) rect(c, o.sole, 374, 960, 168, 14, 6);
    const ln = o.lean || 0, sx = 180 + (28 * Math.cos(ln) + 266 * Math.sin(ln)) * sc, sy = 640 - (266 * Math.cos(ln) - 28 * Math.sin(ln)) * sc, sleeve = o.arm || top2, hk = { t: sk, s: sk2, d: sk2 };
    if (o.pill) { limb(c, sleeve, [sx, sy], [262, 498], [340, 520], 39, 33, 27); dot(c, sk, 352, 522, 27); }
    else if (up < 0.12) { const g = [530 + (o.reach || 0), 474]; c.save(); c.translate(o.reach || 0, 0); tilted(c, () => gripHand(c, hk)); c.restore(); limb(c, sleeve, [sx, sy], [336, 480], g, 40, 34, 25); }
    else { const e = [lerp(336, 372, up), lerp(480, 312, up)], w = [lerp(500, 432, up), lerp(474, 128, up)]; openHand(c, w[0] + 4 * up, w[1] - 26 * up, lerp(1.4, 0.12, up), hk); limb(c, sleeve, [sx, sy], e, w, 40, 34, 26); }
    c.restore();
  }
  function head(c, o, sk, sk2) {
    const m = o.mood === undefined ? 0.4 : o.mood; c.save(); c.translate(232, 300); c.rotate(o.nod || 0); c.scale(o.face || 1, 1); c.translate(-232, -300);
    if (o.hair === 'w') { line(c, '#17120F', 40, 'M150 230 C96 300 110 400 92 480'); dot(c, o.tie || C.green, 92, 486, 20); }
    fill(c, sk, 'M196 140 L346 140 C352 160 352 176 354 188 C366 204 378 216 380 228 C378 240 364 242 356 242 C358 262 354 284 336 296 C300 308 236 300 210 270 Z');
    c.strokeStyle = '#17120F'; c.lineWidth = 9; c.lineCap = 'round'; const my = 268;
    if (o.talk) { c.fillStyle = '#5A1F1C'; c.beginPath(); c.ellipse(332, my, 14, 6 + 8 * Math.abs(Math.sin(o.t * 11)), 0, 0, TAU); c.fill(); }
    else { c.strokeStyle = o.lip || '#5A1F1C'; c.beginPath(); c.moveTo(312, my - m * 3); c.quadraticCurveTo(330, my + m * 13, 350, my - m * 7); c.stroke(); }
    if (o.hair === 'm') fill(c, '#17120F', 'M302 254 C310 236 340 232 360 242 C366 250 362 256 354 254 C336 250 320 258 302 254 Z');
    c.strokeStyle = '#17120F'; c.lineWidth = 9; c.beginPath(); c.moveTo(302, 172 + m * -4 + (m < 0 ? 4 : 0)); c.lineTo(338, 170 - (m < 0 ? 8 : 0)); c.stroke();
    if (o.shut) { c.beginPath(); c.moveTo(308, 200); c.quadraticCurveTo(322, 207, 334, 200); c.stroke(); } else { dot(c, o.eye || '#FFFFFF', 322, 198, 13, 14); dot(c, '#17120F', 326 + (o.ex || 0) * 4, 199 + (o.ey || 0) * 5, 8.5); }
    const h = o.helm || C.white; fill(c, h, 'M124 214 C112 112 176 58 252 60 C326 62 364 104 362 158 L300 158 C268 160 254 178 252 214 C250 250 244 276 226 292 C176 296 130 268 124 214 Z');
    c.save(); c.globalAlpha *= 0.13; fill(c, '#000', 'M124 214 C120 180 124 150 136 126 C150 200 180 250 236 280 L226 292 C176 296 130 268 124 214 Z'); c.restore();
    fill(c, C.ink, 'M262 96 C310 90 356 108 378 150 L366 162 L292 160 C268 148 258 122 262 96 Z'); dot(c, rim, 236, 170, 11);
    c.restore();
  }

  const J = { a: '#6A7180', t: '#585E6B', s: '#4A505C', d: '#40454F', line: '#343943' }, TR = { t: '#D2BA8C', s: '#BBA172' }, WRAP = { t: '#8E8C86', m: '#807E78', d: '#66645F', l: '#A5A39C', p: '#1B191C' };
  const M = {
    body: [[143, 170, 1], [128, 186], [108, 195], [84, 211], [62, 240], [44, 278], [29, 320], [19, 366], [14, 412], [11, 470], [9, 536], [12, 566], [24, 592], [42, 614], [60, 625], [78, 631, 1], [140, 627], [200, 611], [250, 595], [305, 580, 1], [299, 556], [293, 534], [282, 516], [264, 506], [246, 496], [245, 470], [252, 440], [256, 380], [250, 330], [238, 298], [224, 270], [216, 250, 1]],
    hem: [[12, 562, 1], [58, 582], [128, 586], [200, 572], [260, 560], [299, 553, 1], [305, 580, 1], [250, 595], [200, 611], [140, 627], [78, 631, 1], [48, 619], [24, 592]],
    leg: [[74, 622, 1], [120, 600], [304, 578, 1], [322, 577], [350, 583], [400, 598], [430, 613], [449, 637], [457, 664], [454, 694], [447, 734], [440, 774], [435, 826], [431, 884, 1], [412, 893], [388, 895], [360, 890], [331, 876, 1], [337, 842], [340, 790], [345, 738], [353, 694, 1], [320, 691], [270, 688], [215, 680], [160, 666], [112, 648]],
    arm: [[157, 225, 1], [186, 234], [214, 262], [246, 310], [262, 334], [300, 357], [346, 379], [384, 402], [424, 421], [466, 440], [500, 452], [517, 466, 1], [514, 490], [504, 520, 1], [470, 527], [424, 522], [376, 509], [330, 492], [284, 472], [236, 446], [186, 420], [142, 394], [108, 368], [92, 336], [88, 300], [97, 260], [122, 236]],
    shoe: [[320, 882], [309, 899], [303, 918], [299, 938, 1], [340, 954], [390, 970], [440, 982], [492, 984, 1], [488, 965], [473, 953], [452, 942], [436, 930], [424, 913], [411, 896, 1], [396, 903], [384, 914], [362, 917], [342, 909], [330, 894]],
    cuff: [[514, 462, 1], [536, 472], [557, 485, 1], [552, 502], [541, 517, 1], [522, 521], [502, 524, 1], [510, 494]],
  };
  function drawnMe(c, t, o = {}) {
    const ln = (o.lean || 0) + 0.004 * Math.sin(t * 1.9), turn = (p, k) => { const a = ln * k, x = p[0] - 170, y = p[1] - 616; return [170 + x * Math.cos(a) - y * Math.sin(a), 616 + x * Math.sin(a) + y * Math.cos(a), p[2]]; };
    const ft = o.foot || 0, H0 = [185, 640], K0 = [404, 652], A0 = [382, 884], A1 = [lerp(A0[0], 318, ft) + 34 * bell(ft), lerp(A0[1], 1034, ft)], l1 = 219.3, l2 = 233, dx = A1[0] - H0[0], dy = A1[1] - H0[1], ds = Math.min(l1 + l2 - 1, Math.hypot(dx, dy)), al = (l1 * l1 - l2 * l2 + ds * ds) / (2 * ds), he = Math.sqrt(Math.max(0, l1 * l1 - al * al)), K1 = [H0[0] + dx / ds * al + dy / ds * he, H0[1] + dy / ds * al - dx / ds * he], a1 = Math.atan2(K1[1] - H0[1], K1[0] - H0[0]) - Math.atan2(K0[1] - H0[1], K0[0] - H0[0]), a2 = Math.atan2(A1[1] - K1[1], A1[0] - K1[0]) - Math.atan2(A0[1] - K0[1], A0[0] - K0[0]);
    const spin = (p, o0, o1, a) => { const x = p[0] - o0[0], y = p[1] - o0[1]; return [o1[0] + x * Math.cos(a) - y * Math.sin(a), o1[1] + x * Math.sin(a) + y * Math.cos(a)]; }, lg = p => { if (!ft) return p; const w = smooth(seg((p[0] - K0[0]) * 0.652 + (p[1] - K0[1]) * 0.757, -46, 46)), a = spin(p, H0, H0, a1), b = spin(p, K0, K1, a2); return [lerp(a[0], b[0], w), lerp(a[1], b[1], w), p[2]]; }, sh = p => ft ? spin(p, A0, A1, -0.15 * ft).concat(p[2] || 0) : p, Lg = l => l.map(lg), Sh = l => l.map(sh);
    const up = p => turn(p, clamp((600 - p[1]) / 220, 0, 1)), ar = p => turn(p, clamp((600 - p[1]) / 220, 0, 1) * clamp((500 - p[0]) / 250, 0, 1)), U = l => l.map(up), V = l => l.map(ar);
    if (ft) { blob(c, '#A9ACA6', M.shoe); blob(c, '#8F7B53', M.leg); blob(c, '#A48F63', [[72, 622, 1], [304, 578, 1], [350, 583], [430, 613], [449, 637], [440, 676], [404, 690], [353, 694, 1], [215, 680], [112, 648]]); }
    const shoe = Sh(M.shoe), leg = Lg(M.leg); blob(c, '#7C8086', Sh([[326, 866, 1], [424, 878, 1], [420, 912], [384, 926], [338, 922], [312, 896]])); blob(c, '#F6F3EA', shoe);
    inside(c, shoe, () => { blob(c, '#A5703C', Sh([[322, 878, 1], [300, 896, 1], [298, 912, 1], [320, 915, 1], [327, 902], [332, 890, 1]])); blob(c, '#CDCCC2', Sh([[290, 918, 1], [322, 924], [340, 938], [350, 962, 1], [290, 950, 1]])); blob(c, '#CDCCC2', Sh([[396, 976, 1], [408, 962], [426, 957], [452, 962], [476, 957], [500, 950, 1], [500, 992, 1], [400, 992, 1]])); blob(c, '#A5703C', Sh([[386, 908, 1], [414, 928, 1], [408, 938, 1], [378, 920, 1]])); });
    for (const [x, y] of [[393, 908], [404, 917], [415, 927], [425, 937]]) fold(c, '#1B191C', Sh([[x - 7, y + 6], [x + 4, y - 3], [x + 14, y - 8]]), 7);
    blob(c, '#E6E4D2', Sh([[300, 934, 1], [298, 944], [330, 957], [370, 969], [396, 978], [440, 990], [466, 996], [486, 994], [493, 981, 1], [466, 984], [440, 979], [396, 966], [340, 948]]));
    blob(c, TR.t, leg);
    inside(c, leg, () => {
      blob(c, TR.s, Lg([[60, 622, 1], [130, 632], [200, 651], [270, 665], [330, 673], [380, 670], [420, 652], [448, 628, 1], [436, 656], [404, 682], [352, 698, 1], [340, 710, 1], [60, 710, 1]]));
      blob(c, TR.s, Lg([[470, 652, 1], [450, 676], [432, 704], [422, 740], [416, 790], [412, 840], [410, 900, 1], [470, 900, 1]]));
      fold(c, TR.s, Lg([[346, 712], [374, 722], [404, 717], [428, 700]]), 6); fold(c, TR.s, Lg([[334, 862], [362, 874], [390, 878], [412, 876]]), 4);
    });
    blob(c, J.d, U([[150, 158, 1], [130, 188, 1], [150, 232, 1], [206, 252, 1], [200, 200, 1]])); blob(c, SKIN.s, U([[158, 176, 1], [236, 200, 1], [231, 228], [224, 240], [217, 251, 1], [200, 252, 1], [148, 226, 1]]));
    { const h = up([196, 214]); c.save(); c.translate(h[0], h[1]); c.rotate(ln * 0.7 + (o.nod || 0) + 0.012 * Math.sin(t * 1.3)); c.translate(24, -94); c.rotate(0.15); c.scale(1.3, 1.3); K.poly(c, [[-90, -110], [90, -110], [90, 40], [58, 56], [50.6, 67.4], [44.6, 76.4], [35, 83], [21, 85.2], [8, 84.4], [6, 100], [-90, 100]]); c.clip();  Gurman.head(c, Object.assign({}, Gurman.pose({}), { look: 0.86, ex: 0.2, ey: 0, smile: 0.8 }, o.face), { turban: WRAP }); c.restore(); }
    const bd = U(M.body), hem = U(M.hem); blob(c, J.t, bd);
    inside(c, bd, () => {
      blob(c, J.s, U([[262, 240, 1], [200, 262], [214, 340], [222, 420], [214, 480], [226, 530], [256, 566], [270, 600, 1], [340, 600, 1], [340, 240, 1]]));
      fold(c, J.s, U([[6, 516], [40, 544], [84, 556], [136, 546]]), 8); fold(c, J.s, U([[8, 430], [38, 462], [78, 476], [124, 468]]), 8); fold(c, J.line, U([[170, 562], [172, 534], [186, 508], [206, 494]]), 5);
      blob(c, J.d, hem); inside(c, hem, () => { c.strokeStyle = J.line; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 20; i++) { const x = 24 + i * 14.6; c.moveTo(x + 6, 540); c.lineTo(x - 5, 640); } c.stroke(); });
    });
    blob(c, J.s, U([[143, 164, 1], [132, 184], [122, 193, 1], [150, 206], [180, 234], [206, 266], [226, 288, 1], [222, 266], [217, 248, 1], [204, 232], [180, 204], [160, 180]]));
    gripHand(c, SKIN); const arm = V(M.arm); blob(c, J.a, arm);
    inside(c, arm, () => {
      blob(c, J.t, V([[70, 322, 1], [112, 366], [160, 394], [226, 421], [290, 449], [352, 472], [420, 487], [480, 488], [520, 478, 1], [530, 560, 1], [400, 570, 1], [200, 500, 1], [60, 420, 1]]));
      fold(c, J.t, V([[250, 318], [280, 356], [322, 382], [368, 392]]), 9); fold(c, J.t, V([[318, 356], [340, 378], [372, 388], [402, 390]]), 5);
      fold(c, J.s, V([[330, 462], [380, 480], [430, 480], [470, 464]]), 6); fold(c, J.t, V([[478, 436], [470, 460], [450, 478]]), 7); fold(c, J.t, V([[168, 217], [119, 235], [91, 277], [87, 340]]), 8);
    });
    blob(c, J.d, M.cuff); inside(c, M.cuff, () => { c.strokeStyle = J.line; c.lineWidth = 2.4; c.beginPath(); for (let i = 1; i < 5; i++) { const u = i / 5; c.moveTo(514 + 43 * u, 463 + 22 * u); c.quadraticCurveTo(511 + 42 * u, 494 + 12 * u, 502 + 39 * u, 524 - 6 * u); } c.stroke(); });
  }
  const photoMe = (c, lean) => tilted(c, () => K.photo(c, 'me-ride.webp', 326.5, 1000, 1000), lean || 0);
  function scooter(c, x, gy, k, name, who, a, pitch = 0, y = 0, over) {
    on(c, x, gy, k, () => { wheels(c, a); c.translate(435, 1000 + y); c.rotate(pitch); c.translate(-435, -1000); if (over && over.under) over.under(c); body(c, name); if (who) who(c); if (over && over.top) over.top(c); });
  }
  function bigBox(c, f) { line(c, C.ink, 26, 'M-262 664 L60 664'); line(c, C.ink, 16, 'M-60 670 L-20 740'); rect(c, C.blue2, -304, 292, 352, 364, 30); rect(c, C.blue, -304, 292, 352, 346, 30); rect(c, '#DCE1E6', -304, 292, 352, 62, 26); rect(c, '#DCE1E6', -304, 322, 352, 32); rect(c, '#AEB7C0', -304, 350, 352, 8); rect(c, '#AEB7C0', -170, 272, 84, 26, 10); K.type(c, 'New', -128, 354 + f * 0.92, f, { align: 'center', col: C.white }); K.type(c, 'brand', -128, 354 + f * 1.86, f, { align: 'center', col: C.white }); }

  const tree = (c, x, y, h, col = C.win) => { rect(c, col, x - h * 0.035, y - h * 0.5, h * 0.07, h * 0.5); dot(c, col, x, y - h * 0.68, h * 0.27, h * 0.32); };
  const palm = (c, x, y, h, col = C.win) => { c.strokeStyle = col; c.lineWidth = h * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * 0.02, y - h * 0.5, x + h * 0.09, y - h * 0.84); c.stroke(); c.fillStyle = col; for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.46; c.save(); c.translate(x + h * 0.09, y - h * 0.84); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(h * 0.2, -h * 0.13, h * 0.36, h * 0.07); c.quadraticCurveTo(h * 0.17, -h * 0.02, 0, 0); c.fill(); c.restore(); } };
  function house(c, x, y, w, i) { const h = w * 0.52, r = w * 0.3; rect(c, C.pale, x, y - h, w, h); K.poly(c, [[x - w * 0.1, y - h], [x + w * 0.5, y - h - r], [x + w * 1.1, y - h]]); c.fillStyle = C.win; c.fill(); rect(c, C.win, x + w * (i % 2 ? 0.62 : 0.16), y - h * 0.6, w * 0.2, h * 0.6); rect(c, C.win, x + w * (i % 2 ? 0.16 : 0.56), y - h * 0.62, w * 0.24, h * 0.26); }
  function block(c, x, y, w, h, i, lit) { if (!lit) rect(c, C.pale, x, y - h, w, h); if (!lit && i % 3 === 0) rect(c, C.pale, x + w * 0.62, y - h - w * 0.24, w * 0.2, w * 0.26); const n = w > 74 ? 4 : 3, g = w / (n * 1.62 + 0.62), q = g * 0.94; for (let r = 0; r * q * 1.9 < h - q * 2; r++) for (let j = 0; j < n; j++) { const on = lit && hash(i * 31 + r * 7 + j * 3) > 0.72; if (lit && !on) continue; rect(c, lit ? C.lamp : C.win, x + g * 0.62 + j * g * 1.62, y - h + q * 0.9 + r * q * 1.9, g, q); } }
  const cloud = (c, x, y, w) => { c.fillStyle = C.pale; K.box(c, x, y, w, w * 0.17, w); c.fill(); K.box(c, x + w * 0.16, y - w * 0.1, w * 0.46, w * 0.24, w); c.fill(); };

  const MARK = ['M176.7 15.2C176.7 15.5 176.5 15.7 176.2 15.7H141.8C141.5 15.7 141.3 15.5 141.3 15.2V0.8C141.3 0.5 141.1 0.3 140.8 0.3H131.2C130.9 0.3 130.7 0.5 130.7 0.8V39.5C130.7 39.8 130.9 40 131.2 40H140.8C141.1 40 141.3 39.8 141.3 39.5V24.5C141.3 24.2 141.5 24 141.8 24H176.2C176.5 24 176.7 24.2 176.7 24.5V39.5C176.7 39.8 176.9 40 177.2 40H186.8C187.1 40 187.3 39.8 187.3 39.5V0.8C187.3 0.5 187.1 0.3 186.8 0.3H177.2C176.9 0.3 176.7 0.5 176.7 0.8V15.2Z',
    'M212.9 31.8V24.3C212.9 24 213.1 23.8 213.4 23.8H234.1C234.4 23.8 234.6 23.6 234.6 23.3V16.3C234.6 16 234.4 15.8 234.1 15.8H213.4C213.1 15.8 212.9 15.6 212.9 15.3V8.6C212.9 8.3 213.1 8.1 213.4 8.1H244.2C244.5 8.1 244.7 7.9 244.7 7.6V0.8C244.7 0.5 244.5 0.3 244.2 0.3H212.9H202.8C202.5 0.3 202.3 0.5 202.3 0.8V39.5C202.3 39.8 202.5 40 202.8 40H212.9H245.7C246 40 246.2 39.8 246.2 39.5V32.8C246.2 32.5 246 32.3 245.7 32.3H213.4C213.1 32.2 212.9 32.1 212.9 31.8Z',
    'M118.6 0.8C118.6 0.5 118.4 0.3 118.1 0.3H95.6H84.9H62.4C62.1 0.3 61.9 0.5 61.9 0.8V7.9C61.9 8.2 62.1 8.4 62.4 8.4H84.4C84.7 8.4 84.9 8.6 84.9 8.9V39.5C84.9 39.8 85.1 40 85.4 40H95C95.3 40 95.5 39.8 95.5 39.5V8.9C95.5 8.6 95.7 8.4 96 8.4H118C118.3 8.4 118.5 8.2 118.5 7.9V0.8H118.6Z',
    'M51.4 40H61.7C62.1 40 62.4 39.5 62.1 39.2L36.7 0.5C36.6 0.4 36.4 0.3 36.3 0.3H26.4C26.2 0.3 26.1 0.4 26 0.5L0.2 39.2C-0 39.5 0.2 40 0.6 40H10.7C10.9 40 11 39.9 11.1 39.8L16 32.3C16.1 32.2 16.3 32.1 16.4 32.1H45.6C45.8 32.1 45.9 32.2 46 32.3L50.9 39.8C51.1 39.9 51.2 40 51.4 40ZM22.1 23L30.7 9.8C30.9 9.5 31.4 9.5 31.6 9.8L40.1 23C40.3 23.3 40.1 23.8 39.7 23.8H22.5C22.1 23.8 21.9 23.4 22.1 23Z',
    'M309.3 25.5C312.9 23 315.3 18.8 315.2 14C315.1 6.3 308.6 0.2 300.9 0.2H270.4H260.3C260 0.2 259.8 0.4 259.8 0.7V28V39.5C259.8 39.8 260 40 260.3 40H269.9C270.2 40 270.4 39.8 270.4 39.5V28.5C270.4 28.2 270.6 28 270.9 28H298.8C299 28 299.1 28.1 299.2 28.2L307.1 39.8C307.2 39.9 307.4 40 307.5 40H317.4C317.8 40 318.1 39.5 317.8 39.2L308.9 26.2C309 26 309 25.7 309.3 25.5ZM299.4 19.7H274.8C271.7 19.7 269 17.3 269 14.3C268.9 11.1 271.5 8.5 274.6 8.5H299.2C302.3 8.5 305 10.9 305 13.9C305.1 17.1 302.6 19.7 299.4 19.7Z'];
  function wordmark(c, x, y, w, col) { if (typeof Logos !== 'undefined' && Logos.names) { Logos.draw(c, 'ather', x, y, w * 40 / 318, col); return; }  c.save(); c.translate(x, y); c.scale(w / 318, w / 318); MARK.forEach(d => fill(c, col, d)); c.restore(); }

  const CW = 1200, CG = 562, CH = 675, COVER = 'report-cover.webp';
  function coverTown(c) {
    const roof = (a, y, m, t, b) => { K.poly(c, [[a, y], [m, t], [b, y]]); c.fillStyle = C.win; c.fill(); };
    rect(c, C.pale, 38, 499, 104, 63); roof(28, 500, 85, 460, 152); rect(c, C.win, 75, 527, 24, 35); rect(c, C.pale, 168, 487, 84, 75); roof(156, 488, 210, 453, 262); rect(c, C.win, 201, 532, 18, 30);
    dot(c, C.win, 136, 512, 22, 26); rect(c, C.win, 133, 530, 6, 32); rect(c, C.pale, 300, 501, 100, 61); roof(290, 502, 350, 461, 412); rect(c, C.win, 340, 529, 22, 33); dot(c, C.win, 441, 498, 24, 34); rect(c, C.win, 436, 520, 7, 42);
    rect(c, C.pale, 475, 493, 88, 69); roof(462, 494, 516, 455, 573); rect(c, C.win, 510, 525, 19, 37); rect(c, C.pale, 600, 481, 110, 81); roof(590, 482, 650, 444, 722); rect(c, C.win, 632, 517, 16, 45); rect(c, C.win, 709, 520, 7, 42);
    for (const [x, y, w, xs, g, q, y0, st] of [[738, 356, 75, [748, 770, 791], 11, 14, 369, 27.6], [825, 406, 56, [836, 859], 11, 14, 420, 28.4], [1010, 374, 58, [1013, 1041], 14, 14, 389, 28], [894, 305, 94, [907, 934, 961], 13, 14, 321, 30], [1081, 337, 94, [1095, 1122, 1148], 13, 14, 352, 30]]) { rect(c, C.pale, x, y, w, CG - y); for (let yy = y0; yy < CG - 22; yy += st) for (const xx of xs) rect(c, C.win, xx, yy, g, q); }
  }
  function lightBike(c, a) {
    line(c, C.ink, 24, 'M95 1009 L430 950'); wheel(c, 95, a, 1009, 106); wheel(c, 703, a, 1009, 106); line(c, C.dk, 18, 'M-24 960 C-10 870 190 850 214 950'); line(c, C.dk, 18, 'M584 950 C606 850 806 870 822 960');
    line(c, C.ink, 40, 'M286 938 L560 938'); line(c, C.ink, 26, 'M230 700 L230 800', 'butt'); rect(c, C.white, 193, 775, 134, 152, 22); line(c, '#8C938D', 9, 'M224 812 L298 812'); line(c, '#8C938D', 9, 'M224 848 L298 848');
    line(c, C.ink, 44, 'M180 716 L300 716'); line(c, C.ink, 20, 'M-45 755 L200 755'); line(c, C.ink, 15, 'M6 760 L78 930'); rect(c, C.amber, -76, 532, 236, 206, 22); rect(c, C.amber2, -76, 592, 236, 9); rect(c, C.amber2, 12, 580, 56, 34, 8);
    line(c, C.ink, 20, 'M628 672 L703 1009'); line(c, C.ink, 46, 'M584 596 C602 740 570 850 536 930'); line(c, C.ink, 22, 'M520 500 L566 506 L592 610'); dot(c, C.ink, 632, 638, 34); dot(c, C.lamp, 642, 638, 22);
  }
  function motorcycle(c, a) {
    line(c, C.ink, 22, 'M95 979 L350 944'); wheel(c, 95, a, 979, 136); line(c, '#8C938D', 18, 'M214 758 L140 930'); line(c, C.ink, 20, 'M286 726 L330 946 L584 946 L660 640'); rect(c, C.amber, 342, 770, 234, 178, 18); for (const x of [392, 456, 520]) line(c, C.amber2, 12, `M${x} 804 L${x} 916`);
    wheel(c, 818, a, 979, 136); line(c, C.ink, 24, 'M690 574 L788 840 L818 979'); line(c, '#AEB7B0', 22, 'M684 832 C780 780 860 800 914 864', 'butt'); fill(c, C.white, 'M20 706 L92 682 L290 726 L286 752 L120 748 Z'); fill(c, C.tail, 'M-10 694 L34 700 L46 722 Z');
    fill(c, C.white, 'M371 702 C420 640 470 608 540 606 C610 604 660 620 676 654 C650 720 600 752 540 756 L371 756 Z'); fill(c, C.ink, 'M80 680 C84 652 110 640 150 642 L344 666 C372 674 376 700 352 712 L262 712 C196 706 150 688 80 680 Z');
    line(c, C.ink, 22, 'M548 498 L650 508 L704 600'); fill(c, C.ink, 'M690 586 L752 582 L752 676 L716 676 Z'); fill(c, C.lamp, 'M744 582 C784 590 794 616 790 638 C786 660 770 674 744 676 Z');
  }
  const FOUR = [
    { x: 195, v: 1.0, d: (c, a, sc) => { wheels(c, a); body(c, 'white'); rider(c, { sc, top: C.amber, top2: C.amber2, leg: C.dk, helm: C.dk, pill: 1, seat: -118, mood: 0.8, skin: 1 }); rider(c, { sc, top: C.dk, top2: C.dk2, leg: C.dk, leg2: C.ink, helm: C.amber, mood: 0.9 }); } },
    { x: 480, v: 0.92, d: (c, a, sc) => { lightBike(c, a); rider(c, { sc, top: C.white, top2: C.white2, leg: C.dk, helm: C.ink, seat: -6, mood: 0.7, reach: -30, hair: 'm' }); } },
    { x: 740, v: 1.06, d: (c, a, sc) => { wheels(c, a); line(c, C.ink, 22, 'M-190 660 L60 660'); rect(c, C.white, -196, 402, 246, 246, 22); rect(c, C.white2, -196, 466, 246, 10); rect(c, '#8C938D', -102, 448, 58, 34, 8); body(c, 'amber'); rider(c, { sc, top: C.ink, top2: '#1B2A22', leg: C.dk, helm: C.white, mood: 0.8, skin: 2 }); } },
    { x: 1020, v: 1.14, d: (c, a, sc) => { motorcycle(c, a); rider(c, { sc, top: C.amber, top2: C.amber2, leg: C.dk, helm: C.ink, seat: 88, lean: 0.06, mood: 0.7, reach: -34, skin: 1 }); } },
  ];

  const PAL2 = [[C.white, C.white2, C.dk], ['#5A6F93', '#48597A', C.ink], ['#E8CFA2', '#CDB184', C.white], [C.deep, C.deep2, C.dk], ['#8B3A2E', '#6E2C22', C.ink], ['#8C9A8F', '#727F75', C.dk]];
  const town = i => { const q = PAL2[i % PAL2.length], k = i * 3 % 3; return { skin: SK[k], skin2: SK2[k], eye: '#17120F', hair: '#17120F', top: q[0], top2: q[1], arm: q[1], bottom: q[2], bottom2: q[2] === C.white ? C.white2 : C.ink, shoe: C.ink, item: C.ink, shade: C.ink }; };
  function shop(c, x, G, w, h, open, awn, t) {
    rect(c, C.white2, x, G - h, w, h);
    rect(c, C.dk, x + w * 0.035, G - h * 0.735, w * 0.93, h * 0.735); rect(c, '#CFE6D9', x + w * 0.045, G - h * 0.72, w * 0.6, h * 0.6); rect(c, C.white, x + w * 0.33, G - h * 0.72, 5, h * 0.6);
    { const b = Math.min(7, w * 0.014); rect(c, '#CFE6D9', x + w * 0.68 + b, G - h * 0.72, w * 0.26 - b * 2, h * 0.72); rect(c, C.dk, x + w * 0.68 + b * 2.2, G - h * 0.42, b * 0.7, h * 0.13, 2); }
    const sh = h * 0.72 * (1 - open); if (sh > 1) { rect(c, '#B9C4BB', x + w * 0.045, G - h * 0.72, w * 0.91, sh); c.fillStyle = '#9DAAA0'; for (let y = sh - 6; y > 0; y -= 11) c.fillRect(x + w * 0.045, G - h * 0.72 + y, w * 0.91, 3); rect(c, C.ink, x + w * 0.03, G - h * 0.72 + sh - 4, w * 0.94, 6); }
    const n = v0.short ? 13 : 8, aw = w * 1.06 / n, ax = x - w * 0.03, ay = G - h * 0.93, ah = h * 0.13 * Math.max(0.1, awn);
    for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? C.deep : v0.wide ? C.white : C.green;  const yy = ay + ah + Math.sin(t * 1.7 + i * 0.7) * 1.6 * clamp(awn, 0, 1); c.beginPath(); c.moveTo(ax + i * aw, ay); c.lineTo(ax + (i + 1) * aw, ay); c.lineTo(ax + (i + 1) * aw, yy); c.ellipse(ax + (i + 0.5) * aw, yy, aw / 2, aw / 2 * clamp(awn, 0.12, 1), 0, 0, Math.PI); c.closePath(); c.fill(); }
    rect(c, C.ink, ax - 5, ay - h * 0.075, w * 1.06 + 10, h * 0.085, 3);
  }
  function placard(c, x, G, w, h, f) {
    const m = f * 0.32, p = Math.max(3, w * 0.045), y = G - h, foot = h * 0.17, low = G - foot, pic = low - f * 1.95 - y - m, k = Math.min((w - m * 2) * 0.84 / 1010, pic * 0.84 / 815); for (const u of [0.2, 0.8]) rect(c, C.ink, x + w * u - p / 2, low - 3, p, foot + 3);
    rect(c, C.ink, x, y, w, low - y, f * 0.42); rect(c, C.white, x + m, y + m, w - m * 2, low - y - m * 2, f * 0.22); rect(c, C.pale, x + m, y + m, w - m * 2, pic, f * 0.22); scooter(c, x + w / 2 + 9 * k, y + m + pic * 0.5 + 815 * k / 2, k, 'mint', null, 0.3); K.type(c, 'Book now', x + w / 2, low - f * 0.74, f, { body: true, align: 'center', col: C.ink });
  }
  function signBoard(c, x, y, text, size, u) {
    const w = K.width(c, text, size, { body: true }) + size * 1.6, h = size * 2; c.save(); c.translate(x, y); c.rotate((1 - u) * 0.12); rect(c, C.ink, -w * 0.3, -h * 0.7, 5, h * 0.7); rect(c, C.ink, w * 0.3 - 5, -h * 0.7, 5, h * 0.7); rect(c, C.ink, -w / 2, -h * 1.5, w, h, 6); K.type(c, text, 0, -h * 0.82, size, { body: true, align: 'center', col: C.white }); c.restore();
  }

  const PAY = [{ n: 18, sum: 4566, of: 'loan + petrol', col: [C.amber, C.amber2, '#FFC055'], pal: 'amber' }, { n: 14, sum: 3591, of: 'loan + charging', col: [C.deep, C.deep2, '#1C9457'], pal: 'mint' }];
  const BAND = [['New petrol', 'scooter'], ['New Ather']];
  const coin = (i, w, h) => K.art('ath-coin' + i, w + 2, h + w * 0.22 + 2, g => { const r = w / 2, e = w * 0.11, x = r + 1, y = e + 1, [b, d, l] = PAY[i].col, side = (col, u) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r, y + u); g.ellipse(x, y + u, r, e, 0, Math.PI, 0, true); g.lineTo(x + r, y); g.closePath(); g.fill(); }; side(d, h); side(b, h * 0.6); dot(g, l, x, y, r, e); g.strokeStyle = d; g.lineWidth = Math.max(1, w * 0.014); g.beginPath(); g.ellipse(x, y, r * 0.72, e * 0.72, 0, 0, TAU); g.stroke(); });
  const rupees = n => '\u20B9' + String(Math.round(n)).replace(/(\d)(\d{3})$/, '$1,$2');

  function puffs(c, x, gy, k, t, n = 1, seed = 0, col = C.dk) { const px = x - 500 * k, py = gy - 90 * k, g0 = c.globalAlpha; for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3 + seed) % 1; c.globalAlpha = g0 * 0.34 * (1 - u) * Math.min(1, n); dot(c, col, px - u * 230 * k * n, py - u * 90 * k, (20 + u * 62) * k * n); } c.globalAlpha = g0; }
  const shake = (t, i) => Math.sin(t * 41 + i * 2) * 3.4;

  const SUM = [
    { n: 284, num: '28,400', name: 'Small-town buyers', way: 'Booked before opening', col: C.deep, ink: C.white },
    { n: 53, num: '5,300', name: 'Petrol scooter riders', way: 'Old scooter in, Ather out', col: C.amber, ink: C.ink },
    { n: 83, num: '8,300', name: 'Delivery riders', way: 'A work bike, new brand', col: '#2B5CE8', ink: C.white },
  ], ALL = 420, before = i => SUM.slice(0, i).reduce((a, g) => a + g.n, 0);

  let v0 = { W: 390, H: 780, VH: 780 }, D = 800, k0 = 0.25, G = 600, num = {}, bbot = {}, wr = {}, tones = false, lane = null, X = [], Z = [], UP = 1, MN = {}, NB = {}, SH = {}, KR = {}, LT = {}, DB = {}, BK = null, PU = {}, QU = [];
  const B = [{ id: 'krep', hold: 0.5, bar: C.ink }, { id: 'k42', hold: 1.5, sec: 1.6, far: 0.95, bar: C.ink }, { id: 'k28', hold: 2.5, sec: 1.25, bar: C.ink }, { id: 'k5', hold: 3.5, sec: 1.25, bar: C.ink }, { id: 'k8', hold: 4.5, sec: 1.25, bar: C.ink }, { id: 'ksum', hold: 5.5, sec: 1.6, far: 0.95 }], LEN = 6.05, ZE = 0.56;
  B.forEach((b, i) => { b.from = i; b.to = i < 5 ? i + 1 : LEN; b.rest = [b.hold - 0.08, b.hold + 0.08]; });
  const SIDE = [0.56, 0.8, 0.6, 0.6, 0.6, 0.2, 0.7], NEAR = [1, 1, 0.69, 0.69, 0.69, 1, 1];
  const ctxOf = () => S.ctx, mix = (a, q) => { q = Math.max(0, q); const i = clamp(Math.floor(q), 0, a.length - 1), j = Math.min(a.length - 1, i + 1); return lerp(a[i], a[j], Math.min(1, q - i)); };
  const glide = (u, a = 0.6) => { u = clamp(u, 0, 1); const A = a + (1 - a) / 2, d = u - a; return u < a ? u / A : (u - d * d / (2 * (1 - a))) / A; };

  let led = false;
  function size(v) {
    v0 = v; warm = 0; led = !document.documentElement.classList.contains('swipe'); const { W, VH, pad } = v, wide = v.wide && !v.short, low = VH < 700 && !v.wide, c = ctxOf(); if (!tones) { tones = true; K.tone('athr', town); }
    G = v.bot - (v.short ? 46 : VH < 500 ? 40 : 62);  D = W * (v.short ? 1.9 : wide ? 1.8 : 2.2); k0 = Math.min(0.69 * W / 1010, (v.short ? 0.6 : wide ? 0.46 : 0.41) * VH / 1115);
    { const cut = v.wide ? 0.45 : 0.5; B.forEach((b, i) => { b.from = i ? B[i - 1].hold + cut : 0; b.to = i < 5 ? b.hold + cut : LEN; }); }
    const col = v.wide ? Math.min(W * 0.44, 580, W * 0.5 - pad - 14) : W - pad * 2;
    { const f = v.short ? 12.5 : wide ? clamp(VH * 0.0265, 16, 24) : low ? 14 : 16, th = v.short ? 9 : wide ? clamp(VH * 0.023, 14, 21) : low ? 11 : 13, h = v.short ? 32 : wide ? clamp(VH * 0.076, 50, 72) : low ? 54 : 63, lw = drums(null, 0, 0, f, 0) + K.width(c, 'of 42,000', f, { body: true }), tf = Math.max(12, f * 0.76), tw = K.width(c, MINE, tf, { body: true });
      DB = v.wide ? { h, f, th, lx: pad, ly: h / 2, x: pad + lw + f * 1.7, ty: h / 2 - th / 2 - 2 } : { h, f, th, lx: pad, ly: h - f * 1.08, x: pad, ty: low ? 8 : 10 }; DB.w = W - pad - DB.x - (v.wide ? tw + f * 1.3 : 0); DB.part = SUM.map((g, i) => ({ x: DB.x + DB.w * before(i) / ALL, y: DB.ty, w: DB.w * g.n / ALL, h: th }));
      DB.tf = tf; DB.said = v.wide || lw + tw + 16 <= W - pad * 2 ? [MINE] : ['My own', 'estimates']; }
    if (v.short) k0 = Math.min(k0, (G - DB.h - 6) / 1115);
    const N = { k42: '42,000', k28: '28,400', k5: '5,300', k8: '8,300' }, sideN = Math.min(VH * 0.18, W * 0.083), sideUp = z => Math.max(12, z * 0.66), ds = v.short ? sideType(c, N, sideN) : wide ? Math.min(VH * 0.058, W * 0.0305) : K.fit(c, 'more find electric too costly.', col - 2, Math.min(W * 0.07, 40), { track: -0.02 }), us = v.short ? sideUp(ds) : ds * (v.wide ? 0.66 : 0.8), ws = v.short ? 12.5 : wide ? clamp(ds * 0.43, 14, 21) : clamp(Math.min(W * 0.0363, VH * 0.0236), 12, 19), hs = v.short ? K.fit(c, 'Where the 42,000 come from.', W * 0.44 - pad - 14, 21, { track: -0.02 }) : wide ? Math.min(VH * 0.062, W * 0.034) : K.fit(c, 'Where the 42,000 come from.', col - 3, 44, { track: -0.02 });
    const qs = v.short ? ds : wide ? ds * 0.84 : Math.min(ds, VH * 0.039), d2 = v.short ? ds * 0.98 : wide ? ds * 0.86 : Math.min(ds, VH * 0.0395), u2 = Math.max(12, d2 * (wide ? 0.46 : 0.54)), px = v.short ? 13 : wide ? clamp(ds * 0.56, 16, 28) : low ? 15 : 18, py = v.short ? 7 : wide ? px * 0.72 : low ? 11 : 15;
    for (const b of B) if (b.el) for (const [n, z] of [['--ds', ds], ['--us', us], ['--ws', ws], ['--hs', hs], ['--qs', qs], ['--d2', d2], ['--u2', u2], ['--px', px], ['--py', py], ['--pr', v.short ? 11 : wide ? 18 : 14]]) b.el.style.setProperty(n, z.toFixed(2) + 'px');
    const wm = v.short ? Math.min(col, 290, W * 0.56 - 356 * k0 - pad - 14) : v.wide ? Math.min(col, Math.max(500, W * 0.3), W * 0.41, VH * 0.72) : Math.min(W - pad * 2, 480);
    for (const b of B) {
      const n = N[b.id], el = b.el, set = (k, x) => el && el.style.setProperty(k, x.toFixed(1) + 'px'), of = q => { const e = el && el.querySelector(q); return e ? { h: e.offsetHeight, w: e.offsetWidth } : { h: 0, w: 0 }; };
      if (b === B[1]) {
        const sz = K.fit(c, n, v.wide ? 9e3 : col - 8, v.short ? sideN : wide ? Math.min(VH * 0.19, W * 0.104) : VH * (low ? 0.132 : 0.17)), cap = sz * 0.7, top = DB.h + (v.short ? 7 : wide ? VH * 0.022 : low ? 9 : 16), foot = us * 0.83 + (v.short ? 7 : wide ? VH * 0.018 : low ? 9 : 14) + cap, dl = v.wide ? K.width(c, n, sz) + ds * 0.6 : 0;
        b.top = top; num[b.id] = { t: n, x: pad - sz * 0.03, y: top + foot, s: sz }; set('--dl', dl); set('--dw', v.short ? W : W - pad * 2 - dl); if (v.short) set('--ww', edge(1, top + ds * 1.1, top + foot + 20) - pad - dl);
        const d = of('.dn'), y = of('.why'), gap = v.short ? 3 : wide ? 7 : low ? 6 : 9, dt = v.wide ? Math.max(v.short ? 0 : -99, foot - d.h - gap - y.h + ws * 0.32) : foot + Math.max(low ? 9 : 15, sz * 0.126 + 4 - ds * 0.175);  set('--dt', dt); set('--wt', dt + d.h + gap);
        bbot[b.id] = top + Math.max(foot, dt + d.h + gap + y.h); wr[b.id] = pad + dl + Math.max(d.w, y.w); wr.side = pad + dl;
      } else if (n) {
        const sz = K.fit(c, n, v.wide ? 9e3 : col - 8, v.short ? sideN : wide ? Math.min(VH * 0.19, W * 0.104) : VH * (low ? 0.122 : 0.15)), cap = sz * 0.7, tail = sz * 0.126, top = DB.h + (v.short ? 8 : wide ? VH * 0.04 : low ? 11 : 20), nw = K.width(c, n, sz);
        b.top = top; num[b.id] = { t: n, x: pad - sz * 0.03, y: top + cap, s: sz }; const qt = v.short ? cap - qs * 0.92 : cap + Math.max(low ? 8 : 12, tail + (low ? 3.5 : wide ? 8 : 5.5) - qs * 0.17) , y = of('.who'), who = v.short ? cap + tail : qt + y.h; set('--ql', v.short ? nw + qs * 0.55 : 0); set('--qt', qt);
        const pl = wide ? Math.max(nw, y.w) + W * 0.034 : 0, pt = wide ? -VH * 0.008 : who + (v.short ? 7 : low ? 9 : 15), most = v.short ? edge(B.indexOf(b), top + pt, G) - pad : wide ? Math.min(W - pad * 2 - pl, W * 0.385) : W - pad * 2, wide1 = q => { set('--pw', q); return of('.plan').h; }; set('--pl', pl); set('--pt', pt);
        const h = wide1(most); let z = most; if (W >= 600 && !v.short) { let a = most * 0.35; for (let i = 0; i < 9; i++) { const m = (a + z) / 2; if (wide1(m) > h + 1) a = m; else z = m; } z = Math.ceil(z) + 2; wide1(z); }
        bbot[b.id] = top + Math.max(who, pt + h); wr[b.id] = pad + Math.max(nw, y.w, pl + z);
      } else if (b === B[0]) { b.top = v.short ? 14 : v.wide ? VH * 0.0635 : low ? 12 : 20; set('--mk', wm * 40 / 318); const e = el && el.querySelector('.too'); set('--tt', e ? e.offsetTop : 0); bbot.krep = b.top + (e ? e.offsetTop + e.offsetHeight : of('.line').h); }
      else { b.top = v.short ? 11 : wide ? VH * 0.05 : low ? 12 : 22; const l = of('.line'), y = of('.why'); set('--dl', 0); set('--dw', v.short ? W * 0.44 - pad - 16 : W - pad * 2); set('--wt', l.h + (low || v.short ? 4 : 8)); bbot[b.id] = b.top + l.h + (low || v.short ? 4 : 8) + of('.why').h; }
      if (el) { const close = !v.wide && VH < 500;  set('--ny', Math.round(G + (close ? 6 : 9) - b.top)); el.classList.toggle('close', close); (b.parts || []).forEach(e => { e.el.style.clipPath = ''; }); b.dx = null; }
    }
    const full = Math.min(k0, 0.3895 * VH / 1115); if (!v.short) k0 = Math.min(k0, (G - (v.wide ? bbot.krep + 26 : Math.max(bbot.krep, bbot.k42) + 4) - 8) / 1115);
    UP = wide ? Math.max(1, full / k0) : 1;
    const p = v.short ? SIDE : wide ? [0.3, 0.32, 0.17, 0.24, 0.24, 0.15, 0.3] : [0.3, 0.37, 0.235, 0.225, 0.205, 0.2, 0.37], fits = (id, most, air) => Math.max(0.05, Math.min(most, (G - bbot[id] - air) / 1115 / k0));
    X = p.map(q => q * W); if (!v.wide && W < 600) X[0] = Math.min(X[0], 510 * k0 + 8);  Z = v.short ? NEAR.slice() : wide ? [1, fits('k42', 1.2 * UP, 26), fits('k28', 0.95 * UP, 20), fits('k5', UP, 20), fits('k8', 0.95 * UP, 20), 1, UP] : [1, 1, fits('k28', 0.78, 9), fits('k5', 0.78, 9), fits('k8', 0.78, 9), 0.74, 1];
    { const b = B[0], mk = b.el && b.el.querySelector('.mk'), my = b.top + (mk ? mk.offsetTop : 40), face = X[0] - 146 * k0, q = KR = { mk: { x: pad, y: my, w: wm } };
      if (v.short) { q.lx = Math.min(pad + Math.min(col, wm + 30) + 14, X[0] - 356 * k0); q.lb = bbot.krep + 12; q.by = Math.min(30, G - 1115 * k0 - 12); q.rx = X[0] + 340 * k0 + 6; q.cx = q.rx + 14; q.cy = 14; q.cw = Math.min(W - 26 - q.cx, (G - 70) / 0.5625); q.posts = [q.cx + q.cw * 0.3, q.cx + q.cw * 0.86]; }
      else if (v.wide) { q.lx = pad + col + 40; q.lb = bbot.krep + 22; q.by = q.lb; q.cy = VH * 0.075; q.cw = Math.min(W * 0.44, (G - q.cy - 170) / 0.5625, 760); q.cx = W - pad - 30 - q.cw; q.rx = q.cx - 34; q.posts = [q.cx + q.cw * 0.2, q.cx + q.cw * 0.82]; }
      else { q.lx = W + 60; q.lb = q.by = bbot.krep + (low ? 9 : 12); q.cy = q.lb + (low ? 3 : 5); const room = x => (W - 7 - x) / (1 + 62 / CW); q.cw = Math.max(Math.min(room(face + 14), (G - q.cy - 120) / 0.5625, (G - (GY - 300) * k0 - 3 - q.cy) * CW / CG), Math.min(room(X[0] + (793 - MID) * k0 + 15), (G - q.cy - 46) / 0.5625));  q.cx = W - 7 - q.cw * (1 + 62 / CW); q.rx = q.cx - 9; q.posts = [Math.max(X[0] + 560 * k0, q.cx + q.cw * 0.5), Math.max(X[0] + 560 * k0 + 44, q.cx + q.cw * 0.9)]; }
      {  const z0 = q.cw / CW, mx = X[0] + (628 - MID) * k0, my2 = G - (GY - 332) * k0, l = q.cx + 80 * z0, r = l + K.width(c, 'Gurman Singh', 34 * z0, { track: 0 }); q.nx = mx + 42 * k0 + 3 > l && mx - 42 * k0 - 3 < r && my2 - 27 * k0 < q.cy + 632 * z0 ? (mx + 42 * k0 + 6 - q.cx) / z0 : 80; }
      q.pb = q.cy + q.cw * CH / CW + (v.short ? 12 : v.wide ? 30 : 15); const c0 = q.cw / CW, c1 = Math.max(4.2 * k0, 1.3 * W / CW, (G + 10) / CG); q.z = c1 / c0; q.x1 = -(CW * c1 - W) * 0.4; q.y1 = G - CG * c1; q.gone = (CW * c1 - W) * (v.wide ? 0.5 : 0.2); }
    { const lo = Math.max(W + 20, 380) / 35, hi = Math.max(lo * 1.6, Math.min(lo * 3.4, 40)), rows = []; let y = 0; for (let r = 0; r < 12; r++) { const pt = lerp(lo, hi, Math.pow(r / 11, 1.25)); y += pt * 0.86; rows.push({ pt, y, pw: pt * 35, k: pt * 0.9 / 1010 }); } const f = Math.min(1, (v.short ? 0.46 : v.wide ? 0.4 : 0.37) * VH / y, (G - 9 - bbot.k42 - (v.short ? 17 : 34)) / y); rows.forEach(q => { q.y *= f; }); lane = { rows, h: y * f }; KR.sink = Math.max(0, G - 9 - lane.h - (305 * KR.z * KR.cw / CW + KR.y1)) + 14; }
    { const nf = v.short ? 12.5 : wide ? clamp(VH * 0.021, 14, 19) : clamp(W * 0.0345, 11, 19), names = Math.max(...SUM.map(g => K.width(c, g.name, nf, { body: true }))), top = v.short ? 10 : bbot.ksum + (wide ? VH * 0.032 : low ? 11 : 20), T = G - 1 - top, q = BK = { nf, wide }, two = SUM[1].name.split(' ').slice(1).join(' ');
      if (wide) { const hk = Math.min(1.1 * UP, (G - bbot.ksum - 40) / 1115 / k0); Z[5] = hk; X[5] = pad * 0.8 + 508 * k0 * hk; const x0 = X[5] + 495 * k0 * hk + 26; let x = x0; q.list = SUM.map(g => { const w = (W - pad - x0) * g.n / ALL, r = { x, y: top, w, h: T }; x += w; return r; }); const least = K.width(c, 'scooter', 12.5, { body: true }); q.in = q.list.map(b => Math.min(13, b.w * 0.15, (b.w - least) / 2)); q.ns = SUM.map((g, i) => K.fit(c, g.num, q.list[i].w - q.in[i] - Math.min(9, q.in[i]), Math.min(VH * [0.092, 0.06, 0.072][i], 110)));
        q.nf = Math.min(nf, K.fit(c, two, q.list[1].w - 24, 30, { body: true })); q.slim = q.nf < 12.5; if (q.slim) { q.nf = Math.max(12.5, K.fit(c, 'scooter', q.list[1].w - q.in[1] * 1.5, nf, { body: true })); const one = K.fit(c, SUM[2].name, q.list[2].w - q.in[2] - 9, q.nf, { body: true }); if (one >= 12.5) q.nf = one; }
        q.base = 16 + q.ns[0] * 0.7; q.drop = Math.max(q.nf * 1.45, q.ns[0] * 0.128 + q.nf * 0.72 + 2);  q.lh = q.base + q.drop + (q.slim ? q.nf * 2.45 : nf * 2.75 - q.nf * 1.45) + 6; }
      else { q.lx = v.short ? W * 0.44 : pad; const x0 = Math.round(q.lx + names + (v.short ? 12 : 10)); let y = G - 1; q.list = SUM.map(g => { const h = T * g.n / ALL; y -= h; return { x: x0, y, w: W + 2 - x0, h }; }); const ns = K.fit(c, SUM[0].num, names, Math.min(46, T * 0.105)); q.ns = [ns, ns * 0.62, ns * 0.78]; q.low = q.list[0].y + ns * 0.7 + nf * 1.25 + 14; const free = v.short ? G - bbot.ksum - 12 : G - q.list[0].y - ns * 0.7 - nf * 1.25 - 20; Z[5] = Math.min(0.84, free / 1115 / k0); X[5] = v.short ? W * 0.2 : Math.max(6, pad * 0.4) + 508 * k0 * Z[5]; q.lh = 0; }
      const m = wide ? 10 : 4, area = q.list.reduce((a, b) => a + (b.w - m * 2) * (b.h - q.lh - m), 0), p = Math.sqrt(area / ALL / 0.9); q.p = p; q.m = m; q.list.forEach((b, i) => { b.cols = Math.max(1, Math.round((b.w - m * 2) / p)); b.rows = Math.ceil(SUM[i].n / b.cols); b.px = (b.w - m * 2) / b.cols; b.rh = Math.min(p * 1.02, (b.h - q.lh - m) / (b.rows + (wide ? 0 : 0.25)));  });
      q.k = Math.min(p * 0.96 / 1010, q.list.reduce((a, b) => Math.min(a, b.rh / 0.8 / 1115), 9)); q.nw = SUM.map((g, i) => K.width(c, g.num, q.ns[i])); q.said = SUM.map((g, i) => { const l = g.name.split(' '); return !wide || K.width(c, g.name, q.nf, { body: true }) <= q.list[i].w - 20 ? [g.name] : q.slim ? l : [l[0], l.slice(1).join(' ')]; }); q.sw = q.said.map(l => Math.max(...l.map(t => K.width(c, t, q.nf, { body: true }))));
      { const t = q.list[0], row = wide ? t.rows - 6 : Math.min(t.rows - 5, Math.floor((t.h - 20 - 1190 * q.k * HOTK - 0.8 * q.p - (wide ? 0 : bubF(0) * 2.15)) / t.rh)); q.hot = t.cols * Math.max(0, row) + t.cols - (wide ? 5 : 4); } }
    if (B[5].el) B[5].el.querySelectorAll('.blk').forEach((e, i) => { const b = BK.list[i], h = Math.max(44, b.h), x = BK.wide ? b.x : BK.lx - 6; e.style.cssText = `left:${(x - pad).toFixed(1)}px;top:${(b.y + b.h / 2 - h / 2 - B[5].top).toFixed(1)}px;width:${(Math.min(b.x + b.w, W) - x).toFixed(1)}px;height:${h.toFixed(1)}px`; });
    B.forEach(b => { b.parts = !b.el ? null : [...b.el.querySelectorAll(b === B[0] ? '.line,.too' : b === B[5] ? '.line,.why' : b === B[1] ? '.up,.dn,.why' : '.who,.plan')].map(el => ({ el, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, cp: '' })); });
    SH = v.short ? { x: W * 0.7, w: W * 0.36, h: Math.min(150, (G - DB.h) * 0.6), sx: 0.42 } : wide ? { x: W * 0.5, w: W * 0.5 + 70, h: Math.min(VH * 0.42, 350, G - bbot.k28 - 74), sx: 0.4 } : { x: -W * 0.08, w: W * 1.2, h: Math.min(VH * 0.385, G - bbot.k28 - 58), sx: 0.43 };  SH.f = v.short ? 13 : wide ? 21 : low ? 16 : 18; SH.bh = 0; if (v.wide) SH.h = Math.max(60, SH.h); if (!v.wide && SH.h < 112) { const all = Math.max(48, G - bbot.k28 - 7); SH.f = clamp(all * 0.112, 11, 15); SH.bh = SH.f * 1.6; SH.h = (all - SH.bh) / 0.93; SH.sx = 0.52; }
    { const front = SH.h * (SH.bh ? 0.92 : 0.915), z = k0 * Z[2], from = X[2] + 500 * z, tall = SH.bh ? 0.74 : 0.69, ph = Math.max(20, Math.min(front * tall, v.wide ? 1e4 : Math.min((W * 0.735 - 5 - from) / 1.01, (W - 6 - from) / 2.55 ))), h = ph * (wide ? 1.12 : 1.2), end = v.short ? W - pad * 0.6 : wide ? Math.min(W - pad, W * 0.87 + ph * 0.6) : W - 6, w = Math.max(K.width(c, 'Book now', 10, { body: true }) + 11 , Math.min(ph * (wide ? 1.05 : 1), end - from - ph * 0.27 * 2 - ph * 0.37 - Math.max(8, ph * 0.1))), f = clamp(K.fit(c, 'Book now', w * 0.75, wide && !v.short ? 26 : 19, { body: true }), 9, 26); PU = { h, w, ph, x: end - w, from, f };
      const at = l => S.sprites.find(q => q.look.hair === l[0] && q.look.top === l[1] && q.size === 1) || S.sprites[0]; QU = [['long', 'dress'], ['turban', 'shirt'], ['braid', 'kurta'], ['short', 'hoodie'], ['scarf', 'dress'], ['bald', 'shirt'], ['bun', 'sari'], ['curly', 'jacket'], ['turban', 'kurta'], ['bob', 'jacket'], ['short', 'shirt'], ['curly', 'hoodie']].map((l, i) => { const q = at(l); return { size: 1, look: Object.assign({}, q.look, { item: i === 3 ? 'headphones' : 'phone' }), pal: q.pal, got: {} }; }); }
    { const w = v.short ? Math.min(W * 0.11, 84) : wide ? clamp(W * 0.115, 100, 210) : Math.min(W * 0.205, 170), free = Math.max(1, G - (v.short ? DB.h : bbot.k5) - (wide ? 16 : 8)), k = Math.min(w * 0.98 / 1010, free * 0.4 / 1130), room = free - 1130 * k; MN = { w, k, none: free < 40,  h: clamp(room / PAY[0].n, 1.6, w * 0.088), x: (v.short ? [W < 640 ? 0.762 : 0.78, 0.915] : wide ? [0.555, 0.79] : [W < 350 ? 0.575 : 0.6, 0.85]).map(q => q * W), f: v.short ? 14 : wide ? clamp(w * 0.165, 20, 28) : W * 0.25 > 126 ? Math.min(26, W * 0.0385)  : clamp(w * 0.25, 15, 26) }; const all = MN.h * PAY[0].n, bf = Math.min(K.fit(c, BAND[0][0], w * 0.83, 21, { body: true }), K.fit(c, BAND[1][0], w * 0.83, 21, { body: true }), (all - 4) / 3.04); MN.bf = bf < 10.4 ? 0 : bf; }
    { const h = v.short ? k0 * 700 + 24 : wide ? Math.min(VH * 0.445, 392, G - bbot.k8 - 40) : Math.max(1, G - bbot.k8 - 12), k = v.short ? k0 * 0.69 : wide ? Math.min(k0 * UP, (h - 28) / 1055)  : Math.min(k0 * 0.8, (W * 0.755 - X[4] - (786 - MID) * k0 * Z[4] - 3) / (304 + MID) , Math.max(1, G - bbot.k8 - 10) / 1115); NB = { h, k, x: W * (v.short ? 0.86 : wide ? 0.68 : 0.755), f: K.fit(c, 'brand', 306, 150) }; }
    { const up = !v.wide, gy = v.short ? VH * 0.9 : up ? v.bot - 4 : v.bot + 12, r = v.short ? VH * 0.058 : up ? Math.min(W * 0.062, VH * 0.038) : Math.min(W * 0.05, VH * 0.054), y0 = up ? 8 : v.short ? 8 : 14, k = up ? Math.min(1.218e-3 * W, (gy - 36) / 1115) : v.short ? 0.6 * VH / 1115 : Math.min(0.66e-3 * VH, 0.42e-3 * W), hx = up ? 455 * k : W * (v.short ? 0.27 : 0.31), x = up ? W - 8 - r * 1.42 : W * (v.short ? 0.52 : 0.63), bh = r * (up ? 5.9 : 7.56), bw = bh * (up ? 0.76 : 0.78), q = LT = { k, r, x, y: y0 + r * 1.42, pit: r * 2.36, hx, gy, by: y0, bh, bw, bx: x - r * 1.42 - (up ? 8 : 16) - bw, far: up ? 0.88 : 0.9 }; q.bx = Math.max(q.bx, hx - 180 * k); CREW = up ? [[600, 0.86, 'm', -900, 0.08, 0.28, 0.3], [-1300, 0.86, 'w', 0, 0, 1, 0]] : [[1290, 0.86, 'm', 0, 0, 1, 0.2], [2270, 0.8, 'w', 0, 0, 1, 0.05], [-1090, 0.86, 'w', -1500, 0.24, 0.46, 0.1]]; }
    Worlds.marks = Worlds.marks || {}; Worlds.marks.lamp = { x: X[6] + (752 - MID) * k0 * Z[6], y: G - (GY - 498) * k0 * Z[6] }; rolled();
  }

  const zone = x => { const q = x / D; return q < 1.55 ? 0 : q < 2.55 ? 1 : q < 3.6 ? 2 : q < 4.62 ? 3 : 4; };
  function clouds(c, cam, t) { const { W, VH } = v0; for (let i = 0; i < 4; i++) { const w = W * (v0.wide ? 0.11 : 0.24) * (0.8 + hash(i) * 0.5), sp = W + w * 2; cloud(c, ((hash(i + 9) * sp + t * (3 + i) - cam * 0.08) % sp + sp) % sp - w, VH * (0.27 + 0.055 * i), w); } }
  const farSt = () => Math.max(64, v0.W * 0.075), FAR = 0.24;
  function farOne(i) {
    const { W, VH } = v0, st = farSt(), z = zone((i * st - W * 0.4) / FAR), r = hash(i * 1.7), k = Math.min(1.35, VH / 780) * (v0.short ? 0.62 : 1), j = ((i % 40) + 40) % 40; if (z === 1 || z === 2) return r > 0.45 ? { hill: r } : null; if (r < 0.12) return null;
    const w = st * (0.72 + r * 0.32), h = Math.max(30, Math.min((z === 3 ? 190 + hash(i) * 190 : 70 + hash(i) * 150) * k, z === 3 ? G - bbot.k5 - 14 - w * 0.24 : z === 4 && !v0.wide ? G - BK.low - w * 0.24 : 9e3));  return { w, h, art: () => K.art('ath-b' + j + (z === 3), w, h + 24, g => block(g, 0, h + 24, w, h, j)) };
  }
  function far(c, cam, t, lit) {
    const st = farSt(), n0 = Math.floor(cam * FAR / st) - 2;
    for (let i = n0; i < n0 + v0.W / st + 4; i++) {
      const x = i * st - cam * FAR, b = farOne(i); if (!b) continue;
      if (b.hill) { if (!lit) dot(c, '#38D27E', x + st / 2, G + 40, st * (0.9 + b.hill), st * (0.7 + b.hill * 0.6)); } else if (lit) block(c, x, G, b.w, b.h, i, true); else c.drawImage(b.art(), x, G - b.h - 24, b.w, b.h + 24);
    }
  }
  function farAhead() { const st = farSt(), l = []; for (let i = Math.floor(-1.12 * D * FAR / st) - 2; i < v0.W / st + 3; i++) l.push(() => { const b = farOne(i); if (b && b.art) b.art(); }); return l; }
  function near(c, cam) {
    const { W, VH } = v0, f = 0.6, st = 118 * Math.min(1.3, VH / 780) * (v0.short ? 0.7 : 1), n0 = Math.floor(cam * f / st) - 2;
    for (let i = n0; i < n0 + W / st + 4; i++) {
      const x = i * st - cam * f, z = zone((i * st - W * 0.4) / f), r = hash(i * 2.3 + 5), u = st / 118;
      if (z === 3) { if (r > 0.6) tree(c, x + 40, G, 96 * u); continue; }
      if (z === 2) { if (r > 0.5) palm(c, x + 50, G, (150 + r * 50) * u); else if (r > 0.2) tree(c, x + 40, G, 84 * u); continue; }
      if (z === 1) { c.fillStyle = C.road; for (let j = 0; j < 9; j++) { const fx = x + j * st / 9, fh = (13 + hash(i * 9 + j) * 9) * u; c.beginPath(); c.moveTo(fx, G); c.quadraticCurveTo(fx + 1, G - fh * 0.7, fx - 5 * u, G - fh); c.quadraticCurveTo(fx + 6 * u, G - fh * 0.8, fx + 6 * u, G); c.fill(); } }
      if (r > (z === 1 ? 0.3 : 0.42)) house(c, x, G, (84 + r * 26) * u, i); if (r < 0.7) tree(c, x + 96 * u, G, (74 + r * 60) * u);
    }
  }
  const laneOf = (r, most = 35) => { const l = lane.rows[r], a = K.art('ath-l' + r, l.pw, l.pt * 0.92, () => {}); if (a.n >= 35) return a; const g = a.getContext('2d'), stop = Math.min(35, (a.n || 0) + most); for (let i = a.n || 0; i < 35; i++) { if (i >= stop) break; scooter(g, (i + 0.5) * l.pt, l.pt * 0.92 - 1, l.k, 'mint', null, 0.3); } a.n = stop; return a; };
  let warm = 0; const laneBite = ms => { const t0 = performance.now(); for (let r = 11; r >= 0; r--) { const a = laneOf(r, 0); while (!(a.n >= 35)) { laneOf(r, 2); if (performance.now() - t0 > ms) return; } } };
  function lot(c, q) {
    if (q < 0.26 || q > 1.97) return; const { W } = v0, L = lane, base = G - (v0.short ? 3 : 9), on = Math.max(0, q - 1) * D, all = v0.still || q > 0.9; if (!all) laneBite(2.5);
    c.save(); c.beginPath(); c.rect(0, 0, W, G); c.clip();
    for (let r = 0; r < 12; r++) {
      const l = L.rows[r], n = 11 - r, u = glide(seg(q, 0.27 + n * 0.04, 0.52 + n * 0.04), 0.5); if (!u) continue; const s = l.pt / L.rows[11].pt, y = base - (L.h - l.y), deep2 = l.y - (r ? L.rows[r - 1].y : 0), h = l.pt * 0.92, a = laneOf(r, all ? 35 : 0), x = lerp(-2, W + l.pt * 1.5, u) - on * s;
      if (x < 0) continue; rect(c, C.pale, -4, y - deep2, x + 4 - l.pt * 0.68, deep2 + (r < 11 ? 1 : 12));  c.globalAlpha = 0.62 + 0.38 * r / 11; c.drawImage(a, x - l.pw, y - h, l.pw, h); c.globalAlpha = 1;
    }
    c.restore();
  }

  function winks(c, q, t) {
    if (v0.still || Math.abs(q - 1) > 0.16) return; const { W } = v0, on = Math.max(0, q - 1) * D, base = G - (v0.short ? 3 : 9);
    for (let j = 0; j < 3; j++) {
      const u = t / 1.9 + j / 3, n = Math.floor(u), f = u - n; if (f > 0.42 || (f > 0.15 && f < 0.24)) continue;
      const r = 11 - Math.floor(hash(n * 3.1 + j * 1.7) * 9), l = lane.rows[r], i = 34 - Math.floor(hash(n * 7.7 + j * 5.3) * (W / l.pt - 1)), x = W + l.pt * 1.5 - on * l.pt / lane.rows[11].pt - l.pw + (i + 0.5) * l.pt + (752 - MID) * l.k, y = base - (lane.h - l.y) - (GY - 500) * l.k; if (x > W || x < 0) continue;
      c.globalAlpha = 0.55; c.fillStyle = C.lamp; K.poly(c, [[x, y - 30 * l.k], [x + l.pt * 1.7, y - 150 * l.k], [x + l.pt * 1.7, y + 260 * l.k], [x, y + 40 * l.k]]); c.fill(); c.globalAlpha = 1; dot(c, '#FFF6DC', x - 6 * l.k, y, 62 * l.k);
    }
  }

  function zoom(u) { const r = Math.exp(Math.log(KR.z) * glide(u / ZE, 0.7)), w = (r - 1) / (KR.z - 1 || 1); return { r, x: lerp(KR.cx, KR.x1, w) - KR.gone * seg(u, ZE * 0.7, 1), y: lerp(KR.cy, KR.y1, w) }; }
  function board(c, u, dx, t) {
    const q = KR, z = zoom(u), wide = v0.wide; c.save(); c.translate(z.x + dx, z.y); c.scale(z.r, z.r);
    if (z.r < 3.4) {
      c.save(); c.translate(-q.cx, -q.cy); q.posts.forEach(x => { rect(c, C.ink, x - 5, q.pb - 6, 10, G - q.pb + 6); });
      rect(c, C.ink, -60, -120, q.lx + 60, q.lb + 120, wide ? 8 : 0); rect(c, C.ink, q.lx - 20, -120, v0.W + 80 - q.lx, q.by + 120); rect(c, C.ink, q.rx, -120, v0.W + 60 - q.rx, q.pb + 120, 6);
      wordmark(c, q.mk.x, q.mk.y, q.mk.w, C.white); c.restore();
    }
    c.scale(q.cw / CW, q.cw / CW); cover(c, u, t); c.restore();
  }
  function cover(c, u, t) {
    const T = 62, up = 1 - seg(u, 0, 0.16);
    if (u < 0.42) {
      K.poly(c, [[CW, 0], [CW + T, T * 0.8], [CW + T, CH + T * 0.8], [T, CH + T * 0.8], [0, CH], [0, 0]]); c.fillStyle = C.white; c.fill(); c.strokeStyle = '#A9B5AB'; c.lineWidth = 2; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.beginPath();
      for (let i = 1; i < 12; i++) { const a = i / 12 * T, b = a * 0.8; c.moveTo(CW + a, b); c.lineTo(CW + a, CH + b); c.lineTo(a, CH + b); } c.stroke();
    }
    c.save(); if (up > 0) { const a = curl(t) * up; c.beginPath(); c.moveTo(0, 0); c.lineTo(CW - a, 0); c.lineTo(CW, a * 0.86); c.lineTo(CW, CH); c.lineTo(0, CH); c.closePath(); c.clip(); }
    rect(c, C.green, 0, 0, CW, CG); rect(c, C.road, 0, CG, CW, CH - CG);
    const here = u < 0.46 && K.photo(c, COVER, CW / 2, CG, CG), alive = u > 0.05 || !here;
    if (alive) { const fall = KR.sink / (KR.z * KR.cw / CW) * seg(u, 0.36, 0.62); rect(c, C.green, 0, 290, CW, CG - 290); c.save(); c.beginPath(); c.rect(0, 0, CW, CG); c.clip(); c.translate(0, fall); coverTown(c); c.restore(); }
    else if (u > 0.004) { c.globalAlpha = seg(u, 0.004, 0.05); c.drawImage(wake(), 0, 290, CW, CG - 290); c.globalAlpha = 1; }
    if (!here && u < 0.46) { if (KR.cw >= 500) K.type(c, 'A growth plan for Ather Energy', 80, 67, 21, { body: true, col: C.ink }); K.type(c, 'Where Ather\u2019s next 42,000', 80, 144, 72, { col: C.ink }); K.type(c, 'customers a month come from', 80, 214, 72, { col: C.ink }); }
    const tiny = KR.cw < 500; if (tiny && here) rect(c, C.green, 70, 40, 460, 42);
    const own = seg(u, 0.03, 0.05); if (own > 0 && u < 0.46) { c.globalAlpha = own; rect(c, C.green, 674, 84, 242, 84); c.globalAlpha = 1; }
    const pt = v0.wide ? seg(u, 0.02, 0.12) : seg(u, 0.025, 0.1);  if (pt > 0 && u < 0.46) { c.globalAlpha = pt; rect(c, C.green, 40, 30, 1100, 245); c.globalAlpha = 1; }
    const nm = 1 - seg(u, 0.14, 0.36); if (nm > 0) { c.globalAlpha = nm; if (tiny) K.type(c, 'Gurman Singh', KR.nx, 623, 34, { col: C.ink, track: 0 }); else { K.type(c, 'Gurman Singh', 80, 610, 26, { col: C.ink, track: 0 }); K.type(c, 'PGP in Technology and Business Management, Masters\u2019 Union', 80, 640, 17, { body: 400, col: C.ink }); } c.globalAlpha = 1; }
    rect(c, C.ink, 0, CG - 2, CW, 4);
    if (alive && u < 0.26) four(c, u);
    c.restore();
    if (up > 0) {
      const a = curl(t) * up, b = a * 0.86, a2 = a * 0.62, b2 = b * 0.62; c.beginPath(); c.moveTo(CW - a, 0); c.lineTo(CW, 0); c.lineTo(CW, b); c.closePath(); c.fillStyle = C.white; c.fill();
      c.fillStyle = C.white2; c.beginPath(); c.moveTo(CW - a2, 0); c.lineTo(CW, 0); c.lineTo(CW, b2); c.closePath(); c.fill();
      const nx = b, ny = -a, m = Math.hypot(nx, ny), d = (a * b) / m, fx = CW - 2 * d * (b / m) * 0.9, fy = 2 * d * (a / m) * 0.9; c.fillStyle = 'rgba(14,26,20,.16)'; c.beginPath(); c.moveTo(CW - a, 0); c.lineTo(fx - 14, fy + 20); c.lineTo(CW, b); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(CW - a, 0); c.quadraticCurveTo(CW - a * 0.98, b * 0.36, fx, fy); c.quadraticCurveTo(CW - a * 0.3, b * 0.98, CW, b); c.closePath(); c.fillStyle = '#EDF3EE'; c.fill(); }
  }
  function four(c, u) {
    FOUR.forEach(f => { const go = Math.pow(seg(u, 0.05, 0.8), 1.75) * 1500 * f.v + 95 * smooth(seg(u, 0.05, 0.17)) * (1 - smooth(seg(u, 0.2, 0.42))), x = f.x + go; if (u > 0.3 && x * KR.z * KR.cw / CW > v0.W * 2.4) return; on(c, x, CG, 0.235, () => f.d(c, go / (R * 0.235), lerp(SMALL, 1, smooth(seg(u, 0.05, 0.34))))); });
  }
  const SMALL = 0.68, wake = () => K.art('ath-wake', KR.cw * 1.1, KR.cw * 1.1 * (CG - 290) / CW, g => { const k = KR.cw * 1.1 / CW; g.scale(k, k); g.translate(0, -290); rect(g, C.green, 0, 290, CW, CG - 290); coverTown(g); FOUR.forEach(f => on(g, f.x, CG, 0.235, () => f.d(g, 0, SMALL))); });
  const curl = t => v0.still ? 150 : 150 + 34 * Math.sin(t * 1.15) + 16 * Math.sin(t * 2.7 + 1);
  function fly42(c, u) {
    const n = num.k42, a = seg(u, 0.015, 0.035); if (a <= 0) return; const z = zoom(u), k = z.r * KR.cw / CW, w = glide(seg(u, 0.05, 0.86), 0.45), s = Math.exp(lerp(Math.log(78 * k), Math.log(n.s), w)) / n.s;
    c.save(); c.globalAlpha = a; c.translate(lerp(z.x + 684 * k, n.x, w), Math.max(lerp(z.y + 144 * k, n.y, w), n.s * s * 0.72 + lerp(10, DB.h + 9, seg(u, 0.08, 0.2)))); c.scale(s, s); K.type(c, n.t, 0, 0, n.s, { col: C.ink }); c.restore();
  }

  let hop = -9;
  const lamps = (x, z) => [x + (752 - MID) * k0 * z, G - (GY - 498) * k0 * z];
  let me = null;
  const HIM = [[5, 600], [9, 520], [14, 440], [18, 375], [28, 325], [46, 275], [75, 225], [103, 200], [136, 178], [140, 150], [133, 110], [139, 72], [152, 46], [180, 20], [215, 5], [252, 9], [281, 24], [290, 60], [287, 100], [282, 125], [278, 150], [271, 175], [260, 200], [239, 225], [222, 240], [240, 295], [254, 322], [284, 344], [336, 368], [375, 393], [427, 418], [498, 443], [560, 478]];
  const BIKE = [[634, 436], [626, 368], [592, 352], [582, 330], [606, 306], [640, 302], [668, 318], [668, 344], [650, 362], [674, 434], [728, 438], [764, 450], [780, 480], [778, 520], [756, 548], [732, 560], [752, 690], [930, 950], [900, 1115], [-30, 1115], [-78, 860], [-78, 690]];
  function outline(me) {
    const turn = (p, x, y, a) => { const u = p[0] - x, w = p[1] - y; return [x + u * Math.cos(a) - w * Math.sin(a), y + u * Math.sin(a) + w * Math.cos(a)]; };
    return HIM.map(p => turn(p, 200, 640, TILT + me.l)).concat(BIKE).map(p => { const r = turn(p, 435, 1000, me.p); return [me.x + (r[0] - MID) * me.k, me.gy + (r[1] + me.y - GY) * me.k]; });
  }
  const edge = (i, y0, y1) => { const p = outline({ x: SIDE[i] * v0.W, gy: G, k: k0 * NEAR[i], p: 0, l: 0, y: 0 }); let x = v0.W - v0.pad; p.forEach((a, j) => { const b = p[(j + 1) % p.length]; if (Math.max(a[1], b[1]) >= y0 && Math.min(a[1], b[1]) <= y1) for (const y of [y0, y1]) x = Math.min(x, lerp(a[0], b[0], seg(y, a[1], b[1]))); }); return x - 10; };
  function sideType(c, N, n) {
    const ends = z => [1, 2, 3, 4].every(i => { const b = B[i], e = b.el && b.el.querySelector(i === 1 ? '.dn' : '.who'); if (!e) return true; const y = i === 1 ? DB.h + 12 + z * 1.1 : DB.h + 8 + n * 0.7; return v0.pad + K.width(c, N[b.id], n) + z * 0.6 + K.width(c, e.textContent, z, { track: -0.02 }) <= edge(i, y - z * 1.1, y + (i === 1 ? 0 : z * 0.3)); });
    let z = 19; while (z > 12.5 && !ends(z)) z -= 0.25; return z;
  }
  function behind(q) {
    if (v0.still) return; const pts = me ? outline(me) : [[9e9, 9e9]], x0 = Math.min(...pts.map(p => p[0])), x1 = me ? Math.max(...pts.map(p => p[0])) : -9e9, y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1]));
    B.forEach((b, i) => { if (b.parts) b.parts.forEach(e => {
      const u = !i && q > 0 ? clamp(q, 0, 0.6) : 0, z = u ? zoom(u) : null, r = z ? z.r : 1, ex = (z ? z.x + (v0.pad - KR.cx) * z.r : v0.pad + (b.dx || 0)) + e.x * r, ey = (z ? z.y + (b.top - KR.cy) * z.r : b.top) + e.y * r;
      const cut = q + 0.5 > b.from - 0.05 && q + 0.5 < b.to + 0.05 && x1 > ex - 4 && x0 < ex + e.w * r + 4 && y0 < ey + e.h * r + 4 && y1 > ey - 2, end = i === 5 && v0.short && q > 4.4 && q < 5 && ex + e.w > BK.lx - 8 ? Math.max(-90, BK.lx - 8 - ex).toFixed(1) : 1999,  cp = end < 1999 && !cut ? `polygon(-99px -99px,${end}px -99px,${end}px 999px,-99px 999px)` : cut ? `polygon(evenodd,-99px -99px,${end}px -99px,${end}px 999px,-99px 999px,-99px -99px,` + pts.concat([pts[0]]).map(p => ((p[0] - ex) / r).toFixed(1) + 'px ' + ((p[1] - ey) / r).toFixed(1) + 'px').join(',') + ')' : '';
      if (e.cp !== cp) { e.cp = cp; e.el.style.clipPath = cp; } }); });
  }
  function him(c, x, gy, k, t, o) {
    const h = clamp((t - hop) / 0.6, 0, 1), air = h < 1 ? Math.sin(Math.PI * h) : 0, y = Math.sin(t * 1.9) * 2 - air * 90, tip = (o.pitch || 0) - (h < 1 ? bell(h) * 0.08 : 0); me = { x, gy: gy - air * 52 * k, k, p: tip, l: o.lean || 0, y }; if (k * 1115 < 40) return;
    scooter(c, x, gy - air * 52 * k, k, 'green', c2 => { if (o.drawn || !photoMe(c2, o.lean)) tilted(c2, () => drawnMe(c2, t, o)); }, o.a, tip, y);
  }

  const MINE = 'My own estimates';
  const got = q => SUM.reduce((a, g, i) => { const u = seg(q, i + 1.12, i + 1.93); return a + g.n * lerp(u, smooth(u), 0.6); }, 0);
  function drums(c, x, y, f, n, on = 1) {
    const cw = f * 0.72, ch = f * 1.42, gap = f * 0.1, comma = f * 0.3, w = cw * 5 + gap * 3 + comma + f * 0.5; if (!c) return w; const one2 = n % 10, ten = Math.floor(n / 10) % 10 + Math.max(0, one2 - 9), hun = Math.floor(n / 100) + Math.max(0, n / 10 % 10 - 9) * (one2 > 9 ? one2 - 9 : 0);
    [hun, ten, one2, 0, 0].forEach((d, i) => {
      const px = x + i * (cw + gap) + (i > 1 ? comma - gap : 0), k = Math.floor(d + 1e-6), e = d - k, lone = i < 4 && (i ? n < [0, 10, 1, 1][i] : n < 100), draw = (m, dy) => K.type(c, String((m % 10 + 10) % 10), px + cw / 2, y + f * 0.36 + dy, f, { body: true, align: 'center', col: lone && e < 0.02 ? '#5C7567' : C.white });
      rect(c, C.dk, px, y - ch / 2, cw, ch, f * 0.16); c.save(); c.beginPath(); c.rect(px, y - ch / 2, cw, ch); c.clip(); const up = (1 - seg(on, i * 0.12, 0.5 + i * 0.12)) * ch; draw(k, -e * ch + up); if (e > 1e-3) draw(k + 1, (1 - e) * ch + up); c.restore();
    });
    K.type(c, ',', x + 2 * (cw + gap) - gap + comma * 0.22, y + f * 0.36, f, { body: true, col: n < 10 ? '#5C7567' : C.white }); return w;
  }
  function dash(c, q) {
    const up = smooth(seg(q, 4.06, 4.34)); if (q < 0.06 || up >= 1) return; const { W } = v0, d = DB, on = smooth(seg(q, 0.44, 0.8)), n = got(q), cnt = seg(q, 0.56, 0.96);
    c.save(); c.translate(0, -up * (d.h + 6)); rect(c, C.ink, -W, -v0.H, W * 3, v0.H + d.h);
    if (on > 0) {
      rect(c, C.dk, d.x, d.ty, d.w * on, d.th);
      if (q < 4.08) SUM.forEach((g, i) => { const w = clamp(n - before(i), 0, g.n) / ALL * d.w; if (w > 0) rect(c, g.col, DB.part[i].x, d.ty, w, d.th); });
      c.fillStyle = '#6F8A7B'; for (let i = 0; i <= 42; i++) { const x = d.x + d.w * i / 42; if (x > d.x + d.w * on + 1) break; const big = i % 7 === 0; if (d.w < 500 && !big && i % 7 !== 0 && i % 2 && d.w < 330) continue; c.fillRect(x - 0.5, d.ty + d.th + 2.5, 1, big ? 5 : 3); }
      { const x = d.x + d.w * n / ALL * on; c.fillStyle = C.white; K.poly(c, [[x - 1.6, d.ty - 3], [x + 1.6, d.ty - 3], [x + 1.6, d.ty + d.th + 4], [x - 1.6, d.ty + d.th + 4]]); c.fill(); }
    }
    if (cnt > 0) { const w = drums(c, d.lx, d.ly, d.f, n, cnt); c.save(); c.beginPath(); c.rect(d.lx + w, 0, W, d.h); c.clip(); if (d.lx + w + K.width(c, 'of 42,000', d.f, { body: true }) + 6 < W - v0.pad - Math.max(...d.said.map(s => K.width(c, s, d.tf, { body: true }))))  K.type(c, 'of 42,000', d.lx + w, d.ly + d.f * 0.36 + (1 - smooth(seg(cnt, 0.5, 1))) * d.f * 2, d.f, { body: true, col: '#BFD5C8' }); c.globalAlpha = smooth(seg(cnt, 0.6, 1)); d.said.forEach((s, i, a) => K.type(c, s, W - v0.pad, d.ly + d.tf * (0.36 + (i - (a.length - 1) / 2) * 1.12), d.tf, { body: true, align: 'right', col: '#9DB5A7' })); c.restore(); }
    c.restore();
  }

  const TOPS = [
    [['#E8CFA2', '#CDB184', 0], ['#C2553F', '#9E4231', 1], [C.white, C.white2, 2], ['#8FB3E0', '#7296C4', 1], ['#F2B9A6', '#D79A86', 0], [C.dk, C.ink, 2]],
    [[C.dk, C.ink, 0], [C.white, C.white2, 1], ['#8B3A2E', '#6E2C22', 2], ['#5A6F93', '#48597A', 0]],
    [[C.white, C.white2, 1], [C.amber, C.amber2, 0], ['#C2553F', '#9E4231', 2], [C.dk, C.ink, 0]],
  ];
  const crate = c => { line(c, C.ink, 24, 'M-190 660 L60 660'); rect(c, C.white, -206, 400, 262, 248, 18); rect(c, '#AEB7C0', -206, 470, 262, 14); rect(c, '#2B5CE8', -106, 430, 62, 40, 8); };
  const look = (i, j) => ({ top: TOPS[i][j][0], top2: TOPS[i][j][1], skin: TOPS[i][j][2], leg: i < 2 ? C.ink : '#1B2C5E', leg2: C.ink, helm: j % 2 ? C.ink : C.white, hair: j % 3 === 1 ? 'w' : j % 3 ? 'm' : '', tie: C.white, mood: 0.8 });
  const unit = (i, j) => { const k = BK.k, h = 1150 * k + 2; return K.art('ath-u' + i + j, 1130 * k, h, g => scooter(g, 560 * k, h - 1, k, ['mint', 'green', 'work'][i], c2 => rider(c2, look(i, j)), j * 1.3, 0, 0, i === 2 ? { under: crate } : null)); };
  const HOTK = 1.75, hotOne = () => { const k = BK.k * HOTK, h = 1330 * k + 2; return K.art('ath-hot', 1130 * k, h, g => scooter(g, 560 * k, h - 1, k, 'mint', c2 => rider(c2, { top: S.HOT, top2: '#C9340F', leg: C.ink, leg2: C.ink, helm: C.ink, up: 1, mood: 1 }), 0.4)); };
  const who = (i, n) => Math.floor(hash(n * 1.7 + i * 50 + 3) * TOPS[i].length);
  const spot = (i, n) => { const b = BK.list[i], r = Math.floor(n / b.cols); return [b.x + BK.m + (n % b.cols + 0.5) * b.px, b.y + b.h - 3 - r * b.rh, r]; };
  const rowOf = (i, r) => { const b = BK.list[i], k = BK.k, h = 1150 * k + 2; return K.art('ath-r' + i + '-' + r, b.w + 260 * k, h, g => { for (let n = r * b.cols; n < Math.min(SUM[i].n, (r + 1) * b.cols); n++) if (i || n !== BK.hot) g.drawImage(unit(i, who(i, n)), spot(i, n)[0] - b.x - 430 * k, 0, 1130 * k, h); }); };
  const toy = { i: -1, t0: -99, me: false, seen: [] };
  const say = str => { const e = document.getElementById('ath-say'); if (e && e.textContent !== str) e.textContent = str; };
  function hoot(i, t, me) { toy.i = i; toy.t0 = t; toy.me = !!me; if (!me) return; say(`${SUM[i].num} ${SUM[i].name.toLowerCase()}: ${SUM[i].way[0].toLowerCase()}${SUM[i].way.slice(1)}.`); if (!toy.seen.includes(i)) { toy.seen.push(i); S.journey.found('ather', toy.seen.length); } if (S.still && S.journey.redraw) S.journey.redraw(); }
  const hopOf = (i, n, age) => { const b = BK.list[i], d = age - 0.15 - (n % b.cols) / b.cols * 0.7 - (i ? 0 : 0.02) * Math.floor(n / b.cols); return d > 0 && d < 0.4 ? Math.sin(Math.PI * d / 0.4) : 0; };
  function blocks(c, q, t, dx) {
    if (q < 4.06 || dx < -v0.W * 1.1) return; const { W } = v0, bk = BK, k = bk.k, age = t - toy.t0, here = Math.abs(q - 5) < 0.09, live = here && !v0.still && age < 2.6, h = 1150 * k + 2;
    if (here && !v0.still && age > 3.4) hoot((toy.i + 1) % 3, t);
    SUM.forEach((g, i) => {
      const b = bk.list[i], s = DB.part[i], e = bk.wide ? [4.21, 4.11, 4.06][i] : 4.1 + i * 0.06, lo = smooth(seg(q, e, e + (bk.wide ? 0.36 : 0.34))), hi = smooth(seg(q, e + (bk.wide ? 0.07 : 0.04), e + (bk.wide ? 0.4 : 0.36))), sx = bk.wide ? smooth(seg(q, e + 0.02, e + 0.36)) : smooth(seg(q, e - 0.06, e + 0.18)),  x0 = lerp(s.x, b.x, sx) + dx, x1 = lerp(s.x + s.w, b.x + b.w, sx) + dx, y0 = lerp(s.y, b.y, hi), y1 = lerp(s.y + s.h, b.y + b.h, lo);
      c.fillStyle = g.col; c.fillRect(x0, y0, x1 - x0, y1 - y0 + 0.6); const ry = y1 - b.y - b.h;
      tally(c, i, x0, y0, x1, y1, bk.wide ? 0 : smooth(seg(q, [4.58, 4.47, 4.5][i], [4.86, 4.72, 4.74][i])), dx);
      if (q > 4.4) {
        c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); const wave = live && toy.i === i;
        for (let r = b.rows - 1; r >= 0; r--) {
          const a = 4.42 + i * 0.03 + 0.22 * r / b.rows, u = out(seg(q, a, a + 0.26)), go = Math.pow(seg(q, 5 + 0.1 * hash(r + i * 7), 5.42), 2), sl = -(1 - u) * (b.w + 60 * k) + go * (b.w + 200 * k); if (!u || go >= 1) continue;
          if (!wave) { const p = rowOf(i, r); c.drawImage(p, b.x + dx + sl - 130 * k, spot(i, r * b.cols)[1] + ry - h + 1, b.w + 260 * k, h); }
          else for (let n = r * b.cols; n < Math.min(g.n, (r + 1) * b.cols); n++) { if (!i && n === bk.hot) continue; const [x, y] = spot(i, n), up = hopOf(i, n, age); c.drawImage(unit(i, who(i, n)), x + dx - 560 * k, y - h + 1 - up * bk.p * 0.45, 1130 * k, h); if (up > 0.2) dot(c, C.lamp, x + dx + 330 * k, y - 615 * k - up * bk.p * 0.45, 74 * k); }
          if (!i && r === Math.floor(bk.hot / b.cols)) { const [x, y] = spot(0, bk.hot), hh = 1330 * k * HOTK + 2, up = wave ? hopOf(0, bk.hot, age) : 0; c.drawImage(hotOne(), x + dx + sl - 560 * k * HOTK, y + ry - hh + 1 + 180 * k - up * bk.p * 0.8, 1130 * k * HOTK, hh); }
        }
        c.restore();
      }
    });
    if (toy.i >= 0 && here && (v0.still ? toy.me : age < 2.6)) { const b = bk.list[toy.i], pop = v0.still ? 1 : back(seg(age, 0.1, 0.4)) * (1 - seg(age, 2.35, 2.55)), f = bk.wide ? 20 : bubF(toy.i), p = toy.i ? [b.x + b.w * 0.5, b.y + (bk.wide ? bk.lh + 52 : (b.h + f * 2.15 + 10) / 2)] : spot(0, bk.hot).map((z, j) => j === 1 ? z - 1190 * bk.k * HOTK - (v0.still ? 0 : hopOf(0, bk.hot, age) * bk.p * 0.8) : z - 60 * bk.k); if (pop > 0.01 && f >= 12) K.bubble(c, p[0] + dx, p[1], SUM[toy.i].way, { size: f, bg: C.white, ink: C.ink, pop, right: W }); }
  }
  const bubF = i => { const b = BK.list[i], high = (b.h - 16) / 2.15; return Math.min(v0.short ? 14 : 16, high < 12 && b.h > 37 ? 12 : high, (b.w - 13) / (K.width(ctxOf(), SUM[i].way, 100, { body: true }) / 100 + 1.7)); };
  function tally(c, i, x0, y0, x1, y1, u, dx) {
    const bk = BK, b = bk.list[i], g = SUM[i], nf = bk.nf, ns = bk.ns[i], w = x1 - x0, h = y1 - y0, side = bk.wide ? bk.in[i] : 7, low = bk.wide ? bk.base : ns * 0.7 + clamp((b.h - ns * 0.7 - nf * 1.25) / 2, 1, 7), s = Math.min(1, (h - 3) / (low + 4), (w - 3) / (bk.nw[i] + side * 1.5)), a = seg(s, 0.3, 0.45); if (!a) return;
    const names = bk.said[i], dr = bk.wide ? bk.drop : nf * 1.2, hm = Math.min(b.h - 1, low + dr + nf * (names.length * 1.15 - (bk.wide ? 0.85 : 0.6))), wm = Math.min(b.w - 1, bk.sw[i] + side + 10), a2 = a * seg(h, hm - 9, hm) * seg(w, wm - 14, wm);
    const put = (col, on) => { const x = u ? lerp(x0 + side * s, bk.lx + dx, u) : x0 + side * s, y = y0 + low * s; c.globalAlpha = a * on; c.save(); c.translate(x, y); c.scale(s, s); K.type(c, g.num, -ns * 0.03, 0, ns, { col }); c.restore(); if (a2 > 0) { c.globalAlpha = a2 * on; names.forEach((t, j) => K.type(c, t, x, y + dr + nf * j * 1.15, nf, { body: true, col })); } };
    if (u < 0.22) { c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); put(g.ink, 1 - smooth(u / 0.22)); c.restore(); }
    if (u > 0) { c.save(); c.beginPath(); c.rect(-v0.W, 0, v0.W + x0, G); c.clip(); put(C.ink, 1); c.restore(); }
  }


  function drive(c, q, t, v, o = {}) {
    const { W, H } = v, cam = q * D, off = i => (i - q) * D, du = seg(q, 5.02, 5.52), inn = q > 0 && q < 1;
    const f = q < 0 ? q + 1 : q - Math.floor(q), acc = q > 0 && f > 0 ? bell(seg(f, 0, 0.45)) : 0, brk = q < 5 ? bell(seg(f, 0.55, 1)) : 0, pitch = o.pitch === undefined ? -0.05 * acc + 0.04 * brk : o.pitch, lean = o.lean === undefined ? 0.05 * acc - 0.035 * brk : o.lean;
    c.fillStyle = C.green; c.fillRect(-W, -H, W * 3, H * 3);
    if (q < ZE || q >= 1) { const a = q < 1 ? seg(q, -0.18, -0.5) : v.wide ? 1 : 1 - seg(q, 4.3, 4.7);  if (a > 0) { c.globalAlpha = a; clouds(c, cam, t); c.globalAlpha = 1; } far(c, cam, t); near(c, cam); }
    if (q > -0.62 && q < 1) { board(c, clamp(q, 0, 1), q < 0 ? off(0) : 0, t); const a = seg(q, 0.6, 0.98); if (a > 0) { c.globalAlpha = a; clouds(c, D, t); c.globalAlpha = 1; } }
    lot(c, q); winks(c, q, t); if (q >= 0.26 && q < 0.8) { const z = zoom(q), k = z.r * KR.cw / CW; c.save(); c.translate(z.x, z.y); c.scale(k, k); four(c, q); c.restore(); } if (inn) fly42(c, q);
    places(c, q, off, t, v);
    if (q > 1) posts(c, cam, v);
    if (q > 4.06) { dash(c, q); blocks(c, q, t, q > 5 ? off(5) : 0); }
    if (o.live && q > -0.12 && q < 0.2 && warm < 12) { const a = laneOf(warm, 0); if (a.n >= 35) { c.drawImage(a, 0, 0, a.width, a.height, 8, G + 24, 3, 3); warm++; } }
    rect(c, C.road, -W, G, W * 3, H * 2);
    const my = v.short ? G + 58 : v.bot + 6, ds = 120; c.fillStyle = C.green; if (v.wide || v.VH >= 500) for (let x = -((cam % ds) + ds) % ds - ds; x < W; x += ds) c.fillRect(x, my, 62, 5);
    if (du > 0) dusk(c, cam, t, du, G, v);
    rect(c, C.ink, -W, G - 1.5, W * 3, 3);
    if (q > 2 && q < 4) prices(c, q);
    if (o.live) words(q, du, off);
    if (q > 3 && q < 4.8) newBike(c, q, t, v);
    const z = zAt(q), hx = q > 5 ? lerp(X[5], X[6], smooth(seg(q, 5, LEN - 0.5))) : mix(X, q), a = roll(q);
    if (du > 0) beam(c, hx, z, du, W);
    if (o.apart) return g => him(g, hx, G, k0 * z, t, { a, pitch, lean });
    const lower = v.short && q <= 4.06; if (lower) dash(c, q);
    him(c, hx, G, k0 * z, t, { a, pitch, lean });
    if (q <= 4.06 && !lower) dash(c, q);
    if (o.live) behind(q);
  }
  const zAt = q => q > 2 && q < 3 ? lerp(Z[2], Z[3], smooth(seg(q, 2, 2.18))) : v0.short && q > 1 && q < 2 ? lerp(Z[1], Z[2], smooth(seg(q, 1.82, 2))) : v0.wide && !v0.short && q > 4 && q < 5 ? lerp(Z[4], Z[5], smooth(seg(q, 4.56, 5))) : mix(Z, q);
  let ROLL = [0]; const BITS = 60, where = q => q * D + (q > 5 ? lerp(X[5], X[6], smooth(seg(q, 5, LEN - 0.5))) : mix(X, q)) - X[0];
  function rolled() { ROLL = [0]; for (let i = 1; i <= Math.ceil(LEN * BITS) + 1; i++) ROLL.push(ROLL[i - 1] + (where(i / BITS) - where((i - 1) / BITS)) / (R * k0 * zAt((i - 0.5) / BITS))); }
  const roll = q => { if (q <= 0) return q * D / (R * k0); const i = Math.min(ROLL.length - 2, Math.floor(q * BITS)); return lerp(ROLL[i], ROLL[i + 1], q * BITS - i); };
  function words(q, du, off) {
    const W = v0.W; B.forEach((b, i) => { if (!b.el) return; const o = Math.round(off(i) * 2) / 2, d = clamp(o, -W * 1.3, W * 1.3); if (b.dx !== d) { b.dx = d; b.el.style.setProperty('--dx', d + 'px'); } });
    const b = B[0]; if (b.el) { const u = clamp(q, 0, 0.6), z = zoom(u), x = q <= 0 ? b.dx : z.x + (v0.pad - KR.cx) * z.r - v0.pad, y = z.y + (b.top - KR.cy) * z.r - b.top, id = x.toFixed(1) + '|' + y.toFixed(1); if (b.at !== id) { b.at = id; const s = b.el.style; s.setProperty('--lx', x.toFixed(1) + 'px'); s.setProperty('--ty', (q <= 0 ? 0 : y).toFixed(1) + 'px'); s.setProperty('--z', q <= 0 ? 1 : z.r.toFixed(4)); } }
    const k = B[5], dk = du > 0.4; if (k.el && k.dk !== dk) { k.dk = dk; k.el.classList.toggle('dusk', dk); }
  }
  function dusk(c, cam, t, du, gs, v) {
    const { W, H, VH } = v; c.globalAlpha = du; const sky = c.createLinearGradient(0, 0, 0, gs); sky.addColorStop(0, '#14342A'); sky.addColorStop(0.72, '#17483A'); sky.addColorStop(1, C.deep); c.fillStyle = sky; c.fillRect(-W, -H, W * 3, H + gs);
    { const mr = v.short ? 16 : Math.min(30, W * 0.066), my = lerp(gs * 0.7, v.short ? 50 : VH * 0.2, du); c.save(); c.translate(W * 0.8, my); c.scale(mr / 30, mr / 30); fill(c, C.pale, 'M-8 -29 C12 -32 30 -18 30 2 C30 20 14 32 -4 29 C-14 27 -22 21 -26 13 C-8 18 8 10 9 -6 C9 -17 2 -25 -8 -29 Z'); c.restore(); }
    rect(c, '#0C241C', -W, gs, W * 3, H * 2); c.save(); c.translate(0, gs - G); c.globalAlpha = du * 0.13; far(c, cam, t); near(c, cam); c.globalAlpha = du; far(c, cam, t, true); c.restore(); c.globalAlpha = 1;
  }
  const SOFT = 0.75, LAND = 0.8, bend = (x, a, b, u, w) => { const y = x * x, z = y * x; return (2 * z - 3 * y + 1) * a + (z - 2 * y + x) * u + (3 * y - 2 * z) * b + (z - y) * w; };
  const road = s => { const q = s - 0.5; if (!led || v0.still) return q; if (q < 0) return bend(clamp(q / 0.5 + 1, 0, 1), -0.5, 0, 0.5, 0.5 * (1 - SOFT)); if (q >= 5) return bend(clamp((q - 5) / (LEN - 5.5), 0, 1), 5, LEN - 0.5, (LEN - 5.5) * (1 - SOFT), LEN - 5.5); const i = Math.floor(q); return bend(q - i, i, i + 1, 1 - SOFT, LAND); };
  function draw(c, s, t, v) { drive(c, road(s), t, v, { live: true }); if (!v.still && Math.abs(s - 0.5) < 0.12) { wake(); laneBite(3); } }
  function beam(c, x, z, u, W) { const [lx, ly] = lamps(x, z), g2 = c.createLinearGradient(lx, 0, lx + W * 0.75, 0); g2.addColorStop(0, 'rgba(255,231,174,.62)'); g2.addColorStop(1, 'rgba(255,231,174,0)'); c.save(); c.globalAlpha = u; c.fillStyle = g2; K.poly(c, [[lx, ly - 24 * k0 * z], [lx + W, ly - 120 * k0 * z], [lx + W, G + 1], [lx + 900 * k0 * z, G + 1], [lx, ly + 30 * k0 * z]]); c.fill(); c.restore(); }
  function posts(c, cam, v) {
    const k = v.short ? 0.62 : v.wide ? 1.15 : 0.95, top = Math.round(v.VH * (v.short ? 0.12 : 0.17)), arm = `M0 ${G} L0 ${(top + 46 * k).toFixed(1)} Q0 ${top} ${(46 * k).toFixed(1)} ${top} L${(62 * k).toFixed(1)} ${top}`;
    for (const i of [1.5, 2.5, 3.5]) { const x = v.W * 0.5 + D * i - cam; if (x < -120 * k || x > v.W + 30) continue;
      c.save(); c.translate(x, 0); line(c, C.deep, 9 * k, arm, 'butt'); rect(c, C.deep, -9 * k, G - 40 * k, 18 * k, 40 * k, 3); rect(c, C.lamp, 58 * k, top + 3 * k, 38 * k, 8 * k, 4 * k); rect(c, C.deep, 52 * k, top - 7 * k, 50 * k, 12 * k, 5 * k); c.restore(); }
  }

  function number(c, id, dx, col) { const n = num[id]; K.type(c, n.t, n.x + dx, n.y, n.s, { col }); }
  function places(c, q, off, t, v) {
    const { W } = v, wide = v.wide, see = (dx, w) => dx > -w && dx < W + 40;
    let dx = off(1); if (q >= 1 && see(dx, wr.k42 + 60)) number(c, 'k42', dx, C.ink);
    dx = off(2); if (see(dx, wr.k28 + 60) || see(dx + SH.x, SH.w + 400)) {
      const x = SH.x + dx, w = SH.w, h = SH.h, open = smooth(seg(q, 2.1, 2.36));
      if (!wide) { rect(c, C.white, x, -40, w, G + 40); rect(c, C.white2, x, G - h - 30, w, 6); const ww = Math.min(w * 0.12, 96), room = G - h - 64 - bbot.k28 - 22, wh = Math.min(room, ww * 1.35), wy = bbot.k28 + 22 + (room - wh) / 2, ph = Math.min(wh * 1.9, ww * 2.2); if (wh > 40) [0.17, 0.62].forEach((u, i) => { const wx = x + w * u; rect(c, C.dk, wx, wy, ww, wh); if (i) { c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); K.person(c, 1, wx + ww * 0.46, wy + wh + ph * 0.48, ph, { mode: 'athr' }); c.restore(); } rect(c, C.deep, wx - ww * 0.34, wy, ww * 0.32, wh); rect(c, C.deep, wx + ww * 1.02, wy, ww * 0.32, wh); rect(c, C.white2, wx - ww * 0.36, wy + wh, ww * 1.72, 6); }); }
      number(c, 'k28', dx, C.ink); shop(c, x + w * 0.03, G, w * 0.94, h, open, back(seg(q, 2.1, 2.42), 1.2), t); if (SH.bh) { const y = G - h * 0.93; rect(c, C.ink, x - 5, y - SH.bh, w + 10, SH.bh + h * 0.012, 3); K.type(c, 'Opening soon', x + w * SH.sx, y - SH.bh / 2 + SH.f * 0.36, SH.f, { body: true, align: 'center', col: C.white }); } else signBoard(c, x + w * SH.sx, Math.min(G - h * 0.965, G - h + 5), 'Opening soon', SH.f, back(seg(q, 1.78, 2))); placard(c, PU.x + dx, G, PU.w, PU.h, PU.f); queue(c, q, dx, t, v);
    }
    dx = off(3); if (see(dx, wr.k5 + 60) || see(dx + MN.x[0], W)) { number(c, 'k5', dx, C.ink); coins(c, q, dx, t, v); }
    if (q < 2.44 || q > 3 && !see(dx + MN.x[0], W)) swop.age = 0;
    dx = off(4); if (see(dx, W * 1.1)) { depot(c, dx, v); number(c, 'k8', dx, C.ink); }
  }
  function queue(c, q, dx, t, v) {
    const wide = v.wide, h = PU.ph, door = PU.x - h * 0.3, st = h * (wide ? 0.38 : 0.34), n = clamp(Math.floor((door - PU.from - h * 0.2) / st), 1, wide ? 12 : 4);
    for (let i = n; i >= 1; i--) { const u = ((t * 0.4 - i * 0.06) % 1 + 1) % 1; K.person(c, QU[(i - 1) % QU.length], door - i * st + dx, G - (v.still ? 0 : bell(seg(u, 0, 0.17)) * h * 0.045), h * (0.94 + hash(i) * 0.1), { mode: 'athr', pose: 'stand' }); }
    const u = v.still ? 0.6 : t, up2 = Math.abs(Math.sin(u * 3.4)), z = h / 300, a = 0.52, e = 1.86; c.save(); c.translate(door + dx, G); c.scale(z, z); Hero.draw(c, Hero.pose({ y: -up2 * 12, hip: (1 - up2) * 7, aN: a, eN: e, aF: -0.2, smile: 1, eye: u * 0.31 % 1 < 0.04 ? 0 : 1 }), S.HOTPAL);
    c.translate(56, -204 - up2 * 12 + (1 - up2) * 7); c.rotate(0.12); rect(c, C.ink, -15, -46, 31, 54, 6); rect(c, C.green, -10.5, -40, 22, 40, 3); c.strokeStyle = C.ink; c.lineWidth = 5.5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-5, -20); c.lineTo(-1, -14); c.lineTo(6.5, -27); c.stroke(); c.restore();
    const pop = v.still ? 1 : back(seg(q, 1.84, 1.93)) * (1 - seg(q, 2.07, 2.14)), f = wide && !v.short ? 19 : 13, top = G - h * 1.06, roof = G - SH.h * 0.93; if (pop > 0.01 && (!SH.bh || top - f * 2.15 - 10 > roof)) K.bubble(c, door + dx + h * 0.02, top, 'Booked!', { size: f, bg: C.white, ink: C.ink, pop, right: v.W });
  }
  const tagged = (c, a) => { c.save(); c.translate(766, 520); c.rotate(a); line(c, C.ink, 13, 'M0 0 L0 84'); K.poly(c, [[-104, 134], [-52, 70], [52, 70], [104, 134], [104, 372], [-104, 372]]); c.fillStyle = C.white; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 15; c.lineJoin = 'round'; c.stroke(); dot(c, C.ink, 0, 112, 17); K.type(c, '\u20B9', 0, 330, 226, { align: 'center', col: C.ink }); c.restore(); };
  const HOP = 1.9;
  const swing = (t, i) => { const d = swop.age - (i ? HOP + 0.82 : HOP); return 0.05 * Math.sin(t * 1.7 + i * 2) + (d > 0 ? Math.exp(-d * 2.4) * Math.sin(d * 11) * 0.5 : 0); };
  const swop = { age: 0, t: 0 }, RIDES = Object.assign({}, S.HOTPAL, { helm: C.ink, shoe: C.ink, sole: null, bottom: C.ink, bottom2: '#09110D' }); let clink = -9;
  const paid = q => PAY[0].n * seg(q, 2.44, 2.91);
  function band(c, i, x, low, hop) {
    const { w, h, bf: f } = MN, e = w * 0.11, r = w / 2 + 1.5, say = BAND[i], bh = f * (1.16 * say.length + 0.72), y = low - Math.max((PAY[1].n * h - e) / 2, bh / 2 + 2) - hop, y0 = y - e * 0.8 - bh / 2, y1 = y0 + bh; if (!f || y0 > G) return;
    c.fillStyle = C.white; c.beginPath(); c.moveTo(x - r, y0); c.ellipse(x, y0, r, e, 0, Math.PI, 0, true); c.lineTo(x + r, y1); c.ellipse(x, y1, r, e, 0, 0, Math.PI); c.closePath(); c.fill();
    say.forEach((s2, j) => K.type(c, s2, x, y + f * (0.35 + 1.16 * (j - (say.length - 1) / 2)), f, { body: true, align: 'center', col: C.ink }));
  }
  function coins(c, q, dx, t, v) {
    if (MN.none) return;
    if (v.still) swop.age = 9; else { if (Math.abs(q - 3) < 0.1 || (swop.age > HOP && swop.age < HOP + 1.1)) swop.age += clamp(t - swop.t, 0, 0.1); swop.t = t; }
    const { w, h, k } = MN, n = paid(q), u = seg(swop.age, HOP, HOP + 0.85), top = [], ring = v.still ? 9 : t - clink, e = w * 0.11;
    PAY.forEach((p, i) => {
      const m = Math.min(n, p.n), x = MN.x[i] + dx, low = G + (p.n - m) * h, a = coin(i, w, h); let y = low;
      for (let l = 0; l < p.n; l++) { const up2 = bell((ring - l * 0.009) / 0.32) * h * (0.6 + 1.9 * l / p.n); y = low - l * h; if (y - h - e < G) c.drawImage(a, x - w / 2 - 1 + (hash(l * 3.1 + i * 7) - 0.5) * w * 0.028, y - h - e - 1 - up2, w + 2, h + w * 0.22 + 2); }
      band(c, i, x, low, bell((ring - 0.06) / 0.32) * h * 1.3);
      const thud = bell((ring - p.n * 0.009 - 0.5) / 0.2) * 14, land = (i ? bell(seg(swop.age, HOP + 0.82, HOP + 1.08)) * 16 : 0) + thud, off2 = i ? 0 : bell(seg(swop.age, HOP, HOP + 0.25)) * 12, on2 = i ? u >= 1 : u <= 0, wob = bell((ring - p.n * 0.009) / 0.5) * Math.max(h * 3.6, 16),  gy = Math.min(G - 2, low - p.n * h) + e * 0.3 - wob; top[i] = gy;
      scooter(c, x, gy, k, p.pal, on2 ? c2 => rider(c2, { t, top: S.HOT, top2: '#C9340F', leg: C.ink, helm: C.ink, up: i ? 0.9 + (v.still ? 0 : 0.1 * Math.sin(t * 9)) : 0, mood: i ? 1 : -0.8, nod: i ? 0 : 0.1 + (v.still ? 0 : 0.03 * Math.sin(t * 2.1)) }) : null, 0.4, 0, land - off2, { top: c2 => tagged(c2, v.still ? 0 : swing(t, i)) });
    });
    if (u > 0 && u < 1) { const s = 1100 * k / 300, a = [MN.x[0] - 230 * k, top[0] - 120 * k], b = [MN.x[1] - 230 * k, top[1] - 120 * k], x = lerp(a[0], b[0], u) + dx, y = lerp(a[1], b[1], u) - bell(u) * w * 0.24; c.save(); c.translate(x, y); c.scale(s, s); Hero.draw(c, Hero.moves.leap.f(0.3 + 0.58 * u), RIDES); c.restore(); }
  }
  function prices(c, q) {
    const dx = (3 - q) * D, f = MN.f, s = Math.max(12, f * 0.6), a = seg(q, 2.4, 2.5); if (!a || dx < -v0.W * 1.2 || MN.none) return; const [w4, w5] = PAY.map(p => K.width(c, p.of, s, { body: 400 })), apart = (w4 + w5) / 2 + 7 < MN.x[1] - MN.x[0];
    PAY.forEach((p, i) => { const x = MN.x[i] + dx, y = G + f * 1.08, sum = rupees(p.sum);  c.globalAlpha = a;
      const w1 = K.width(c, rupees(p.sum), f), w2 = K.width(c, 'a month', s, { body: true }); if (w1 + w2 + s * 1.4 < MN.x[1] - MN.x[0]) { const x0 = x - (w1 + w2 + s * 0.4) / 2; K.type(c, sum, x0, y, f, { col: C.ink }); K.type(c, 'a month', x0 + w1 + s * 0.4, y, s, { body: true, col: C.ink }); K.type(c, p.of, x, y + s * 1.2, s, { body: 400, align: 'center', col: C.ink }); }
      else { const three = y + s * 2.4 < v0.bot + (v0.short ? -6 : 12), of = (i2, t2, b2) => K.type(c, t2, x, y + s * 1.2 * i2, s, { body: b2, align: 'center', col: C.ink }); K.type(c, sum, x, y, f, { align: 'center', col: C.ink }); if (three || !apart) of(1, 'a month', true); if (apart) of(three ? 2 : 1, p.of, 400); } });  c.globalAlpha = 1;
  }
  function depot(c, dx, v) {
    const { W } = v, wide = v.wide, x = wide ? W * (v.short ? 0.7 : 0.5) + dx : dx - 10, w = wide ? W * (v.short ? 0.36 : 0.5) + 70 : W + 20, h = NB.h; if (!wide) rect(c, '#E3E8EC', x, -40, w, G + 40); else rect(c, '#E3E8EC', x, G - h, w, h);
    const gx = x + w * (wide ? 0.07 : 0.3), gw = w * (wide ? 0.78 : 0.74), gh = h * (wide ? 0.78 : 0.9); rect(c, '#BCC6CF', gx - 7, G - gh - 7, gw + 14, gh + 7); rect(c, '#D2DAE0', gx, G - gh, gw, gh); c.fillStyle = '#C3CCD4'; for (let y = G - gh + 13; y < G - 4; y += 13) c.fillRect(gx, y, gw, 2.5); if (wide) rect(c, C.blue, x - 8, G - h - (v.short ? 9 : 16), w + 16, v.short ? 13 : 24, 4);
  }
  function newBike(c, q, t, v) {
    const e = q - 4, k = NB.k, dx = e < 0 ? -e * D : (e * 0.5 + Math.pow(e, 1.5) * 1.8) * (v.W + 900 * k), x = NB.x + dx; if (x > v.W + 760 * k || k < 0.02) return; const go = v.still ? 0 : bell(seg(e, 0, 0.4)), look2 = !v.still && Math.abs(e) < 0.1 && Math.sin(t * 0.7) > 0.55;
    scooter(c, x, G, k, 'job', c2 => rider(c2, { t, top: '#DCE1E6', top2: '#AEB7C0', leg: C.ink, helm: C.blue, hair: 'm', skin: 1, mood: 0.9, nod: v.still ? 0 : 0.02 * Math.sin(t * 1.7), up: look2 ? 0.95 : 0 }), e > 0 ? dx / (R * k) : -dx / (R * k), -0.05 * go, v.still ? 0 : Math.sin(t * 2.1) * 1.6, { under: c2 => bigBox(c2, NB.f) });
  }

  const DARK = '#1B1715', RED = '#D8382C';
  let CREW = [];
  const TOLD = { wide: { back: 0.26, ride: [0.05, 0.3], foot: [0.29, 0.36], count: [0.22, 0.62], go: 0.7 }, tall: { back: 0.25, ride: [0.05, 0.3], foot: [0.29, 0.37], count: [0.12, 0.67], go: 0.75 } }, THREE = 3;
  const dusky = j => { const k = LT.k * CREW[j][1]; return K.art('ath-w' + j, 1260 * k, 1190 * k, g2 => { const keep = [C.ink, C.dk]; C.ink = '#15110F'; C.dk = '#241D19'; rubber = '#15110F'; rim = '#4B403A'; glow = '#8B7350'; scooter(g2, 640 * k, 1180 * k, k, 'dusk', c2 => rider(c2, { hair: CREW[j][2], top: '#4A3F39', top2: '#3C332E', arm: '#40362F', leg: '#2E2622', leg2: '#251F1B', helm: '#5B4E46', shoe: '#1D1815', sk: '#6B5140', sk2: '#574132', eye: '#9A8B7C', tie: '#6B5140', lip: '#3B2A21', mood: 0.35, lean: CREW[j][6], nod: -0.1 - CREW[j][6] * 0.6 }), 0); [C.ink, C.dk] = keep; rubber = C.ink; rim = C.white2; glow = C.lamp; }); };
  const BARS = (() => { const l = (x0, x1, y) => `M${x0} ${y} L${x0 + 8} ${y - 8} L${x1 - 8} ${y - 8} L${x1} ${y} L${x1 - 8} ${y + 8} L${x0 + 8} ${y + 8} Z`, u = (x, y0, y1) => `M${x} ${y0} L${x + 8} ${y0 + 8} L${x + 8} ${y1 - 8} L${x} ${y1} L${x - 8} ${y1 - 8} L${x - 8} ${y0 + 8} Z`; return [l(10, 52, 8), u(54, 10, 48.5), u(54, 51.5, 90), l(10, 52, 92), u(8, 51.5, 90), u(8, 10, 48.5), l(10, 52, 50)]; })(), LIT = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
  function hood(c, y) { const r = LT.r, x = LT.x; c.fillStyle = '#0B0908'; c.beginPath(); c.arc(x, y, r * 1.24, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(x, y - r * 1.02, x - r * 1.24, y - r * 0.08); c.fill(); }
  const DOWN = 'M31 3 L39 11 L39 55 L31 63 L23 55 L23 11 Z M3 50 L14 46 L29.4 70 L29.4 97 Z M59 50 L48 46 L32.6 70 L32.6 97 Z'; let stood = { p: 0, t: 0 };
  const waits = (p, t, v) => { if (Math.abs(p - stood.p) > 0.0015 || t < stood.t) stood = { p, t }; const d = t - stood.t - 1.5; return led && !v.still && d > 0 && d % 2 < 1; };
  function signal(c, on, n, arrow) {
    const L = LT, r = L.r; rect(c, '#3A322E', L.x - r * 0.17, L.y + L.pit * 2 + r, r * 0.34, L.gy - L.y - L.pit * 2 - r); rect(c, '#3A322E', L.bx + L.bw - 4, L.y + L.pit * 0.4, r, r * 0.3);
    rect(c, '#2E2724', L.x - r * 1.42, L.y - r * 1.42, r * 2.84, L.pit * 2 + r * 2.84, r * 0.5);
    for (let i = 0; i < 3; i++) { const y = L.y + i * L.pit; dot(c, '#100D0C', L.x, y, r * 1.12); dot(c, i === on ? [RED, C.amber, C.green][i] : ['#4A1F1A', '#4C3717', '#1B4530'][i], L.x, y, r); hood(c, y); }
    const m = L.bh * 0.075, h = L.bh * 0.68; rect(c, '#2E2724', L.bx, L.by, L.bw, L.bh, r * 0.5); rect(c, '#100D0C', L.bx + m, L.by + m, L.bw - m * 2, L.bh - m * 2, r * 0.3);
    c.save(); c.translate(L.bx + L.bw / 2 - h * 0.31, L.by + (L.bh - h) / 2); c.scale(h / 100, h / 100); BARS.forEach((d, i) => fill(c, n && !arrow && LIT[n] >> i & 1 ? RED : '#2A1613', d)); if (n && arrow) fill(c, RED, DOWN); c.restore();
  }
  function street(c, t, v, o) {
    const { W, VH } = v, L = LT, gy = L.gy, st = Math.max(74, W * (v.wide ? 0.085 : 0.21)), lit = [['#2C1B18', '#3A1F1B', '#4D2520'], ['#2A2119', '#392B1B', '#4B371D'], ['#1B2721', '#1D3529', '#1F4733']][o.on];
    for (let i = 0; i < 3; i++) dot(c, lit[i], L.x, L.y + o.on * L.pit, L.r * lerp(1, [10.4, 6.6, 3.6][i], o.open) + (v.still ? 0 : Math.sin(t * 1.6 - i) * (v.wide ? 6 : 2) * o.open));
    c.save(); c.translate(o.ride * 0.5, 0);
    for (let i = -2; i * st < W * 2.1; i++) { const w = st * (0.74 + 0.22 * hash(i * 1.3 + 2)), h = VH * (0.16 + 0.27 * hash(i * 2.1 + 5)), x = i * st + st * 0.1; rect(c, '#25201C', x, gy - h, w, h); for (let r = 0; r * st * 0.24 < h - st * 0.3; r++) for (let j = 0; j < 3; j++) if (hash(i * 17 + r * 5 + j) > 0.84) rect(c, '#5A4630', x + w * (0.16 + j * 0.27), gy - h + st * (0.14 + r * 0.24), w * 0.15, st * 0.12); }
    c.restore(); c.globalAlpha = o.box; signal(c, o.on, o.n, o.arrow); c.globalAlpha = 1;
    rect(c, '#100D0C', -W * 2, gy, W * 8, VH * 2); dot(c, ['#3B1A16', '#3E2C12', '#15412A'][o.on], L.x, gy + (v.short ? 10 : 15), W * (v.wide ? 0.2 : 0.42), v.short ? 5 : 8);
    { const x0 = L.hx + 480 * L.k, h = 150 * L.k, bar = (x, w, col) => { c.fillStyle = col; K.poly(c, [[x, gy + 9 * L.k], [x + w, gy + 9 * L.k], [x + w - h * 0.4, gy + h], [x - h * 0.4, gy + h]]); c.fill(); }; bar(x0, 34 * L.k, '#8C8073'); for (let i = 0; i < 7; i++) bar(x0 + (120 + i * 92) * L.k, 48 * L.k, '#4A413A'); }
    rect(c, '#EFE5D0', -W * 2, gy - 1.5, W * 8, 3);
  }
  const SMOG = [[-60, -30, 74], [-170, -60, 92], [-20, -110, 80], [-290, -40, 70], [-120, -170, 96], [-260, -150, 84], [-60, -250, 78], [-380, -110, 62], [-190, -290, 72]];
  function smog(c, x, gy, k, t, n, col) { const px = x - 500 * k, py = gy - 60 * k; SMOG.forEach((q, i) => { const u = smooth(clamp(n * (SMOG.length + 1) - i, 0, 1.6) / 1.6); if (u > 0) dot(c, col, px + (q[0] * (0.5 + 0.5 * u) + Math.sin(t * 0.9 + i * 2) * 7) * k, py + (q[1] * (0.4 + 0.6 * u) + Math.cos(t * 1.1 + i) * 6) * k, q[2] * u * k); }); }
  function crew(c, t, x, gy, k, o) {
    CREW.forEach((e, j) => {
      const kk = k * e[1], px = x + (e[0] + e[3] * (1 - glide(seg(o.p, e[4], e[5]), 0.45)) - o.back * (1 + 0.16 * j)) * k; if (px < o.view[0] - 640 * kk || px > o.view[1] + 640 * kk) return;
      const s = kk / (LT.k * e[1]), a = dusky(j); c.drawImage(a, px - 640 * kk, gy - 3 - 1180 * kk + shake(t, j) * kk * o.rev, a.w * s, a.h * s);
      smog(c, px, gy - 3, kk, t, o.smoke, '#38302B'); puffs(c, px, gy - 3, kk, t, o.rev, j * 0.27, '#8A796C');
    });
  }
  function enter(c, p, t, v, A) {
    const { W, H, VH } = v, m = (Worlds.marks || {}).disc || { x: W / 2, y: VH * 0.56, r: W * 0.4 }, L = LT, T = v.wide ? TOLD.wide : TOLD.tall, z0 = Math.max(1.02, m.r / L.r), z1 = L.far;
    const zb = Math.exp(lerp(Math.log(z0), Math.log(z1), glide(seg(p, 0, T.back), 0.5))), z = zb * lerp(1, 1 / z1, smooth(seg(p, T.back - 0.05, T.count[1] + 0.02))), w = (z0 - zb) / (z0 - z1), wide = v.wide, cx = lerp(m.x, L.x, w), cy = lerp(m.y, L.y, w);
    const go = seg(p, T.go, 1), lamp = p < T.count[1] ? 0 : go > 0 ? 2 : 1, n = lamp ? 0 : Math.ceil(lerp(THREE, 0, seg(p, ...T.count))), q = -0.5 - 0.5 * (1 - Math.pow(go, 1.6)), run = (q + 1) * D, late = 1.3 * W * (1 - glide(seg(p, ...T.ride), 0.45)), gone = wide ? 3500 * Math.pow(go, 1.5) : 2700 * Math.pow(seg(go, 0.3, 1), 1.6);
    const foot = smooth(seg(p, ...T.foot)) * (1 - smooth(seg(p, T.count[1] - 0.02, T.go - 0.03))), pitch = 0.05 * bell(seg(p, T.ride[1] - 0.08, T.ride[1] + 0.05)) - 0.075 * bell(seg(go, 0, 0.5)), lean = 0.12 * smooth(seg(p, T.count[1], T.go)) * lerp(1, 0.45, smooth(seg(go, 0, 0.16))) * (1 - seg(go, 0.45, 0.95)), turned = q * D / (R * k0) - late / (R * L.k);
    const s0 = L.k / k0, zw = Math.exp(Math.log(s0) * (1 - smooth(go))), f = Math.abs(s0 - 1) < 1e-3 ? smooth(go) : (s0 - zw) / (s0 - 1), hx = lerp(L.hx, X[0], f), hy = lerp(L.gy, G, f), zr = zw / s0, far1 = run * s0, lx = hx + (L.x - L.hx - far1) * zr, ly = hy + (L.y + L.pit * 2 - L.gy) * zr, big = L.r * zr + Math.pow(seg(go, 0, 0.8), 1.5) * Math.hypot(Math.max(lx, W - lx), H) * 1.1;
    if (go < 0.8) {
      rect(c, DARK, 0, 0, W, H); c.save(); c.translate(cx, cy); c.scale(z, z); c.translate(-L.x, -L.y); if (go) { c.translate(hx, hy); c.scale(zr, zr); c.translate(-L.hx - far1, -L.gy); }
      street(c, t, v, { on: lamp, n, box: smooth(seg(p, 0.012, 0.08)), open: glide(seg(p, 0.05, T.back), 0.5), ride: far1, arrow: waits(p, t, v) });
      const x = L.hx + far1; crew(c, t, x, L.gy, L.k, { p, back: gone, rev: lamp === 1 ? 1.8 : 1, smoke: seg(p, 0.24, T.go), view: go ? [x - hx / zr, x + (W - hx) / zr] : [L.x - cx / z, L.x + (W - cx) / z] });
      const up = smooth(seg(p, T.ride[1] - 0.04, T.ride[1] + 0.06)) * (1 - smooth(seg(p, T.count[1], T.go))); rubber = '#362F2B'; him(c, x - late, L.gy, L.k, t, { drawn: true, foot, a: turned, pitch, lean, nod: -0.1 * up, face: { ey: -0.55 * up, ex: 0.2 + 0.2 * up, smile: 0.8 + 0.2 * go, blink: v.still || t % 4.6 < 4.4 ? 0 : bell((t % 4.6 - 4.4) / 0.2) } }); rubber = C.ink; c.restore();
      if (p < 0.13) { const all = Math.max(Math.hypot(m.x, m.y), Math.hypot(W - m.x, m.y), Math.hypot(m.x, H - m.y), Math.hypot(W - m.x, H - m.y)) + 4, k = z / z0, r = lerp(all, m.r, seg(p, 0, 0.07)) * k, a = seg(p, 0.008, 0.085); dot(c, DARK, cx, cy, r); c.save(); c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip(); c.translate(cx, cy); c.scale(k, k); c.translate(-m.x, -m.y); A(c); c.restore();
        if (a > 0) { c.save(); c.globalAlpha = a; dot(c, RED, cx, cy, L.r * z); c.translate(cx, cy); c.scale(z, z); c.translate(-L.x, -L.y); hood(c, L.y); c.restore(); } }
    }
    if (go > 0) { let he; const all = go >= 0.8, rr = all ? 1e5 : big, at = c2 => { c2.translate(hx, hy); c2.scale(zw, zw); c2.translate(-X[0], -G); }; K.inCircle(c, lx, ly, rr, c2 => { at(c2); he = drive(c2, q, t, v, { pitch, lean, apart: true }); }); if (all) { c.save(); at(c); he(c); c.restore(); } else { const a = K.screen('ath-he', g => { at(g); he(g); }); K.inCircle(c, lx, ly, rr + 0.8, () => c.drawImage(a, 0, 0, a.width / S.dpr, a.height / S.dpr)); } }
  }

  function dom() { document.querySelectorAll('#ather .blk').forEach((e, i) => e.addEventListener('click', () => hoot(i, S.clock, true))); }
  const onHim = (x, y, s) => { const q = road(s), hx = q > 5 ? X[6] : mix(X, q), k = k0 * zAt(q); return Math.abs(x - hx) < 500 * k && y > G - 1100 * k && y < G; };
  const onCoins = (x, y, s) => Math.abs(road(s) - 3) < 0.1 && MN.x.some((m, i) => Math.abs(x - m) < MN.w * 0.62 && y < G && y > G - PAY[i].n * MN.h - 1130 * MN.k);
  const photosAfter = () => ((Worlds.list[Worlds.list.indexOf(W0) + 1] || {}).img || []).map(n => () => K.load(n));
  B[5].on = t => { toy.i = 2; toy.t0 = t - 1.6; toy.me = false; };
  const W0 = { id: 'ather', name: 'Ather', slow: true, bar: C.green, edge: [[-0.17, C.green], [0.2, C.ink], [4.84, C.green], [5.8, '#14342A']], inn: 3, len: LEN, sec: 2.9, far: 2, img: ['me-ride.webp', COVER], beats: B, size, enter, draw, dom, ahead: () => CREW.map((_, j) => () => dusky(j)).concat(photosAfter(), () => wake(), farAhead(), Array.from({ length: 36 }, (_, i) => () => laneOf(11 - (i / 3 | 0), 12))), tap: (x, y, s, t) => { if (onCoins(x, y, s)) { clink = t; return true; } if (!onHim(x, y, s)) return false; hop = t; return true; }, move: (x, y, s, t) => onCoins(x, y, s) || onHim(x, y, s) };
  Worlds.add(W0);
})();
