// Draws the hero portrait from the brightness grid in portrait.js.
// `state.on` assembles it, `state.leave` scatters it on scroll, `lens` parts the dots at the pointer.
// `lean` turns the head, `grab` and `ripple` move the springs, `state.morph` flows the dots into an icon.
window.createDotPortrait = canvas => {
  const { cols, rows, data } = window.portraitDots;
  const ctx = canvas.getContext('2d');
  const state = { on: 1, leave: 0, morph: 0 };
  const lens = { x: 0, y: 0, power: 0 };
  const lean = { x: 0, y: 0 };
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dots = [];
  for (let i = 0; i < data.length; i++) {
    const value = parseInt(data[i], 36) / 35;
    if (!value) continue;
    const row = Math.floor(i / cols);
    const fade = Math.min(1, (rows - row) / 34);
    dots.push({
      x: i % cols + .5, y: row + .5,
      r: Math.sqrt(value) * .53 * fade,
      // The face resolves first, then the shoulders.
      wait: Math.min(1, Math.hypot(i % cols - 68, row - 40) / 125) * .55 + random() * .1,
      angle: random() * 6.283, reach: 6 + random() * 26,
      // Nearer parts of the head travel further when it turns.
      depth: Math.exp(-(((i % cols - 68) / 34) ** 2) - ((row - 42) / 46) ** 2),
      late: random() * .35, stiff: 150 + random() * 60,
      sx: 0, sy: 0, vx: 0, vy: 0, hold: 0, tx: 0, ty: 0, tr: 0
    });
  }
  // Icons are painted small, then read back as a list of dot positions.
  const icons = {
    message(c) { c.roundRect(6, 14, 68, 46, 12); c.moveTo(20, 58); c.lineTo(20, 74); c.lineTo(38, 58); c.fill();
      c.globalCompositeOperation = 'destination-out'; c.fillRect(18, 28, 44, 5); c.fillRect(18, 41, 28, 5); },
    flow(c) { c.lineWidth = 4; c.moveTo(20, 40); c.lineTo(36, 40); c.moveTo(56, 22); c.lineTo(40, 22); c.lineTo(40, 58); c.lineTo(56, 58); c.moveTo(36, 40); c.lineTo(40, 40); c.stroke();
      c.beginPath(); c.roundRect(2, 29, 22, 22, 6); c.roundRect(54, 11, 22, 22, 6); c.roundRect(54, 47, 22, 22, 6); c.fill(); },
    mail(c) { c.roundRect(4, 14, 72, 52, 8); c.fill(); c.globalCompositeOperation = 'destination-out';
      c.lineWidth = 5; c.beginPath(); c.moveTo(6, 20); c.lineTo(40, 45); c.lineTo(74, 20); c.stroke(); },
    check(c) { c.lineWidth = 13; c.lineCap = c.lineJoin = 'round'; c.moveTo(14, 42); c.lineTo(33, 61); c.lineTo(67, 21); c.stroke(); }
  };
  function setIcon(name) {
    const art = document.createElement('canvas');
    art.width = art.height = 80;
    const c = art.getContext('2d');
    c.beginPath();
    icons[name](c);
    const pixels = c.getImageData(0, 0, 80, 80).data;
    const spots = [];
    for (let i = 0; i < 6400; i++) if (pixels[i * 4 + 3] > 127) spots.push(i);
    // Both lists run top to bottom, so the dots pour instead of crossing.
    dots.forEach((dot, i) => {
      const spot = spots[Math.floor(i / dots.length * spots.length)];
      dot.tx = 24 + spot % 80;
      dot.ty = 30 + Math.floor(spot / 80);
      dot.tr = .4;
    });
  }

  let held = null;
  function grab(x, y) {
    held = { x, y, dx: 0, dy: 0 };
    for (const dot of dots) {
      dot.hold = Math.exp(-((dot.x - x) ** 2 + (dot.y - y) ** 2) / 420);
      if (dot.hold < .02) dot.hold = 0;
    }
  }
  function pull(x, y) {
    if (!held) return;
    const dx = x - held.x;
    const dy = y - held.y;
    const length = Math.hypot(dx, dy);
    const limit = length ? 34 * (1 - Math.exp(-length / 34)) / length : 0;
    held.dx = dx * limit;
    held.dy = dy * limit;
  }
  function release() {
    held = null;
    for (const dot of dots) dot.hold = 0;
  }
  const waves = [];
  function ripple(x, y) { waves.push({ x, y, age: 0 }); }

  // One step of the springs. Returns false once everything has settled.
  function step(seconds) {
    const dt = Math.min(.032, seconds) / 2;
    let energy = 0;
    for (const wave of waves) wave.age += dt * 2;
    while (waves.length && waves[0].age > 1.3) waves.shift();
    for (const dot of dots) {
      let ax = 0;
      let ay = 0;
      for (const wave of waves) {
        const dx = dot.x - wave.x;
        const dy = dot.y - wave.y;
        const distance = Math.hypot(dx, dy) || 1;
        const front = Math.abs(distance - wave.age * 130);
        if (front < 9) {
          const force = (1 - front / 9) * 900 * (1 - wave.age / 1.3);
          ax += dx / distance * force;
          ay += dy / distance * force;
        }
      }
      const homeX = held ? held.dx * dot.hold : 0;
      const homeY = held ? held.dy * dot.hold : 0;
      const stiff = dot.hold ? 420 : dot.stiff;
      const drag = dot.hold ? 30 : 5.5;
      for (let i = 0; i < 2; i++) {
        dot.vx += (ax + (homeX - dot.sx) * stiff - dot.vx * drag) * dt;
        dot.vy += (ay + (homeY - dot.sy) * stiff - dot.vy * drag) * dt;
        dot.sx += dot.vx * dt;
        dot.sy += dot.vy * dt;
      }
      energy = Math.max(energy, Math.abs(dot.vx) + Math.abs(dot.vy) + Math.abs(dot.sx) + Math.abs(dot.sy));
    }
    if (energy < .06 && !waves.length && !held) {
      for (const dot of dots) dot.sx = dot.sy = dot.vx = dot.vy = 0;
      return false;
    }
    return true;
  }
  // Is there a drawn dot under this point?
  const solid = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows - 8
    && data[Math.floor(y) * cols + Math.floor(x)] !== '0';

  let size = 0;
  let cell = 1;
  let pad = 0;

  function draw() {
    if (!size) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    const radius = 15;
    for (const dot of dots) {
      const t = Math.min(1, Math.max(0, (state.on - dot.wait) / .35));
      const rest = (1 - t) ** 3;
      const away = rest + state.leave * state.leave * 1.4;
      let homeX = dot.x + dot.sx + lean.x * dot.depth;
      let homeY = dot.y + dot.sy + lean.y * dot.depth;
      let base = dot.r;
      if (state.morph) {
        const m = Math.min(1, Math.max(0, (state.morph - dot.late) / .65));
        const eased = m * m * (3 - 2 * m);
        homeX += (dot.tx + dot.sx - homeX) * eased;
        homeY += (dot.ty + dot.sy - homeY) * eased;
        base += (dot.tr - base) * eased;
      }
      let x = homeX + Math.cos(dot.angle) * dot.reach * away;
      let y = homeY + Math.sin(dot.angle) * dot.reach * away - state.leave * dot.reach * .8;
      let r = base * (1 - rest) * (1 - state.leave * .7);
      if (lens.power > .01) {
        const dx = x - lens.x;
        const dy = y - lens.y;
        const distance = Math.hypot(dx, dy);
        if (distance < radius) {
          const force = (1 - distance / radius) ** 2 * lens.power;
          x += dx / (distance || 1) * force * 7;
          y += dy / (distance || 1) * force * 7;
          r *= 1 - force * .35;
        }
      }
      if (r < .04) continue;
      x = x * cell + pad;
      y = y * cell + pad * canvas.height / canvas.width;
      r *= cell;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 6.2832);
    }
    ctx.fill();
  }
  // The canvas is 124% of the portrait so scattered dots are not cut at its edge.
  new ResizeObserver(() => {
    const density = Math.min(2, devicePixelRatio || 1);
    size = canvas.clientWidth;
    canvas.width = Math.round(size * density);
    canvas.height = Math.round(canvas.clientHeight * density);
    cell = canvas.width / 1.24 / cols;
    pad = canvas.width * .12 / 1.24;
    draw();
  }).observe(canvas);
  return { state, lens, lean, draw, step, setIcon, grab, pull, release, ripple, solid, toGrid(event) {
    const box = canvas.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width * 1.24 - .12) * cols,
      y: ((event.clientY - box.top) / box.height * 1.24 - .12) * rows };
  } };
};
