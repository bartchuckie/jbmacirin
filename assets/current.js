// Two sheets of points with different depths. Paint once at the display size,
// then let Anime.js move the layers independently without redrawing every point.
(() => {
  function draw(canvas, foreground) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const density = Math.min(2, devicePixelRatio, 2400 / width);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx.scale(density, density);
    ctx.globalCompositeOperation = 'lighter';

    let seed = foreground ? 239 : 891;
    const random = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296;
    const { sin, cos, exp, pow } = Math;
    const colors = ['#ae1c02', '#fb3303', '#ff5608', '#ff8524', '#ffad56'];
    const size = Math.min(1.5, Math.max(.85, width / 1550));

    function ribbon(rows, spacing, profile) {
      const count = width / spacing;
      for (let j = 0; j < rows; j++) {
        const z = j / rows;
        const noise = pow(random(), 4);
        const weight = (1 - noise * .65) * sin(Math.PI * z) ** .55;
        ctx.fillStyle = colors[Math.floor(random() ** 2 * colors.length)];
        for (let i = 0; i < count; i++) {
          const t = i / count;
          const x = t + .042 * sin(4 * t + z * 2);
          const y = profile(x, z);
          const spread = (random() - .5) * (2 + noise * 30);
          const r = (.45 + random() * 1.28) * size;
          const brightness = Math.min(1, Math.max(0, (x - .33) * 3.3));
          ctx.globalAlpha = weight * brightness * (.12 + random() * .67);
          ctx.fillRect(x * width + spread, y * height + spread, r, r);
        }
      }
    }

    if (foreground) {
      ribbon(136, 3.7, (x, z) =>
        .98 - .22 * x - .14 * exp(-((x - .52) ** 2) * 44) +
        .071 * sin(x * 12 + z * 2.35) + .12 * cos(x * 6 + z * 1.65) - .19 * exp(-((x - .97) ** 2) * 88) +
        .12 * (z - .5));
    } else {
      ribbon(184, 3.25, (x, z) =>
        .98 - .71 * x - .7 * (x - .84) + .093 * cos(x * 13 - z * 3) +
        .18 * sin(7 * x - z * 2.4) + .18 * (z - .5));
      ribbon(60, 4, (x, z) =>
        .96 - .65 * x + .14 * sin(x * 12 + z * 2.6) + .17 * z);
    }
    // Scatter a few larger, out-of-focus points away from the surface.
    for (let i = 0; i < width * 2; i++) {
      const x = random();
      const y = (foreground ? .97 - x * .2 : .95 - .66 * x) + (random() + random() - 1) * .48;
      const r = size * (random() ** 6 * 2.45 + .55);
      ctx.globalAlpha = random() ** 2 * x * .86;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(x * width, y * height, r, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  const visible = new Set();
  const sizes = new WeakMap();
  const paint = canvas => {
    const key = canvas.clientWidth + '/' + canvas.clientHeight;
    if (sizes.get(canvas) === key) return;
    sizes.set(canvas, key);
    draw(canvas, canvas.classList.contains('near'));
  };
  const resize = new ResizeObserver(entries => {
    for (const { target } of entries) if (visible.has(target)) paint(target);
  });
  const viewport = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        visible.add(target);
        paint(target);
      } else visible.delete(target);
    }
  }, { rootMargin: '300px' });
  document.querySelectorAll('.current').forEach(canvas => {
    resize.observe(canvas);
    viewport.observe(canvas);
  });
})();
