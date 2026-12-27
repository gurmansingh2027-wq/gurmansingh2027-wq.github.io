(() => {
  const f = document.getElementById('callf'), tel = document.getElementById('tel'), say = document.getElementById('callsay'), ring = document.getElementById('ring'); if (!f || !window.fetch) return;
  const OLD = 'https://gurman-singh-portfolio.ai.studio/#voice-agent'; let wait = 0;
  const home = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname), LINE = home || !f.dataset.line ? '/api/call-me' : f.dataset.line, asks = document.getElementById('asks'), again = document.getElementById('again'), panel = document.getElementById('m-call'), to = document.getElementById('callto');
  const tell = (t, link) => { say.textContent = t; if (t) requestAnimationFrame(seen); if (link) { const a = document.createElement('a'); a.href = OLD; a.target = '_blank'; a.rel = 'noopener'; a.textContent = link; say.append(' ', a); } };
  const clean = s => { let n = s.replace(/[^\d+]/g, ''); n = n.slice(Math.max(0, n.lastIndexOf('+'))); if (/^00/.test(n)) n = '+' + n.slice(2); const m = /^(?:\+?91)?(?:\+?91|0)?([6-9]\d{9})$/.exec(n); if (m) n = '+91' + m[1]; return (/^\+91/.test(n) ? /^\+91[1-9]\d{9}$/ : /^\+[1-9]\d{9,14}$/).test(n) ? n : ''; };
  let rung = '', later = 0; const ringing = on => { clearTimeout(later); wait = on ? Date.now() + 60000 : 0; panel.classList.toggle('on', on); asks.hidden = !on; ring.disabled = false; if (on) { to.textContent = rung.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3'); later = setTimeout(() => ours() ? tell('If it did not ring, check the number and try again.') : ringing(false), 60000); } else tell(''); };
  again.addEventListener('click', () => { const w = wait; ringing(false); wait = w; tel.focus(); });
  f.noValidate = true;
  document.getElementById('agree').addEventListener('change', e => { if (e.target.checked && /tick the box/.test(say.textContent)) tell(''); });
  const box = document.getElementById('sheet'), vv = window.visualViewport, ours = () => box.hasAttribute('open') && box.contains(f); let up = 0; box.addEventListener('close', () => { if (!asks.hidden && Date.now() >= wait) ringing(false); });
  const lift = () => {
    const here = ours() && vv.scale < 1.02, under = here ? Math.round(box.offsetTop + box.offsetHeight + up - vv.offsetTop - vv.height) : 0, now = under > 80 ? (up && Math.abs(under - up) < 8 ? up : under) : 0, first = !up; if (!now && !up) { if (here && document.activeElement === tel) show(); return; }
    up = now; box.classList.toggle('typing', up > 0); if (!up) return;
    box.style.setProperty('--kb', up + 'px'); box.style.setProperty('--room', Math.round(vv.height - 6) + 'px'); box.style.setProperty('--sky', Math.round(vv.offsetTop) + 'px');
    if (first) show();
  };
  function show() { const b = box.getBoundingClientRect(), t = tel.getBoundingClientRect(), r = ring.getBoundingClientRect(); box.scrollTop += Math.max(0, Math.min(r.bottom + 14 - b.bottom, t.top - 40 - b.top)); }
  function seen() { const b = box.getBoundingClientRect(), s = say.getBoundingClientRect(); box.scrollTop += Math.max(0, s.bottom + 14 - b.bottom) - Math.max(0, b.top + 14 - s.top); }
  if (box && vv) { vv.addEventListener('resize', lift); vv.addEventListener('scroll', lift); }
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (ring.disabled) return; const phone = clean(tel.value);
    if (!phone) { tell('That number does not look right. Start with the country code, like +91, then the full number.'); tel.focus(); return; }
    if (!document.getElementById('agree').checked) { tell('Please tick the box first, so the agent may call you.'); return; }
    if (phone === rung && Date.now() < wait) { tell('It is already ringing you. Give it a minute.'); return; }
    ring.disabled = true; tell('Calling...'); const slow = setTimeout(() => tell('One moment, the line is waking up.'), 5000);
    try {
      const stop = window.AbortController && new AbortController(), id = stop && setTimeout(() => stop.abort(), 30000), r = await fetch(LINE, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone }), signal: stop && stop.signal }); clearTimeout(id);
      const j = await r.json().catch(() => null);
      if (r.ok && (j ? !j.error : LINE !== '/api/call-me')) { clearTimeout(slow); rung = phone; ringing(true); tell('Your phone will ring in about 10 seconds, from a number you won’t recognise. Pick up and start talking.'); say.focus({ preventScroll: true }); box.scrollTop = 0; return; }
      clearTimeout(slow); if (j && j.error && r.status !== 404 && r.status < 500) tell(String(j.error).slice(0, 160));
      else tell('The line is not open right now.', 'Try it on my other site.');
    } catch (x) { clearTimeout(slow); if (x && x.name === 'AbortError') { rung = phone; wait = Date.now() + 60000; tell('That took too long. If your phone does not ring in the next minute, try again.'); } else tell('The line is not open right now.', 'Try it on my other site.'); }
    ring.disabled = false;
  });
})();
