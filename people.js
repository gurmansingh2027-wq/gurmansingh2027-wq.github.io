(() => {
  const LOOKS = [
    { hair: 'short', top: 'shirt' },
    { hair: 'bun', top: 'sari' },
    { hair: 'turban', top: 'kurta' },
    { hair: 'long', top: 'tee', item: 'tote' },
    { hair: 'cap', top: 'tee', item: 'pack' },
    { hair: 'curly', top: 'jacket' },
    { hair: 'braid', top: 'kurta', item: 'phone' },
    { hair: 'bald', top: 'shirt', item: 'office' },
    { hair: 'scarf', top: 'dress' },
    { hair: 'short', top: 'hoodie', item: 'headphones' },
    { hair: 'bob', top: 'jacket', item: 'coffee' },
    { hair: 'braid', top: 'sari' },
    { hair: 'cap', top: 'shirt', item: 'box' },
    { hair: 'short', top: 'tee', size: 0.66, item: 'pack' },
    { hair: 'bunches', top: 'dress', size: 0.62 },
    { hair: 'turban', top: 'shirt', item: 'phone' },
    { hair: 'long', top: 'dress', item: 'phone' },
    { hair: 'bald', top: 'kurta', item: 'stick' },
    { hair: 'curly', top: 'hoodie', item: 'phone' },
    { hair: 'bun', top: 'jacket', item: 'office' },
  ];

  function draw(c, look, pose, ph, p) {
    const walk = pose === 'walk';
    const s = walk ? Math.sin(ph) : 0, co = walk ? Math.cos(ph) : 0;
    const bob = walk ? -Math.abs(co) * 5 : 0;
    const longSkirt = look.top === 'sari';
    const fill = (col, d) => { c.fillStyle = col; c.fill(new Path2D(d)); };
    const limb = (d, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(d)); };
    const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    c.save();
    c.lineCap = c.lineJoin = 'round';
    const z = look.size || 1;
    c.scale(z, z);

    const leg = (dir, col, shoe) => {
      const fx = 2 + dir * (walk ? s * 32 : 12), lift = walk ? Math.max(0, dir * co) * 14 : 0;
      const kx = fx * 0.55 + 6 + (lift ? 5 : 0);
      limb(`M${dir * 6} ${-118 + bob} Q${kx} ${-66 - lift} ${fx} ${-16 - lift}`, longSkirt ? 16 : 25, col);
      limb(`M${fx - 4} ${-8 - lift} L${fx + 17} ${-7 - lift}`, 14, shoe);
      if (p.sole) limb(`M${fx - 8} ${-3 - lift} L${fx + 21} ${-3 - lift}`, 5, p.sole);
    };
    leg(-1, p.bottom2, p.shoe);
    leg(1, p.bottom, p.shoe);
    c.translate(0, bob);

    if (look.item === 'pack') fill(p.item, 'M-24 -212 C-60 -214 -62 -196 -60 -150 C-60 -134 -50 -130 -22 -132 Z');
    if (look.hair === 'long') fill(p.hair, 'M8 -290 C-34 -300 -36 -250 -36 -196 C-26 -188 -8 -190 0 -198 L8 -240 Z');
    if (look.hair === 'braid') limb('M-16 -262 C-36 -244 -34 -214 -30 -176', 13, p.hair);
    if (look.top === 'hoodie') fill(p.top2, 'M-30 -214 C-40 -238 -16 -244 2 -232 L14 -212 Z');

    const T = {
      tee: 'M-30 -212 C-28 -230 28 -230 32 -210 L31 -112 C30 -104 -28 -104 -29 -112 Z',
      shirt: 'M-31 -212 C-28 -231 28 -231 33 -210 L33 -104 C20 -98 -20 -98 -31 -104 Z',
      jacket: 'M-34 -212 C-30 -232 30 -232 36 -210 L37 -98 C36 -92 -34 -92 -35 -98 Z',
      hoodie: 'M-34 -210 C-30 -231 30 -231 36 -208 L35 -108 C34 -98 -32 -98 -34 -108 Z',
      kurta: `M-30 -212 C-28 -231 28 -231 32 -210 L${42 + s * 3} -70 C20 -64 -20 -64 ${-38 + s * 3} -70 Z`,
      dress: `M-28 -212 C-26 -230 26 -230 30 -210 L28 -150 L${48 + s * 4} -62 C20 -54 -20 -54 ${-42 + s * 4} -62 L-26 -150 Z`,
      sari: `M-28 -212 C-26 -230 26 -230 30 -210 L29 -140 L${46 + s * 4} -16 C20 -9 -20 -9 ${-40 + s * 4} -16 L-28 -140 Z`,
    }[look.top];
    fill(p.top, T);
    c.save(); c.clip(new Path2D(T));
    fill(p.shade, 'M-70 -240 L-10 -240 C-14 -160 -18 -80 -30 0 L-70 0 Z');
    if (look.top === 'jacket') { fill(p.top2, 'M8 -236 L40 -236 L40 -90 L16 -90 Z'); limb('M15 -226 L17 -90', 3, p.shade); }
    if (look.top === 'shirt') limb('M20 -222 L22 -100', 3, p.shade);
    if (look.top === 'kurta') limb('M18 -222 L20 -168', 4, p.top2);
    if (look.top === 'sari') { fill(p.top2, 'M-40 -224 L6 -236 L44 -150 L42 -112 Z'); limb('M-36 -32 L56 -32', 7, p.top2); }
    if (look.top === 'dress') limb('M-60 -76 L60 -76', 6, p.top2);
    c.restore();
    if (look.top === 'sari') fill(p.top2, `M-26 -214 C-40 -190 ${-44 + s * 5} -140 ${-40 + s * 6} -88 L${-22 + s * 5} -92 C-22 -140 -16 -180 -10 -218 Z`);

    limb('M1 -220 L4 -238', 23, p.skin2);
    c.save(); c.translate(6, -218); c.scale(1.22, 1.22); c.translate(-6, 229);
    dot(6, -264, 28, p.skin);
    dot(34, -258, 5, p.skin);
    dot(-3, -259, 6, p.skin2);
    dot(20, -266, 3.6, p.eye);
    limb(pose === 'cheer' ? 'M17 -250 Q24 -240 29 -250' : 'M20 -249 Q25 -246 29 -249', 3, p.eye);

    const cap = 'M34 -274 C24 -302 -24 -300 -23 -258 C-14 -260 -10 -268 -8 -276 C6 -270 22 -270 34 -274 Z';
    if (['short', 'long', 'braid', 'bun', 'bob', 'bunches'].includes(look.hair)) fill(p.hair, cap);
    if (look.hair === 'bun') dot(-22, -286, 14, p.hair);
    if (look.hair === 'bob') fill(p.hair, 'M10 -290 C-30 -298 -32 -256 -28 -232 L-8 -236 C-10 -256 -6 -270 10 -278 Z');
    if (look.hair === 'bunches') { dot(-24, -280, 13, p.hair); dot(8, -297, 12, p.hair); }
    if (look.hair === 'curly') [[-20, -268], [-20, -284], [-6, -296], [12, -298], [27, -288], [-14, -252]].forEach(([x, y]) => dot(x, y, 14, p.hair));
    if (look.hair === 'bald') fill(p.hair, 'M-22 -270 C-26 -250 -18 -242 -10 -244 C-6 -252 -8 -262 -10 -270 Z');
    if (look.hair === 'cap') { fill(p.item, 'M-23 -268 C-24 -304 32 -304 34 -274 L58 -270 L57 -262 L-23 -264 Z'); }
    if (look.hair === 'turban') {
      fill(p.item, 'M-25 -266 C-34 -306 -2 -314 14 -308 C34 -304 40 -288 36 -274 C20 -284 0 -284 -25 -266 Z');
      limb('M-22 -276 C-6 -298 20 -300 33 -284', 3, p.shade);
      fill(p.hair, 'M-6 -254 C2 -246 14 -244 33 -254 C35 -236 22 -226 8 -229 C-2 -232 -8 -242 -6 -254 Z');
    }
    if (look.hair === 'scarf') {
      fill(p.item, 'M30 -280 C14 -304 -30 -298 -28 -256 C-28 -236 -34 -216 -30 -204 L24 -206 C26 -218 20 -230 12 -236 C-4 -246 0 -272 30 -280 Z');
    }
    if (look.item === 'headphones') { limb('M-3 -262 C-8 -304 24 -304 18 -286', 6, p.item); dot(-3, -260, 11, p.item); }

    c.restore();

    const holds = ['phone', 'coffee', 'box'].includes(look.item);
    let a, hx, hy;
    if (pose === 'cheer') { const w = Math.sin(ph) * 9; hx = 62 + w; hy = -286; a = `M0 -204 Q48 -204 ${hx} ${hy}`; }
    else if (holds) { hx = look.item === 'box' ? 38 : 42; hy = look.item === 'box' ? -146 : -178; a = `M0 -204 Q4 -152 ${hx} ${hy}`; }
    else if (walk) { hx = 8 - s * 34; hy = -118 - Math.abs(s) * 8; a = `M0 -204 Q${-4 - s * 8} -160 ${hx} ${hy}`; }
    else { hx = 24; hy = -112; a = `M-2 -204 Q-4 -156 ${hx} ${hy}`; }
    if (look.item === 'box' && pose !== 'cheer') { c.fillStyle = p.item; c.fillRect(24, -176, 54, 46); c.fillStyle = p.shade; c.fillRect(46, -176, 9, 46); }
    if (look.item === 'office') { c.fillStyle = p.item; c.fillRect(hx - 24, -118, 48, 36); limb(`M${hx - 9} -119 Q${hx} -132 ${hx + 9} -119`, 4, p.item); }
    if (look.item === 'tote') { limb('M-8 -210 L-20 -140 M8 -210 L6 -140', 4, p.item); fill(p.item, 'M-28 -146 L14 -146 L18 -94 L-32 -94 Z'); }
    if (look.item === 'stick') limb(`M${hx + 6} -118 L${hx + 20} -4`, 6, p.item);
    limb(a, 20, p.arm);
    dot(hx, hy, 9, p.skin2);
    if (look.item === 'phone' && pose !== 'cheer') { c.save(); c.translate(hx + 6, hy - 14); c.rotate(0.22); c.fillStyle = p.item; c.fillRect(-7, -15, 15, 29); c.restore(); }
    if (look.item === 'coffee' && pose !== 'cheer') { c.fillStyle = p.item; c.fillRect(hx - 3, hy - 24, 17, 26); }
    if (look.item === 'pack') limb('M-6 -218 C10 -202 10 -170 -8 -150', 6, p.item);
    c.restore();
  }

  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const lit = r => {
    const skin = pick(r, [['#DCCFB7', '#C9BB9F'], ['#CFC0A5', '#BBAB8E'], ['#BCAC8F', '#A8977A'], ['#A8977B', '#958466']]);
    const cloth = ['#DAD2C2', '#CBC1AE', '#BEB39E', '#AFA38D', '#9F937D', '#E6DFD1'];
    const top = pick(r, cloth), top2 = pick(r, cloth.filter(x => x !== top));
    const b = pick(r, [['#8E836F', '#7E7461'], ['#A09580', '#8F846F'], ['#7B715E', '#6C6351'], ['#B2A792', '#A0957F']]);
    return { skin: skin[0], skin2: skin[1], eye: '#4A4234', hair: pick(r, ['#6B614F', '#7F745F', '#5C5343', '#A3977F']), top, top2, arm: top, bottom: b[0], bottom2: b[1], shoe: '#6B614F', item: pick(r, ['#756B58', '#8A7F69', '#978B75']), shade: 'rgba(70,56,30,.13)' };
  };
  const dark = r => {
    const top = pick(r, ['#3A3226', '#332C21', '#41382B', '#2F281E']);
    return { skin: '#4C4233', skin2: '#43392C', eye: '#1B1711', hair: '#29231A', top, top2: '#383024', arm: top, bottom: '#2C261C', bottom2: '#262018', shoe: '#211C15', item: '#27211A', shade: 'rgba(0,0,0,.18)' };
  };
  const HOT = { skin: '#A8653A', skin2: '#8F5230', eye: '#15130F', hair: '#15130F', top: '#FF4A1C', top2: '#15130F', arm: '#E63C10', arm2: '#C7330C', bottom: '#2C2820', bottom2: '#15130F', shoe: '#FF4A1C', sole: '#FFFFFF', item: '#15130F', shade: 'rgba(120,20,0,.16)' };

  window.People = { LOOKS, draw, lit, dark, HOT, HERO: { hair: 'short', top: 'tee' } };
})();
