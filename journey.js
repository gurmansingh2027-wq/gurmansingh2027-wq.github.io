journey: {
  const S = window.Stage, K = window.Kit, track = document.getElementById('track');
  if (!S || !K || !track || !Worlds.list.length || !document.documentElement.classList.contains('js')) break journey;
  const { ctx, stage, still, clamp } = S, $ = id => document.getElementById(id), root = document.documentElement, asked = n => new RegExp('[?&]' + n + '\\b').test(location.search), hud = asked('hud'), lerp = K.lerp;
  const free = asked('free'), swipe = !free && (asked('snap') || window.matchMedia && matchMedia('(pointer:coarse)').matches) && !!(window.CSS && CSS.supports && CSS.supports('scroll-snap-stop', 'always'));
  const tight = swipe && !(/iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const L = [{ id: 'top', name: 'Start', len: 0.04, inn: 0, beats: [], bar: S.PAPER }].concat(Worlds.list);
  L.forEach((w, i) => { w.i = i; w.beats = w.beats || []; w.el = i ? $(w.id) : null; w.beats.forEach(b => { b.el = document.querySelector(`[data-b="${b.id}"]`); b.w = w; }); });
  const BEATS = L.flatMap(w => w.beats), dock = $('dock'), go = $('go'), chap = $('chap'), sheet = $('sheet'), ring = chap && chap.querySelector('.ring rect'), meta = document.querySelector('meta[name=theme-color]');
  const v = { W: 0, H: 0, VH: 0, real: 0, pad: 16, wide: false, short: false, dpr: 1, bot: 0, still };
  let ready = false, live = false, gone = false, now = 0, sm = 0, cur = 0, part = null, on = -1, cutT = -9, keepQ = 0, keepW = 0, first = null, lab = null;
  let STOPS = [], Q0 = 0, q = 0, qv = 0, jump = false, fingers = 0;
  const FOLD = swipe ? 1 : 0.9, WAY = swipe ? 1.1 : 1.8, REST = 0.06;

  let least = { W: 0, h: 0 };
  function layout() {
    if (gone) return; const W = v.W = S.W, H = v.H = S.H; if (!W) return;
    let real = $('svh').offsetHeight || innerHeight || H;
    if (swipe) { if (least.W !== W || real > least.h + 160) least = { W, h: real }; else real = least.h = Math.min(least.h, real); } v.real = real = Math.min(H, real);
    v.wide = W >= real * 1.1 && (W >= 760 || (W >= 520 && real < 480)); v.short = v.wide && real < 480; const VH = v.VH = Math.max(real, W >= 520 ? 270 : 400);
    v.pad = S.gap(); v.dpr = S.dpr; v.bot = VH - (v.short ? 66 : v.wide ? 92 : 84);
    root.classList.toggle('wide', v.wide); root.classList.toggle('short', v.short);
    K.flush(); K.paintTones(); first = null;
    let a = 0; for (const w of L) { w.a = a; w.b = a + (w.inn || 0); w.e = a = w.b + w.len; }
    for (const w of L) {
      for (const b of w.beats) { b.top = v.wide ? VH * (v.short ? 0.07 : 0.13) : Math.max(20, VH * 0.03); put(b); }
      if (w.size) w.size(v);
      for (const b of w.beats) put(b, true);
    }
    stops();
    ready = true; if (on >= 0) plan(on); if (bigA || ownA) grow(true);
  }
  function stops() {
    const VH = v.real, tall = swipe ? 1 : clamp(VH, 620, 840) / VH; let y = 0; STOPS = [{ x: 0, a: 0, z: L[0].len, y: 0, w: L[0], b: null, sec: 1 }];
    for (const w of L) for (const b of w.beats) {
      const h = b.hold === undefined ? (b.from + b.to) / 2 : b.hold, r = b.rest || [lerp(b.from, h, 0.5), lerp(h, b.to, 0.5)], way = STOPS[STOPS.length - 1].w !== w;
      b.k = STOPS.length; y = Math.round((y + (swipe ? way ? WAY : FOLD : tall * (way ? w.far || WAY : b.far || FOLD))) * VH) / VH;  STOPS.push({ x: w.b + h, a: w.b + Math.min(r[0], h), z: w.b + Math.max(r[1], h), y, w, b, sec: way ? w.sec || 1.5 : b.sec || 0.85 });
      STOPS[b.k].long = !!(way && w.slow && !swipe);
    }
    track.style.height = Math.ceil(y * VH + S.room) + 'px';
    for (const w of L) if (w.el && w.beats.length) { const t = yPx(w.beats[0].k); w.el.style.cssText = `position:absolute;left:0;width:1px;top:${t}px;height:${Math.max(40, yPx(w.beats[w.beats.length - 1].k) - t + 40)}px`; }
    if (swipe) { while (pins.length < STOPS.length) { const e = document.createElement('i'); e.className = 'pin'; e.setAttribute('aria-hidden', 'true'); track.appendChild(e); pins.push(e); } pins.forEach((e, i) => { if (STOPS[i]) e.style.top = yPx(i) + 'px'; }); near(mid); }
  }
  const pins = []; let mid = 0, restY = 0, restT = 0;
  const putsBack = swipe && !tight && !CSS.supports('selector(:heading)') , holds = yes => { clearTimeout(holdT); root.style.scrollSnapType = yes ? '' : 'none'; }; let sent = -1, sends = 0, holdT = 0, downY = 0;
  function send(k) { sent = k; holds(false); scrollTo(0, yPx(k)); if (++sends < 4) holdT = setTimeout(holds, 400, true); }
  function stays(y) {
    if (root.clientWidth !== keepW) return yPx(sent);  if (Math.abs(y - yPx(sent)) <= 1) return y; if (Math.abs(y - yPx(Math.round(qOf(y / v.real)))) <= 1) { if (fingers) return yPx(sent);  send(sent); return window.scrollY || 0; } if (!root.style.scrollSnapType) sent = -1; return y;
  }
  if (putsBack) addEventListener('touchmove', e => { if (sent >= 0 && Math.abs(e.touches[0].clientY - downY) > 12 && Math.abs((window.scrollY || 0) - yPx(sent)) > 1) sent = -1; }, { passive: true });
  function near(k) { mid = clamp(k, 0, Math.max(0, STOPS.length - 1)); pins.forEach((e, i) => { const off = !STOPS[i] || tight && Math.abs(i - mid) > 1; if (e.hidden !== off) e.hidden = off; }); }
  function home(u) { const k = Math.round(u), z = window.visualViewport; if (Math.abs(u - k) > 0.02 && !(z && z.scale > 1.01) ) { restT = 0; toStop(k); Q0 = k; } else if (k !== mid) near(k); }
  const yPx = k => Math.ceil(STOPS[clamp(k, 0, STOPS.length - 1)].y * v.real - 0.001);
  function qOf(y) { let k = 0; while (k < STOPS.length - 2 && y >= STOPS[k + 1].y) k++; const A = STOPS[k], B = STOPS[k + 1]; return k + clamp((y - A.y) / (B.y - A.y), 0, 1); }
  function xAt(p) {
    const k = clamp(Math.floor(p), 0, STOPS.length - 2), A = STOPS[k], B = STOPS[k + 1], u = clamp(p - k, 0, 1);
    return u < REST ? lerp(A.x, A.z, u / REST) : u > 1 - REST ? lerp(B.a, B.x, (u - 1 + REST) / REST) : lerp(A.z, B.a, (u - REST) / (1 - 2 * REST));
  }
  function qAt(x) { let k = 0; while (k < STOPS.length - 2 && x >= STOPS[k + 1].x) k++; let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (xAt(k + m) < x) a = m; else b = m; } return k + b; }
  const yOf = p => { const k = clamp(Math.floor(p), 0, STOPS.length - 2); return Math.ceil(lerp(STOPS[k].y, STOPS[k + 1].y, clamp(p - k, 0, 1)) * v.real - 0.001); };
  const keys = () => { for (const b of BEATS) { b.keys = b.el ? [...b.el.querySelectorAll('a[href],button')] : []; b.tab = null; } }; keys();
  const deep = el => { let m = el.offsetHeight; for (const e of el.querySelectorAll('*')) if (e.offsetParent === el && !e.matches('[data-far]')) m = Math.max(m, e.offsetTop + e.offsetHeight); return m; };
  const ragged = !(window.CSS && CSS.supports && CSS.supports('text-wrap', 'balance')), evened = new Map();
  function even(el, now) {
    for (const e of el.querySelectorAll('.line,#ather .note,#ather .plan .dn,#ather .beat>.why,#wins .note,#ai-builds .note')) {
      e.style.paddingRight = ''; if (!now || !e.offsetHeight) continue;
      const words = [], walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange(), sum = a => a.reduce((x, y) => x + y, 0); let n;
      while ((n = walk.nextNode())) if (/\S/.test(n.data) && !n.parentElement.closest('.num,.sr')) words.push(n);
      const lines = () => { const out = []; let x = 1e9, a = 0; for (const t of words) { r.selectNodeContents(t); for (const q of r.getClientRects()) if (q.width) { if (q.left < x + 5) { out.push(0); a = q.left; }  out[out.length - 1] = q.right - a; x = q.left; } } return out; };
      const rough = L => { const k = sum(L) / L.length; return sum(L.map(l => (l - k) * (l - k))); };
      const L = lines(), all = e.clientWidth, key = [all, sum(L).toFixed(1), e.textContent].join(); if (L.length < 2) continue;
      if (!evened.has(key)) { let best = rough(L), pad = 0; for (let i = 1; i <= 24; i++) { const p = all * i / 48; e.style.paddingRight = p + 'px'; const M = lines(), c = rough(M); if (M.length > L.length) break; if (c < best - 1) { best = c; pad = p; } } evened.set(key, pad); }
      e.style.paddingRight = evened.get(key) ? evened.get(key) + 'px' : '';
    }
  }
  function put(b, last) {
    if (!b.el) { b.h = 0; b.low = b.top; return; } if (ragged) even(b.el, last);
    b.el.style.setProperty('--top', Math.round(b.top) + 'px'); b.el.classList.remove('tall'); b.h = b.el.offsetHeight; b.low = b.top + b.h;
    if (b.top + deep(b.el) > v.real - (v.short ? 0 : 70)) b.el.classList.add('tall');
  }

  function whereAt(x) { let i = 0; while (i < L.length - 1 && x >= L[i + 1].a) i++; const w = L[i]; return x < w.b ? { i, p: (x - w.a) / w.inn, s: 0 } : { i, p: 1, s: Math.min(x - w.b, w.len) }; }
  const beatAt = (w, s, back) => { let r = null; for (const b of w.beats) if (s >= b.from + (back && b.clear || 0) && (s < b.to || b === w.beats[w.beats.length - 1])) r = b; return r; };
  let tint = '', EDGE = null;
  function strip(at) {
    if (!EDGE) EDGE = L.map(w => (w.edge || []).concat(w.beats.map((b, i) => [i ? b.from : w.edge && w.edge[0][0] < 0 ? 1e9 : -0.5, b.bar || w.bar || S.PAPER])).sort((a, b) => a[0] - b[0]));
    let c = '', x = at.p < 1 ? at.p - 1 : at.s; const w = L[at.i]; for (let i = at.i; i > 0 && !c; i--, x = 1e8) for (const e of EDGE[i]) if (e[0] <= x) c = e[1]; if (at.p >= 1 && w.tint) c = w.tint(at.s, c);
    if ((c = c || S.PAPER) !== tint) { tint = c; if (meta) meta.content = c; root.style.setProperty('--page', c); }
  }
  function chrome() { const dir = jump || qv >= 0 ? 1 : -1;
    const w = L[cur], b = part, open = root.classList.contains('open');
    for (const q of BEATS) if (q.el) { const is = live && q === b, st = q.el.style; if (is !== q.el.classList.contains('on')) { if (is) { st.transition = 'none'; st.setProperty('--y', dir * 18 + 'px'); void q.el.offsetWidth; st.transition = ''; } else st.setProperty('--y', dir * -14 + 'px'); q.el.classList.toggle('on', is); } if (q.tab !== is) { q.tab = is; q.keys.forEach(e => { e.tabIndex = is ? 0 : -1; }); } }
    root.dataset.w = live ? w.id : 'top';
    if (lab !== null && (!live || b && b.el)) S.cv.setAttribute('aria-label', live ? told(b) : lab);
    const bar = open && (live && cur > 0 || S.withCall); if (dock) dock.classList.toggle('solo', S.withCall && (!live || cur === 0));
    if (open && !live) strip({ i: 0, p: 1, s: 0 });
    if (chap) $('chname').textContent = w.name; if (live) own(b || (w.id !== ownW ? w.beats[dir > 0 ? 0 : w.beats.length - 1] : null), w.id);
    if (dock && dock.classList.contains('on') !== !!bar) { void dock.offsetWidth; dock.classList.toggle('on', !!bar); }
    if (ring && live && b && (swipe || still)) ring.style.setProperty('--far', (b.k / (STOPS.length - 1)).toFixed(3));
  }
  let ownA = null, ownW = '', ownAt = 0, goAt = -9e9, goE = -9e9, goT = -9e9, goX = 0, goY = 0;
  if (go) go.addEventListener('click', e => { const t = performance.now(), p = Math.abs(t - e.timeStamp) < 5000 ? e.timeStamp : t, key = !e.detail, same = key || Math.hypot(e.clientX - goX, e.clientY - goY) < 12; if (e.isTrusted && ownAt >= goAt  && (p - goE < (same ? 1500 : 900) || key && p - goT < 700)) { e.preventDefault(); e.stopPropagation(); goT = p; } else { goAt = t; goE = goT = p; goX = e.clientX; goY = e.clientY; } }, true);
  if ($('book')) $('book').addEventListener('click', e => { if (e.detail && performance.now() - goAt < 2000 && Math.hypot(e.clientX - goX, e.clientY - goY) < 12) { e.preventDefault(); e.stopPropagation(); } }, true);
  function own(b, id) {
    const a = b && b.el && b.el.querySelector('.go'); if (!go || !a) return;
    if (id) ownW = id; const t = a.textContent.trim(), was = go.dataset.t; if (ownA === a && was === t) return; ownA = a; go.dataset.t = t; go.hidden = false; setTimeout(grow);
    for (const n of ['href', 'target', 'rel', 'download', 'data-sheet', 'data-act', 'data-go', 'aria-haspopup']) { const x = a.getAttribute(n); if (x === null) go.removeAttribute(n); else go.setAttribute(n, x); }
    if (was === t) return; ownAt = performance.now(); const e = document.createElement('span'); e.className = 't'; e.textContent = t;
    for (const old of [...go.querySelectorAll('.t')]) { if (still || old.classList.contains('out')) old.remove(); else { old.className = 't out'; old.setAttribute('aria-hidden', 'true'); setTimeout(() => old.remove(), 320); } } go.appendChild(e);
    if (!still && dock.classList.contains('on')) { go.classList.remove('pop'); void go.offsetWidth; go.classList.add('pop'); }
  }
  let bigA = null;
  function grow(quiet) {
    if (!go) return; const a = v.wide && !v.short && ownA && ownA.hasAttribute('data-big') ? ownA : null; if (!a && !bigA) return; const r = go.getBoundingClientRect(), moved = a !== bigA; bigA = a; go.style.transition = 'none'; go.classList.toggle('big', !!a);
    if (a) { let x = 0, y = 0; for (let e = a; e && e !== document.body; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } for (const [n, z] of [['--bx', x], ['--by', y], ['--bw', a.offsetWidth], ['--bh', a.offsetHeight]]) go.style.setProperty(n, z + 'px'); }
    const n = go.getBoundingClientRect(); go.style.transition = ''; if (!moved || quiet || still || !go.animate || !dock.classList.contains('on') || !r.width) return; go.classList.remove('pop');
    go.animate([{ transformOrigin: '0 0', transform: `translate(${r.left - n.left}px,${r.top - n.top}px) scale(${r.width / n.width},${r.height / n.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,.9,.3,1.12)' });
  }
  const told = b => 'Picture: ' + (b.el.dataset.told || b.el.querySelector('.line').textContent).replace(/\s+/g, ' ').trim();
  function fetchFor(i) { for (const w of [L[i], L[i + 1], L[i - 1]])  if (w && w.img) w.img.forEach(K.load); }
  let jobs = [], rest = 0;
  const plan = i => { const w = L[i + 1]; jobs = !still && w && w.ahead ? w.ahead(v).slice() : []; rest = 24; };
  function prepare() { if (!jobs.length || --rest > 0) return; const w = L[on], quiet = Math.abs(Q0 - q) < 0.002; if (quiet || !w || sm > w.b + w.len * 0.5) { jobs.shift()(); rest = quiet ? 4 : 7; } }

  let ringQ = -1, neat = false;
  function takeOver() {
    live = true; S.finish(); stage.classList.add('far'); lab = S.cv.getAttribute('aria-label'); first = null; q = signQ; qv = signQ = 0; neat = false;
  }
  function handBack() { off(false); if (part && part.off) part.off(); if (L[on] && L[on].off) L[on].off(); live = false; on = -1; cur = 0; part = null; const el = $('say'); if (el) { el.style.transition = 'none'; el.style.visibility = ''; } stage.classList.remove('far'); if (el) { void el.offsetWidth; el.style.transition = ''; } chrome(); if (!still) S.back(); }
  function opening(c) {
    if (!first) { const c0 = S.cv; S.paint(); first = K.screen('first', g => { g.drawImage(c0, 0, 0, v.W, v.H); const el = $('say'); if (el) { Object.assign(el.style, { visibility: '', transition: 'none', transform: 'none' }); K.words(g, el, S.INK); el.style.transition = el.style.transform = ''; } });  if ($('say')) $('say').style.visibility = 'hidden'; ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); }
    K.lay(c, first, v.W, v.H);
  }
  const T = () => still ? 3 : now;
  const last = w => c => w.i ? w.draw(c, w.len, T(), v) : opening(c), head = w => c => w.draw(c, 0, T(), v);
  function paint(at) {
    const w = L[at.i]; ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); ctx.globalAlpha = 1;
    if (at.p >= 1 && at.i) w.draw(ctx, at.s, T(), v);
    else if (!at.i) opening(ctx);
    else { const A = last(L[at.i - 1]), B = head(w); if (w.enter) w.enter(ctx, at.p, T(), v, A, B); else { B(ctx); K.pageTurn(ctx, at.p, K.screen('turn', A), v.W, v.H); } }
    if (!still && now - cutT < 0.3) { ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); ctx.globalAlpha = 1 - (now - cutT) / 0.3; ctx.fillStyle = w.bar || S.PAPER; ctx.fillRect(0, 0, v.W, v.H); ctx.globalAlpha = 1; }
  }
  let up = false;
  function settleOn(at) {
    up = !jump && (qv < -0.05 || up && qv < 0.05);
    const i = at.p >= 0.5 || !at.i ? at.i : at.i - 1, w = L[i], b = at.p >= 1 && at.i ? beatAt(w, at.s, up) : null;
    if (i !== on) { const was = L[on]; if (was && was.off) was.off(); on = i; fetchFor(i); plan(i); if (w.on) w.on(T(), at.i === i ? 1 : -1); }
    if (i !== cur || b !== part) { const wb = part; cur = i; part = b; if (wb && wb.off) wb.off(); chrome(); if (b && b.on) b.on(T(), qv < -0.05 ? -1 : 1); }
    strip(at);
  }
  let held = -1, heldT = 0; const letGo = () => { if (held < 0) return; const k = held; held = -1; clearTimeout(heldT); if (!gone && ready && Math.abs((window.scrollY || 0) - yPx(k)) > 1) toStop(k); };
  function follow(dt) {
    const d = Q0 - q, far = Math.abs(d); if (far < 0.05) tour = 1e9; if (jump || far > 3.3) { q = Q0; qv = 0; if (far > 0.02 && jump !== 2) cutT = now; jump = false; return; }
    const k = clamp(Math.floor(q + (d < 0 ? -1e-6 : 1e-6)), 0, STOPS.length - 2), hand = aim >= 0 && tour > 30, w = hand ? P.notch ? 11 : 20 : fingers ? 15 : 8.5, cap = hand ? 3.2 : 1.15 / STOPS[k + 1].sec * (1 + Math.max(0, far - 1) * 1.8) * (fingers ? 2 : 1);
    for (let i = 0, h = dt / 3; i < 3; i++) { qv = clamp(qv + (w * w * (Q0 - q) - 2 * w * qv) * h, -cap, cap); q += qv * h; }
    if (Math.abs(Q0 - q) < 0.00015 && Math.abs(qv) < 0.003) { q = Q0; qv = 0; }
  }
  let seenY = 0, way = 1, idle = 0, sat = true, byFinger = false, lead = 0, play = 1;
  const ranOn = () => { const p = qOf((window.scrollY || 0) / v.real); if (byFinger && (p > lead + play || p < lead - play)) { scrollTo(0, yOf(Q0)); seenY = window.scrollY || 0; } };
  function comeToRest(y, dt) {
    if (swipe || free || back || held >= 0) return; if (Math.abs(y - seenY) > 0.6) { way = y > seenY ? 1 : -1; seenY = y; idle = 0; if (fingers) byFinger = true; sat = !byFinger; return; }
    if (sat || fingers || (idle += dt) < 0.3) return; sat = true; byFinger = false; const k = Math.floor(Q0), u = Q0 - k, s = Math.min(0.3, 230 / Math.max(1, yPx(k + 1) - yPx(k))), m = way > 0 ? s : 1 - s, to = yPx(u > 0.997 || u > m && u >= 0.003 ? k + 1 : k); if (Math.abs(to - y) < 1) return;
    scrollTo(0, to); seenY = window.scrollY || 0;
  }

  const SILENCE = 170, SPAN = 80, CATCH = 0.1, NEAR = 0.08, HOME = 28, FIRM = 260, NOTCH = 2.2;
  const P = { fast: 0, gap: 0, t: -1e9, dir: 0, sum: 0, caught: false, again: false, top: 0, low: 0, last: 0, even: 0, lone: 0, more: 0, step: -1e9, notch: false, v: 0, jam: -1e9, from: 0, dead: false, held: 1e9, near: false, at: 0, goal: -1, run: 0 }, trail = [], jams = []; let frameT = 0, frameD = 16, firm = false, aim = -1, aimT = -1e9, put0 = 0, land = null, slip = null, tour = 1e9;
  const late = t => { if (still) { frameT = t; return; }  frameT = frameT || t; const d = t - frameT; if (d > 60) { if (d < 1500) jams.push([frameT, t]); if (jams.length > 6) jams.shift(); frameT = t; } }, jam = (a, b) => { let n = 0; for (const [p, q] of jams) n += Math.max(0, Math.min(b, q) - Math.max(a, p)); return n; };
  const heardIn = (from, to) => { let n = 0; for (const [u, a] of trail) if (u > from && u <= to) n += a; return n / (to - from); }, speedAt = t => heardIn(t - SPAN, t);
  const soft = (a, ms, long) => { const s = a / ms, u = long ? 1 : 1.7; return (s < u ? s : Math.min(long ? 1.5 : 3.2, u + (s - u) * 0.35)) * ms; };
  const PART = e => /Win/.test(navigator.platform || '') && e.wheelDeltaY ? Math.min(1, Math.abs(e.wheelDeltaY) / 120) : 1;
  const marks = () => STOPS.map((p, k) => ({ y: yPx(k), long: p.long }));
  function wheel(e) {
    if (swipe || free || gone || e.ctrlKey || e.metaKey) return; const vv = window.visualViewport; if (vv && vv.scale > 1.01 && (e.deltaY > 0 ? vv.offsetTop + vv.height < root.clientHeight - 1 : vv.offsetTop > 1)) return;
    if (Math.abs(e.deltaX) > 2 * Math.abs(e.deltaY)) return;
    const box = e.target.closest && e.target.closest('.beat.tall'), d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1); if (box && (d > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 1 : box.scrollTop > 1)) return;
    if (!back && e.cancelable) e.preventDefault(); if (!d) return; const kept = byFinger && !back; if (kept) { ranOn(); byFinger = false; sat = true; } const heard = performance.now(); late(heard);
    if (!back && !e.cancelable) { if (aim < 0) aim = put0 = window.scrollY || 0; aimT = heard; }
    const T = Math.abs(heard - e.timeStamp) < 3000 ? e.timeStamp : heard,  real = Math.max(0, T - P.t), lost = jam(P.t, T), gap = Math.max(0, real - lost), a = Math.abs(d), dir = d > 0 ? 1 : -1, busy = lost > 0, n = busy || gap <= 60 ? clamp(Math.round(real / 16), 1, 60) : 1; P.t = Math.max(P.t, T); if (busy) P.jam = T;
    P.even = a === P.last ? P.even + 1 : 0; P.last = a; P.run = gap > 60 ? 0 : P.run + 1; const notch = P.notch = a >= 40 && (gap > 60 || P.even > 1 && P.even >= P.run);
    P.lone = gap > 60 && a > 3.9 ? gap > 700 ? 1 : P.lone + 1 : 0; const coast = notch && P.fast > 3 && P.gap > 0 && gap > P.gap * 1.02 && gap < P.gap * 2.2; if (gap < 100) P.fast++; P.gap = gap;
    if (still && aim >= 0 && Math.abs((window.scrollY || 0) - put0) > 1.5) aim = -1;
    const at = aim < 0 ? window.scrollY || 0 : aim, from = () => { P.from = at; P.near = T - P.at > 300; }, fresh = () => { P.caught = P.again = P.dead = false; P.sum = P.more = P.fast = 0; from(); }, since = T - P.step;
    const touched = !busy && !P.dead && P.v > 0.3 && gap > Math.max(45, frameD * 2.6);
    if (dir !== P.dir || (P.dead ? gap > SILENCE || real > 450 : gap > (firm && notch ? 2500 : 700) || touched && !notch || P.caught && gap > SILENCE && !coast)) { fresh(); P.top = P.low = trail.length = 0; P.lone = Math.min(P.lone, 1); } P.dir = dir;
    for (let i = n; i--;) trail.push([T - i * real / n, a / n]); while (trail[0][0] < T - 620) trail.shift();
    const speed = speedAt(T); if (P.low < P.top * 0.5 && speed > P.low * 2.2 + 0.22 || P.caught && !P.dead && !busy && T - P.jam > 400 && speed > P.held * 2 + 0.3) { P.again = true; if (!P.caught) from(); }
    if (speed >= P.top || P.again) P.top = P.low = speed; else P.low = Math.min(P.low, speed); P.v = speed;
    if (!ready || back || !root.classList.contains('open')) { P.caught = P.dead = true; P.again = false; P.step = T; P.more = 0; return; }
    if (P.caught) {
      if (notch) { if (!coast && since > 350) { P.more += a; if (P.more >= 240) fresh(); } }
      else if (P.again && since > 90 && (!P.dead || T - P.jam > 400)) fresh();
      else {
        const w = [0, 130, 260, 390].map(i => heardIn(T - i - 130, T - i)), even = !P.dead && since > (still ? 900 : 520)  && T - P.jam > 520 && speed < 1.8 && w[0] + w[1] > (w[2] + w[3]) * 0.86 && Math.max(...w) < Math.min(...w) * 1.4; P.more = even ? P.more + a : 0; if (even && (speed > 0.25 || P.more > 90)) fresh();
      }
      if (P.caught) { if (kept) { byFinger = true; sat = false; idle = 0; } return; }
    }
    const y0 = at, M = marks(), Y = j => M[clamp(j, 0, M.length - 1)].y; edge = j => Math.min(60, Math.abs(Y(j) - Y(j - dir)) * NEAR); let k = dir > 0 ? 0 : M.length - 1; while (M[k] && ((Y(k) - y0) * dir <= 1 || M[k + dir] && P.near && (Y(k) - P.from) * dir < edge(k))) k += dir;
    if (!M[k]) { P.caught = true; P.step = T; P.more = 0; return; }
    const goal = Y(k), way = Math.abs(goal - Y(k - dir)), left = Math.abs(goal - y0), long = !!(M[dir > 0 ? k : k + 1] || M[k]).long; let m = notch ? Math.min(a, 160) * NOTCH : P.lone > 1 ? Math.max(a, 110 * PART(e)) : soft(a, busy ? clamp(real, 16, 400) : gap > 60 ? 16 : clamp(real, 7, 60), long);
    if (still) { P.sum += Math.max(a, m); if (P.sum < (firm && left > way * 0.9 ? FIRM : HOME)) return; aim = goal; aimT = heard; P.caught = true; P.held = 1e9; P.top = P.low = speed; P.step = T; P.more = 0; P.again = false; lay(); return; }
    if (left - m > edge(k)) P.goal = -1; else if (P.goal !== goal) { P.goal = goal; P.at = T; }
    if (slip) { const d = (slip.y - at) * dir; if (heard - slip.t < 2500 && d > 0 && d < HOME + 2) m += d; slip = null; }
    if (firm && left > way * 0.9) { const was = P.sum; P.sum += a; if (P.sum < FIRM) return; m = was < FIRM ? Math.max(m, P.sum) : m; }
    land = null; let y = y0 + dir * m; const rest = left - m;
    if (rest <= 1.5  || notch && rest < way * 0.16) { y = goal; P.caught = true; P.held = speed < P.top * 0.92 ? speed : 1e9; P.top = P.low = speed; }
    else if (!notch && rest < Math.min(way * CATCH, 110) && speed < speedAt(T - 120) * 0.85 && speed * 260 < rest) { land = { y: goal, t: clamp(rest / Math.max(speed, 0.25), 60, 260) }; P.caught = true; P.held = speed; P.top = P.low = speed; }
    if (P.caught) { P.step = T; P.more = 0; P.again = false; }
    aim = y; aimT = heard; tour += a; if (still) { if (land) { aim = land.y; land = null; } lay(); }
  }
  function lay() { if (Math.abs((window.scrollY || 0) - aim) > 0.6) scrollTo(0, aim); put0 = window.scrollY || 0; }
  function led(y, t1, dt) {
    if (Math.abs(y - put0) > 1.5 && t1 - aimT > 200 && !land) { aim = -1; return y; }
    if (!land && !P.lone && t1 - aimT > 350) { let k = 0; while (k < STOPS.length - 1 && yPx(k) < aim - HOME) k++; const g = yPx(k), d = Math.abs(g - aim); if (d > 0.6 && d < HOME) { slip = { y: aim, t: t1 }; land = { y: g, t: 130 }; } }
    if (land) { aim += (land.y - aim) * (1 - Math.exp(-dt * 1000 / land.t)); if (Math.abs(land.y - aim) < 0.6) { aim = land.y; land = null; } }
    lay(); return aim;
  }
  addEventListener('wheel', wheel, { passive: false });
  function turn(dt) {
    if (gone) return false; now = S.clock; if (!ready) return false;
    let y = window.scrollY || 0; const t1 = performance.now(); late(t1); frameD = Math.min(80, t1 - frameT); frameT = t1; if (aim >= 0) y = led(y, t1, dt); if (sent >= 0) y = stays(y);
    Q0 = clamp(held < 0 ? qOf(y / v.real) : held, 0, STOPS.length - 1); if (y > 3) S.scrolled = true;
    if (byFinger && aim < 0 && held < 0) Q0 = clamp(Q0, lead - play, lead + play);
    if (tight) {
      if (fingers || Math.abs(y - restY) > 0.5) { restY = y; restT = 0; } else if ((restT += Math.min(dt, 0.04)) > (Math.abs(Q0 - Math.round(Q0)) < 0.02 ? 0.12 : 0.7)) home(Q0);
      Q0 = clamp(Q0, mid - 1, mid + 1);
    } if (root.clientWidth === keepW) keepQ = Q0;
    if (!live) { if (Q0 < 0.02) { if (byFinger) comeToRest(y, dt);  return false; } takeOver(); }
    comeToRest(y, dt); follow(dt); if (q < 0.003 && Q0 < 0.003) { handBack(); return false; }
    const t0 = hud ? performance.now() : 0; sm = xAt(q); const at = whereAt(sm); if (!neat && at.i && at.p >= 1) { neat = true; S.tidy(); first = null; } settleOn(at); paint(at); if (!swipe) off(Math.abs(q - Math.round(q)) > REST + 0.004); if (ring && !swipe && Math.abs(q - ringQ) > 0.004) { ringQ = q; ring.style.setProperty('--far', (q / (STOPS.length - 1)).toFixed(4)); } if (hud) meter(dt, performance.now() - t0); prepare();
    return true;
  }
  let waiting = 0;
  function stillTurn() { try { stillPicture(); } catch (e) { S.fail(e); } }
  function stillPicture() {
    if (gone || !ready || !still) return; now = S.clock; let y = window.scrollY || 0; if (sent >= 0) y = stays(y); Q0 = q = held < 0 ? qOf(y / v.real) : held; if (y > 3) S.scrolled = true; if (root.clientWidth === keepW) keepQ = Q0;
    const p = STOPS[Math.round(Q0)]; if (!p.b) { if (live) { handBack(); S.settle(); } return; }
    if (!live) takeOver(); sm = p.x; const at = { i: p.w.i, p: 1, s: p.x - p.w.b }; settleOn(at); paint(at);
  }
  let away = false; const carried = () => away && Math.abs(Q0 - Math.round(Q0)) < 0.004 && Math.abs(Q0 - q) > 0.05, aside = () => away && Math.abs(q - Math.round(q)) < 0.34; function off(yes) { if (yes !== away) root.classList.toggle('away', away = yes); }
  const redraw = () => { if (still && live && !waiting) waiting = requestAnimationFrame(() => { waiting = 0; stillTurn(); }); };
  if (still) { addEventListener('scroll', () => { if (!waiting) waiting = requestAnimationFrame(() => { waiting = 0; stillTurn(); }); }, { passive: true }); if (window.visualViewport) visualViewport.addEventListener('resize', redraw); }
  if (still && tight) { let w = 0; const calm = ms => { clearTimeout(w); w = setTimeout(() => { if (!ready || gone || fingers || held >= 0) return; const u = qOf((window.scrollY || 0) / v.real); if (ms < 700 && Math.abs(u - Math.round(u)) > 0.02) calm(700); else home(u); }, ms); }; addEventListener('scroll', () => calm(150), { passive: true }); }

  let signQ = 0, signK = 1, signT = null, signOff = false, signAt = null, sayAt = null, sayOn = false, wentT = -9e9, shutT = -9e9; const { seg, smooth, out } = K;
  const sayWhere = () => { const el = $('say'); if (el && !sayAt) sayAt = K.spots(el, /\S+/g); };
  const saySheet = on => { const el = $('say'); if (!el || sayOn === on) return; sayOn = on; if (on) { sayWhere(); el.style.transition = 'none'; el.style.visibility = 'hidden'; } else if (!live) { el.style.visibility = ''; void el.offsetWidth; el.style.transition = ''; } };
  function sign(c, age, brow, low) {
    if (!swipe || still || live || gone || !ready || S.scrolled && !signQ  || !root.classList.contains('open')) { signQ = 0; signAt = null; saySheet(false); return; }
    if (signT === null) { signT = S.clock - age + 2; wentT = performance.now() + 1000; }  if (S.clock - signT > 5) signT += 5 * Math.floor((S.clock - signT) / 5); if (fingers) signOff = true; if (signOff && (signK -= frameD / 130) <= 0) { signK = 0; if (!fingers) { signOff = false; signK = 1; signT = S.clock + 0.4; } }  const t = S.clock - signT;
    const { W, H } = v, x = Math.max(W * (v.wide ? 0.88 : 0.8), brow + 18), up = smooth(seg(t, 0.52, 1.4)); signQ = 0.1 * smooth(seg(t, 0.6, 1.42)) * (1 - smooth(seg(t, 1.5, 2.2))) * signK; if (signQ < 0.0015) signQ = 0; if (t > 0) sayWhere();  saySheet(signQ > 0);
    if (signQ && L[1].enter) { const pic = K.screen('first', g => { g.drawImage(S.cv, 0, 0, W, H); K.words(g, sayAt, S.INK); }), at = whereAt(xAt(signQ)); c.save(); L[1].enter(c, at.p, T(), v, g => g.drawImage(pic, 0, 0, W, H)); c.restore(); }
    const k = out(seg(t, 0, 0.42)) * (1 - smooth(seg(t, 1.5, 1.85))), a = Math.min(1, k * 1.6) * signK; signAt = null; if (t < 0 || a < 0.01) return x - 14;
    const z = clamp(Math.min(W, v.real) / 390, 0.85, 1.5), y0 = v.wide ? v.real * 0.46 : Math.max(v.real * 0.54, low + 24), y1 = Math.min(v.real * 0.97, y0 + v.real * (v.wide ? 0.34 : 0.25)), press = smooth(seg(t, 0.38, 0.52)) * (1 - smooth(seg(t, 1.36, 1.5)));
    signAt = [x + (1 - k) * 60 * z, lerp(y1, y0, up) + (t < 1 ? (1 - k) * 70 * z : 0)]; c.save(); c.globalAlpha = a; K.hand(c, ...signAt, 0.6 * z * (1 - 0.1 * press), { arm: true, shade: 'rgba(40,30,16,.2)' }); c.restore(); return x - 14;
  }
  const close = () => { const z = window.visualViewport; return !!z && z.scale > 1.01; };
  const foot = () => Math.max(v.bot, dock ? dock.getBoundingClientRect().top - 16 : 0);
  let tapped = false;
  function onward(d) {
    const t = performance.now(), k = Math.round(Q0) + (d || 1); if (!swipe || !ready || gone || back || close() || !root.classList.contains('open') || !live && S.phase !== 'lit' || k < 0 || k >= STOPS.length) return false;
    if (t - Math.max(wentT, shutT, came) < 450 || Math.abs(Q0 - Math.round(Q0)) > 0.05 || Math.abs(Q0 - q) > 0.35) return false; wentT = t; tapped = !d; toStop(k); return true;
  }
  const byHand = e => e.detail || e.pointerType;
  if (swipe) {
    document.addEventListener('click', e => {
      if (!byHand(e) || back || !ready || gone || close() || !e.target.closest || !live && S.phase !== 'lit' ) return; const b = e.target.closest('a,button,input,label,#dock,#sheet'), [x, y] = spot(e); if (b && b.dataset.toy === undefined || live && (L[cur].keeps || y > foot())) return;
      if (!(x >= v.W * 2 / 3) && (live || !S.onCue(x, y))) return;
      e.preventDefault(); e.stopPropagation(); onward();
    }, true);
    let push = null; const over = () => { push = null; };
    addEventListener('touchstart', e => { const f = e.touches[0]; push = e.touches.length === 1 && !back && f.clientX > 24 && (live ? !L[cur].keeps : S.phase === 'lit') ? { x: f.clientX, y: f.clientY, t: e.timeStamp, top: window.scrollY || 0 } : null; }, { passive: true }); addEventListener('touchcancel', over, { passive: true });
    addEventListener('touchend', e => { const p = push, f = e.changedTouches[0]; over(); if (!p || e.touches.length) return; if (Math.abs((window.scrollY || 0) - p.top) > 12) tapped = false; const dx = f.clientX - p.x, dy = f.clientY - p.y; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.7 && e.timeStamp - p.t < 900 && Math.abs((window.scrollY || 0) - p.top) < 2) setTimeout(onward, 30, dx < 0 ? 1 : -1); }, { passive: true });
  }

  const spot = e => { const r = S.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const here = () => { const at = whereAt(sm); return live && at.p >= 1 && at.i ? { w: L[at.i], s: at.s } : null; };
  S.cv.addEventListener('click', e => { if (carried()) return; if (aside()) return toStop(Math.round(q)); const h = here(), p = spot(e); if (!h) { if (!live && !swipe && ready && !gone && S.onCue(...p)) toStop(1); return; } if (h.w.tap && h.w.tap(...p, h.s, T())) redraw(); else if (swipe && byHand(e) && !h.w.keeps && p[0] > v.W / 3 && p[1] < foot()) onward(); });
  S.cv.addEventListener('pointermove', e => { const h = here(); if (!h || e.pointerType !== 'mouse') return; const [x, y] = spot(e), r = h.w.move && !away ? h.w.move(x, y, h.s, T()) : false; S.cv.style.cursor = r ? 'pointer' : ''; });

  const score = {}; let total = 0;
  function found(name, n) { if (!(n > (score[name] || 0))) return; score[name] = n; total = Object.values(score).reduce((a, b) => a + b, 0); const el = $('cnt'); if (el) { el.hidden = false; el.parentNode.classList.add('n'); el.querySelector('b').textContent = total; el.querySelector('.sr').textContent = total === 1 ? ' customer found' : ' customers found'; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }

  let hudEl = null, hudN = 0, hudT = 0, hudMs = 0;
  function meter(dt, ms) { hudN++; hudT += dt; hudMs = Math.max(hudMs, ms); if (hudT < 0.5) return; if (!hudEl) { hudEl = document.createElement('div'); hudEl.id = 'hud'; document.body.appendChild(hudEl); } hudEl.textContent = `${Math.round(hudN / hudT)} fps  ${hudMs.toFixed(1)} ms  x${S.dpr}\n${L[cur].id} ${part ? part.id : ''} ${q.toFixed(2)}`; hudN = hudT = hudMs = 0; }

  let from = null, back = null, pushed = false, hush = false, lockY = 0, openedAt = -9e9;
  const hand = el => { if (!el || !el.focus) return; hush = true; try { el.focus({ preventScroll: true }); } catch (e) {} setTimeout(() => { hush = false; }, 0); };
  function restore() { if (!back) return; back.parent.insertBefore(back.m, back.next); back = null; root.classList.remove('sheet'); }
  function youAreHere() {
    const far = $('sofar'); if (far) { far.hidden = !total; far.textContent = total === 1 ? '1 customer found so far.' : total + ' customers found so far.'; }
    document.querySelectorAll('#m-chapters [data-go]').forEach(a => {
      const old = a.querySelector('canvas'), is = a.dataset.go === L[cur].id; if (old) old.remove(); if (!is) return a.removeAttribute('aria-current');
      a.setAttribute('aria-current', 'true'); const c = document.createElement('canvas'), k = Math.min(3, window.devicePixelRatio || 1), g = c.getContext('2d'); c.width = 48 * k; c.height = 50 * k; c.setAttribute('aria-hidden', 'true'); a.appendChild(c);
      const t0 = performance.now(), wave = Hero.moves.wave && Hero.moves.wave.d || 1.6, paint = () => { const t = (performance.now() - t0) / 1000; if (!c.isConnected) return; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 48, 50); if (still || t > wave) return K.customer(g, 24, 47, 42, 'idle', 0.4, -1); K.customer(g, 24, 47, 42, 'wave', t, -1); requestAnimationFrame(paint); }; paint();
    });
  }
  function openSheet(id, opener) {
    const m = $(id); if (!m || !sheet) return;
    if (back) restore();
    back = { m, parent: m.parentNode, next: m.nextSibling }; from = opener || null;
    hand(from);
    if (id === 'm-chapters') youAreHere();
    sheet.querySelector('.in').appendChild(m); sheet.scrollTop = 0;
    const h = m.querySelector('h2'); sheet.setAttribute('aria-label', m.dataset.label || (h ? h.textContent : 'More'));
    if (sheet.showModal) { if (!sheet.open) sheet.showModal(); } else sheet.setAttribute('open', '');
    openedAt = performance.now(); root.classList.toggle('bar', innerWidth - root.clientWidth > 1); root.classList.add('sheet'); lockY = window.scrollY || 0;
    try { history.pushState({ sheet: id }, ''); pushed = true; } catch (e) {}
  }
  function closeSheet() { if (!back) return; hush = true; if (sheet.close && sheet.open) sheet.close(); else sheet.removeAttribute('open'); shut(); setTimeout(() => { hush = false; }, 0); }
  function shut() { if (!back) return; shutT = performance.now(); restore(); if (pushed) { pushed = false; try { history.back(); } catch (e) {} } hand(from); from = null; }
  if (sheet) {
    sheet.addEventListener('close', shut);
    sheet.addEventListener('click', e => { if (e.detail && performance.now() - openedAt < 450) { e.preventDefault(); e.stopPropagation(); } }, true);
    sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
    sheet.addEventListener('click', e => { const r = sheet.getBoundingClientRect(); if (e.target === sheet && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) closeSheet(); });
    sheet.querySelector('.x').onclick = closeSheet;
    sheet.addEventListener('wheel', e => { if (!e.ctrlKey && sheet.scrollHeight <= sheet.clientHeight + 1) e.preventDefault(); }, { passive: false });
    addEventListener('scroll', () => { if (back && root.classList.contains('bar') && Math.abs((window.scrollY || 0) - lockY) > 1) scrollTo(0, lockY); }, { passive: true });
    let y0 = null;
    sheet.addEventListener('touchstart', e => { y0 = e.touches.length === 1 && sheet.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    sheet.addEventListener('touchend', e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 90) closeSheet(); y0 = null; }, { passive: true });
    addEventListener('popstate', () => { if (back) { pushed = false; closeSheet(); } });
  }
  function toStop(k, quick) { held = aim = -1; land = null; tour = 0; P.caught = true; P.again = false; P.step = P.t; P.more = 0;  k = clamp(k, 0, STOPS.length - 1); lead = k; play = 0; if (quick && Math.abs(k - q) > 0.02) jump = true; near(k); seenY = window.scrollY;  if (putsBack) { sends = 0; send(k); } else scrollTo(0, yPx(k)); seenY = window.scrollY || 0; idle = 0; sat = !byFinger;  keepQ = k; if (still) stillTurn(); }
  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('[data-sheet],[data-go],[data-act],#chap') : null; if (!t) return;
    if (t.id === 'chap') return openSheet('m-chapters', t);
    if (t.dataset.sheet) { e.preventDefault(); return openSheet(t.dataset.sheet, t); }
    if (t.dataset.act) { e.preventDefault(); const w = L[cur]; if (w.act) { if (away && part) toStop(part.k); w.act(t.dataset.act, T()); redraw(); } return; }
    if (t.dataset.go !== undefined && ready) {
      e.preventDefault(); const b = !L.some(q => q.id === t.dataset.go) && BEATS.find(q => q.id === t.dataset.go); if (b) return toStop(b.k);  const w = L.find(q => q.id === t.dataset.go) || L[0]; from = null; closeSheet();
      setTimeout(() => {
        toStop(w.i ? w.beats[0].k : 0, true); const h = w.i ? w.el.querySelector('h2') : S.cv; if (h) { if (w.i) h.tabIndex = -1; hand(h); }
        try { history.replaceState({ been: 1 }, '', w.i ? '#' + w.id : location.pathname + location.search); } catch (x) {}
      }, 60);
    }
  });
  for (const n of ['touchstart', 'touchend', 'touchcancel']) addEventListener(n, e => {
    if (n === 'touchstart' && e.touches.length === 1) fingers = 0;
    if (n === 'touchstart') { letGo(); aim = -1; land = null; if (putsBack) { holds(true); downY = e.touches[0].clientY; } if (!swipe && !free && ready && !fingers) { ranOn(); lead = Math.round(Q0); play = 1; if (!live && !still) { byFinger = true; sat = false; idle = 0; }  } }
    if (tight && ready && !fingers && e.touches.length) { const u = qOf((window.scrollY || 0) / v.real) - mid; if (Math.abs(u) > 0.12) near(mid + (Math.abs(u) > 1.5 ? Math.round(u) : Math.sign(u))); }
    fingers = e.touches.length;
  }, { passive: true });
  track.addEventListener('focusin', e => { if (hush) return; const el = e.target.closest('.beat'), b = el && BEATS.find(q => q.el === el); if (b && ready && (!live || part !== b)) toStop(b.k, true); });
  let pointed = false; addEventListener('pointerdown', e => { pointed = true; if (byFinger && e.pointerType === 'mouse' && e.clientX >= root.clientWidth) play = 1e3;  }, true); addEventListener('keydown', e => { if (e.key === 'Tab') pointed = false; }, true);
  addEventListener('keydown', e => {
    if (byFinger && !back && (e.key === 'End' || e.key === 'Home')) { lead = e.key === 'End' ? STOPS.length - 1 : 0; play = 0; }
    if (!ready || back || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !root.classList.contains('open')) return; const f = document.activeElement, busy = f && f.closest && f.closest('button,a,input,textarea,select');
    const field = !!busy && busy.matches('input,textarea,select'), space = e.key === ' '; if (!field) { const h = here(); if (h && h.w.key && h.w.key(e.key, h.s, T(), !!busy, e.repeat)) { e.preventDefault(); redraw(); return; } }
    if (space && busy && !field) { if (!pointed && busy.tagName === 'BUTTON') return; if (!pointed && busy.matches('[data-sheet],[data-act]')) { e.preventDefault(); if (!e.repeat) busy.click(); return; }  f.blur(); }
    const d = e.key === 'PageDown' || !field && (e.key === 'ArrowDown' || space && !e.shiftKey) ? 1 : e.key === 'PageUp' || !field && (e.key === 'ArrowUp' || space && e.shiftKey) ? -1 : 0;
    if (!d) return; if (e.repeat && Math.abs(q - Q0) > 0.02) { e.preventDefault(); return; }  const u = Q0, k = d > 0 ? Math.floor(u + 0.03) + 1 : Math.ceil(u - 0.03) - 1; if (k < 0 || k >= STOPS.length) return; e.preventDefault(); toStop(k);
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Tab' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || live || back || !ready || !chap || S.withCall || document.activeElement !== S.cv || !root.classList.contains('open')) return;
    e.preventDefault(); toStop(1); let n = 0; const go = () => { if (live && dock.classList.contains('on')) { hush = true; chap.focus({ preventScroll: true }); setTimeout(() => { hush = false; }, 0); } else if (n++ < 40) setTimeout(go, 50); }; go();
  });

  let kept = 0; const keepPlace = () => { if (!ready) return; kept = live ? Math.round(q) : 0; try { sessionStorage.setItem('crowd-stop', String(kept)); } catch (e) {} };
  addEventListener('pageshow', e => { if (e.persisted && ready && kept > 0 && Math.abs((window.scrollY || 0) - yPx(kept)) > 1) toStop(kept, true); });
  let came = performance.now(); addEventListener('pageshow', e => { if (e.persisted) came = performance.now(); });
  document.addEventListener('click', e => { if (e.isTrusted && e.detail && e.timeStamp - came < 600 && performance.now() - came < 5000 && e.target.closest && e.target.closest('#dock')) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('pagehide', keepPlace); document.addEventListener('visibilitychange', () => { if (document.hidden) keepPlace(); });

  S.journey = {
    turn, found, redraw, sign, onward, get tapped() { return tapped; }, get total() { return total; }, get resting() { return Math.abs(Q0 - q) < 0.002; }, view: v,
    plain() {
      try { if (sheet && sheet.open && sheet.close) sheet.close(); restore(); if (pushed) { pushed = false; history.back(); } } catch (e) {}
      const at = live && ((part && part.el) || L[cur].el); gone = true; ready = live = false; delete root.dataset.w; root.removeAttribute('style'); track.removeAttribute('style'); track.querySelectorAll('section,.beat').forEach(el => { el.removeAttribute('style'); el.classList.remove('on'); }); track.querySelectorAll('[tabindex]').forEach(el => el.removeAttribute('tabindex')); if ($('say')) $('say').style.visibility = '';
      if (at) setTimeout(() => at.scrollIntoView(), 0);
    },
    size() {
      saySheet(false); sayAt = null;
      const was = ready, at = keepQ, vh0 = v.real, w0 = v.W; layout(); keepW = root.clientWidth;
      if (was && ready && at > 0.01 && v.real !== vh0) { const k = swipe ? Math.round(at) : at, y = yOf(k);  near(Math.round(k)); aim = -1; land = null; if (Math.abs((window.scrollY || 0) - y) > 1) scrollTo(0, y); Q0 = q = keepQ = k; qv = 0; sm = xAt(q); seenY = lockY = y; idle = 0; sat = !byFinger;
        if (swipe && !fingers && v.W !== w0) { held = k; clearTimeout(heldT); heldT = setTimeout(letGo, 850); } }
      if (sent >= 0 && v.W !== w0) { sends = 0; send(sent); }
      if (live && was) { chrome(); if (still) stillTurn(); }
    },
    open() {
      document.querySelectorAll('#m-chapters [data-go]').forEach(q => { if (!L.some(w => w.id === q.dataset.go)) q.parentNode.hidden = true; });
      if (swipe) root.classList.add('swipe');
      layout(); keepW = root.clientWidth; chrome(); L.forEach(w => { if (w.dom && !w.made) { w.made = true; w.dom(v); } }); keys(); chrome(); layout(); fetchFor(0);
      if (document.fonts && !document.fonts.check('400 14px Sans')) document.fonts.load('400 14px Sans').then(() => { if (!gone) S.journey.size(); }, () => {});
      const name = location.hash.slice(1), w = name && L.find(q => q.id === name), fold = name && BEATS.find(q => q.id === (name === 'call' ? 'b3' : name)); let at = NaN; try { if (history.state) at = parseInt(sessionStorage.getItem('crowd-stop'), 10); else history.replaceState({ been: 1 }, ''); } catch (e) {}
      if (at >= 0 && location.hash && document.readyState !== 'complete') {
        const url = location.pathname + location.search, h = location.hash, put = u => { try { history.replaceState({ been: 1 }, '', u); } catch (e) {} }; put(url); addEventListener('load', () => setTimeout(() => { if (!location.hash) put(url + h); }, 300));
      }
      if (name === 'call' && !(at >= 0)) setTimeout(() => { if (!back) openSheet('m-call', go); }, 1100);
      const to = at >= 0 ? at : fold ? fold.k : w && w.i && w.beats.length ? w.beats[0].k : 0; if (to > 0) { toStop(to, true); if (still) requestAnimationFrame(() => stillTurn()); }
    },
    to(id, quick = true) { const b = BEATS.find(p => p.id === id); if (b) toStop(b.k, quick); },
    act(id, name) { const w = L.find(p => p.id === id); if (w && w.act) w.act(name, T()); }, firm(on) { firm = !!on; }, label(id, text) { const b = BEATS.find(p => p.id === id), a = b && b.el && b.el.querySelector('.go'); if (a) { a.textContent = text; if (ownA === a) own(b); } }, big(id, yes) { const b = BEATS.find(p => p.id === id), a = b && b.el && b.el.querySelector('.go'); if (a && a.hasAttribute('data-big') !== !!yes) { a.toggleAttribute('data-big', !!yes); if (ownA === a) grow(); } },
    at(p) { near(Math.round(p)); aim = -1; scrollTo(0, yOf(p)); jump = 2; },
    go(id, s = 0.02) { const w = L.find(p => p.id === id); if (w) { const p = qAt(w.b + s); near(Math.round(p)); aim = -1; scrollTo(0, yOf(p)); jump = true; } }, way(id, p) { const w = L.find(o => o.id === id); if (w) { const u = qAt(lerp(w.a, w.b, p)); near(Math.round(u)); aim = -1; scrollTo(0, yOf(u)); } },
    get s() { return { live, sign: { q: signQ, t: signT === null ? null : S.clock - signT, at: signAt }, aim, world: L[cur].id, beat: part && part.id, sm, q, Q0, VH: v.real, total, swipe, stops: STOPS.map(p => ({ id: p.b ? p.b.id : 'top', w: p.w.id, x: p.x, a: p.a, z: p.z, y: yPx(p.b ? p.b.k : 0), long: !!p.long })), worlds: L.map(w => ({ id: w.id, a: w.a, b: w.b, len: w.len, beats: w.beats.map(b => ({ id: b.id, k: b.k, from: b.from, to: b.to, hold: b.hold, top: b.top, low: b.low, h: b.h })) })) }; },
  };
  if (S.W) try { if (root.classList.contains('open')) S.journey.open(); else layout(); } catch (e) { S.fail(e); }
}
