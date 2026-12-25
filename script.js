(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const mobile = matchMedia('(max-width: 1000px)');
  const lib = window.anime;
  const moves = () => Boolean(lib && motion.matches);

  // Navigation
  const mast = $('.mast');
  const menu = $('.menu');
  const nav = $('#navigation');
  const links = all('#navigation a');
  const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    if (open && moves()) {
      lib.animate(nav, { clipPath: ['inset(0 0 100% 0 round 28px)', 'inset(0 0 0% 0 round 28px)'], duration: 380, ease: 'outExpo',
        onComplete: self => self.revert() });
    }
  }
  menu.addEventListener('click', () => setMenu(!isOpen()));
  mobile.addEventListener('change', () => setMenu(false));
  document.addEventListener('click', event => {
    if (isOpen() && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (isOpen() && !nav.contains(event.target) && event.target !== menu) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setMenu(false);
      menu.focus();
    }
  });

  // Current section. Compare in page order, since the last section can be short.
  const stops = links.map(link => ({ link, section: $(link.hash) }));
  let active = links[0];
  let offsets = [];
  function highlight() {
    const edge = scrollY + innerHeight * .35;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = atEnd ? links.length - 1 : Math.max(0, offsets.findLastIndex(top => top <= edge));
    if (links[index] === active) return;
    active.removeAttribute('aria-current');
    active = links[index];
    active.setAttribute('aria-current', 'location');
  }
  function measure() {
    offsets = stops.map(({ section }) => section.getBoundingClientRect().top + scrollY);
    highlight();
  }
  measure();
  new ResizeObserver(measure).observe(document.body);
  addEventListener('scroll', highlight, { passive: true });

  function openAnchor() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('details')) target.open = true;
  }
  addEventListener('hashchange', openAnchor);
  openAnchor();
  all('a[href^="#"]').forEach(link => link.addEventListener('click', () => {
    const target = document.getElementById(link.hash.slice(1));
    if (target?.matches('details')) target.open = true;
  }));

  // Project screenshots
  const viewer = $('#project-viewer');
  all('.preview').forEach(link => link.addEventListener('click', event => {
    if (!viewer.showModal || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    const image = viewer.querySelector('img');
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    viewer.showModal();
  }));
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });

  // Each sample workflow brings up its own screenshot.
  const shot = $('#automation .preview');
  all('.samples a').forEach(link => {
    const show = () => {
      const image = shot.querySelector('img');
      if (image.getAttribute('src') === link.dataset.shot) return;
      const next = new Image();
      next.onload = () => {
        image.src = shot.href = link.dataset.shot;
        image.alt = link.dataset.alt;
        if (moves()) lib.animate(image, { clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'], duration: 520, ease: 'outExpo' });
      };
      next.src = link.dataset.shot;
    };
    link.addEventListener('pointerenter', show);
    link.addEventListener('focus', show);
  });

  // Toolkit: Anime.js Layout moves every tile to its place in the next arrangement.
  const mosaic = $('.mosaic');
  const tiles = [...mosaic.children];
  const groups = all('.groups li button');
  const list = $('.groups');
  let layout = null;
  let group = 0;
  let inView = false;
  let timer = 0;
  function arrange(index) {
    mosaic.dataset.grid = index + 1;
    tiles.forEach(tile => tile.classList.toggle('on', Number(tile.dataset.group) === index));
  }
  function showGroup(index) {
    if (index === group) return;
    group = index;
    groups.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    if (!moves()) {
      layout?.revert();
      layout = null;
      return arrange(index);
    }
    layout ??= lib.createLayout(mosaic, { children: tiles, swapAt: { opacity: 1 } });
    layout.update(() => arrange(index), { duration: 900, delay: lib.stagger(22), ease: 'inOutQuart' });
  }
  // The areas rotate on their own. Scrolling steps through them too, and either one
  // restarts the wait, so the two never compete.
  function schedule(wait = 2600) {
    clearTimeout(timer);
    if (!inView || !moves() || document.hidden) return;
    timer = setTimeout(() => {
      // Hold still while someone is reading or tabbing through the list.
      if (!list.matches(':hover, :has(:focus-visible)')) showGroup((group + 1) % groups.length);
      schedule();
    }, wait);
  }
  groups.forEach((button, i) => button.addEventListener('click', () => {
    showGroup(i);
    schedule(7000);
  }));
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  }, { threshold: .3 }).observe(mosaic);
  document.addEventListener('visibilitychange', () => schedule());

  const track = $('.tool-track');
  const stage = $('.tool-stage');
  let pinned = false;
  let lastStep = -1;
  function pin() {
    const room = innerHeight - mast.offsetHeight;
    pinned = moves() && !mobile.matches && stage.offsetHeight + 24 <= room;
    track.classList.toggle('pinned', pinned);
    stage.style.top = pinned ? mast.offsetHeight + (room - stage.offsetHeight) / 2 + 'px' : '';
    track.style.height = pinned ? stage.offsetHeight + innerHeight * 1.6 + 'px' : '';
  }
  function stepTools() {
    if (!moves()) return;
    const box = (pinned ? track : mosaic).getBoundingClientRect();
    const progress = pinned
      ? (parseFloat(stage.style.top) - box.top) / (box.height - stage.offsetHeight)
      : (innerHeight - box.top) / (innerHeight + box.height);
    const step = Math.min(groups.length - 1, Math.max(0, Math.floor(progress * groups.length)));
    if (step === lastStep) return;
    const first = lastStep < 0;
    lastStep = step;
    if (first && !inView) return;
    showGroup(step);
    schedule();
  }
  pin();
  new ResizeObserver(pin).observe(stage);
  addEventListener('resize', pin);
  addEventListener('scroll', stepTools, { passive: true });
  // Measured tile sizes belong to one breakpoint only.
  matchMedia('(max-width: 740px)').addEventListener('change', () => {
    layout?.revert();
    layout = null;
    [mosaic, ...mosaic.querySelectorAll('[style]')].forEach(node => node.removeAttribute('style'));
    arrange(group);
  });

  // Sample automation run
  const samples = [
    { ai: 'Service booking. Leaking tap, Friday morning, Tagum.', check: 'Phone number is missing',
      record: 'Row added, waiting for details',
      draft: '“Thanks for your message. What number can we call on Friday?” Held for approval.' },
    { ai: 'Product question. Two-seater bench, stock and delivery fee.', check: 'All details are present',
      record: 'Row added, marked new',
      draft: '“Thanks for asking about the bench. We’ll confirm stock and the delivery fee today.” Held for approval.' },
    { ai: 'Unclear. Repeat contact, wants a phone call.', check: 'Too unclear to answer automatically',
      record: 'Row added, needs review',
      person: 'Reads the message and calls back. No reply is drafted.' }
  ];
  const flow = $('.flow');
  const wires = $('.wires');
  const status = $('.run .sr');
  const choices = all('.messages button');
  const node = name => flow.querySelector(`[data-node=${name}]`);
  const svg = (name, attributes) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const key in attributes) element.setAttribute(key, attributes[key]);
    return element;
  };
  let sample = 0;
  let playing = null;
  let played = false;

  function connect(from, to) {
    const origin = flow.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    if (b.left >= a.right) {
      const [x1, y1, x2, y2] = [a.right - origin.left, a.top + a.height / 2 - origin.top, b.left - origin.left, b.top + b.height / 2 - origin.top];
      const middle = (x1 + x2) / 2;
      return `M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`;
    }
    const [x1, y1, x2, y2] = [a.left + a.width / 2 - origin.left, a.bottom - origin.top, b.left + b.width / 2 - origin.left, b.top - origin.top];
    const middle = (y1 + y2) / 2;
    return `M${x1} ${y1}C${x1} ${middle} ${x2} ${middle} ${x2} ${y2}`;
  }
  function route() {
    return ['form', 'ai', 'check', 'record', samples[sample].person ? 'person' : 'draft'].map(node);
  }
  function drawWires() {
    wires.replaceChildren();
    const path = route();
    const other = node(samples[sample].person ? 'draft' : 'person');
    if (other.offsetParent) wires.append(svg('path', { d: connect(node('record'), other) }));
    return path.slice(1).map((to, i) => {
      const d = connect(path[i], to);
      const trail = svg('path', { d, class: 'trail', 'stroke-dasharray': 'none' });
      wires.append(svg('path', { d }), trail);
      return trail;
    });
  }
  function fill() {
    const now = samples[sample];
    for (const name of ['ai', 'check', 'record', 'draft', 'person']) {
      node(name).querySelector('p').textContent = now[name]
        || (name === 'draft' ? 'Not used for this message' : 'Not needed for this message');
    }
    node('draft').classList.toggle('off', !now.draft);
    node('person').classList.toggle('off', !now.person);
  }
  function settle() {
    playing?.revert();
    playing = null;
    all('.node.now').forEach(item => item.classList.remove('now'));
    drawWires();
    route().forEach(item => item.classList.add('now'));
  }
  function play(announce = true) {
    played = true;
    settle();
    fill();
    const trails = drawWires();
    const path = route();
    if (announce) status.textContent = path.slice(1).map(item => item.innerText.replace(/\s+/g, ' ')).join('. ');
    if (!moves()) return settle();
    path.forEach(item => item.classList.remove('now'));
    path[0].classList.add('now');
    const packet = svg('circle', { r: 7, class: 'packet' });
    wires.append(packet);
    const timeline = lib.createTimeline({ defaults: { ease: 'inOutQuad' }, onComplete: () => requestAnimationFrame(settle) });
    trails.forEach((trail, i) => {
      const at = 250 + i * 850;
      const { translateX, translateY } = lib.svg.createMotionPath(trail);
      timeline
        .add(packet, { translateX, translateY, duration: 480 }, at)
        .add(lib.svg.createDrawable(trail), { draw: ['0 0', '0 1'], duration: 480 }, at)
        .call(() => path[i + 1].classList.add('now'), at + 460)
        .add(path[i + 1].querySelector('p'), {
          clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'], duration: 420, ease: 'outCubic'
        }, at + 440);
    });
    playing = timeline;
  }
  choices.forEach((button, i) => button.addEventListener('click', () => {
    sample = i;
    choices.forEach((other, j) => other.setAttribute('aria-pressed', String(i === j)));
    play();
  }));
  $('#replay').addEventListener('click', () => play());
  settle();
  let flowWidth = flow.clientWidth;
  new ResizeObserver(() => {
    if (flow.clientWidth === flowWidth) return playing || drawWires();
    flowWidth = flow.clientWidth;
    settle();
  }).observe(flow);
  document.fonts?.ready.then(() => playing || settle());
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!played) play(false);
  }, { threshold: .55 }).observe(flow);

  // Connect, run, check: three shapes on one timeline, looping while in view.
  // One clock drives it. Time moves it on, and scrolling pushes it forward or back.
  const method = $('.method ol');
  let shapes = null;
  let shapesInView = false;
  let shapeFrame = 0;
  let clock = 0;
  let clockAt = 0;
  let scrollAt = scrollY;
  function buildShapes() {
    const { animate, createTimeline, stagger } = lib;
    const shape = name => method.querySelector('.' + name);
    // The synced circle owns its whole trip, including the way back.
    const back = 5200;
    const circle = animate(shape('circle'), {
      '--go': [{ from: 0, to: 1, duration: 900 }, { to: 0, duration: 900, delay: back - 900 }], ease: 'inOutQuart'
    });
    return createTimeline({ autoplay: false, defaults: { ease: 'inOutQuart' } })
      .sync(circle, 0)
      .add(shape('triangle'), { '--go': [0, 1], rotate: ['0turn', '1turn'], duration: 700, alternate: true, loop: 2 }, 900)
      .add(shape('square'), { '--go': [0, 1], rotate: ['0turn', '.5turn'], duration: 900 }, 3000)
      // Return together, so the loop has no jump.
      .add([shape('triangle'), shape('square')], { '--go': [1, 0], duration: 900, delay: stagger(90, { start: 90 }) }, back);
  }
  function tickShapes(now) {
    clock += Math.min(50, now - clockAt) + (scrollY - scrollAt) * 2.5;
    clockAt = now;
    scrollAt = scrollY;
    const length = shapes.duration + 500;
    clock = (clock % length + length) % length;
    shapes.seek(Math.min(clock, shapes.duration));
    shapeFrame = requestAnimationFrame(tickShapes);
  }
  function runShapes() {
    cancelAnimationFrame(shapeFrame);
    if (!moves()) {
      shapes?.revert();
      shapes = null;
      return;
    }
    if (!shapesInView) return;
    shapes ??= buildShapes();
    clockAt = performance.now();
    scrollAt = scrollY;
    shapeFrame = requestAnimationFrame(tickShapes);
  }
  new IntersectionObserver(([entry]) => {
    shapesInView = entry.isIntersecting;
    runShapes();
  }).observe(method);

  // First screen
  const hero = $('.hero');
  const portrait = window.createDotPortrait($('.portrait canvas'));
  let scope = null;
  let entered = false;
  function firstScreen() {
    const { animate, createAnimatable, createTimeline, onScroll, splitText, stagger, utils } = lib;
    const { state, lens, draw, toGrid } = portrait;

    if (!entered && scrollY < 80) {
      const { chars } = splitText('#headline', { words: false, chars: true });
      createTimeline()
        .add(state, { on: [0, 1], duration: 1700, ease: 'linear', onUpdate: draw }, 0)
        .add(chars, {
          y: [{ to: '-2.75rem', ease: 'outExpo', duration: 420 }, { to: 0, ease: 'outBounce', duration: 640, delay: 60 }],
          rotate: { from: '-1turn', delay: 0 },
          delay: stagger(24), ease: 'inOutCirc'
        }, 60);
      all('.figures strong').forEach(figure => {
        const counter = { value: 0 };
        const { count, suffix = '' } = figure.dataset;
        animate(counter, { value: Number(count), duration: 1300, delay: 500, ease: 'outExpo',
          onUpdate: () => { figure.textContent = Math.round(counter.value) + suffix; } });
      });
    }
    entered = true;

    // The lens and the turn of the head trail the pointer by half a second.
    const { lean, step, setIcon, grab, pull, release, ripple, solid } = portrait;
    const follow = createAnimatable(lens, { x: 500, y: 500, power: 400, ease: 'out(3)' });
    const turn = createAnimatable(lean, { x: 700, y: 700, ease: 'out(3)' });
    let until = 0;
    let frame = 0;
    let last = 0;
    function render(now) {
      const busy = step((now - last) / 1000);
      last = now;
      draw();
      frame = busy || now < until ? requestAnimationFrame(render) : 0;
    }
    function wake(time = 820) {
      until = Math.max(until, performance.now() + time);
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(render);
    }

    // The dots pour into an icon and back again.
    let morph = null;
    function become(icon, stay = false) {
      morph?.cancel();
      if (state.morph < .05) setIcon(icon);
      else {
        // Already an icon: go home first, then form the new one.
        morph = animate(state, { morph: 0, duration: 260, ease: 'outQuad', onUpdate: draw,
          onComplete: () => become(icon, stay) });
        return;
      }
      morph = createTimeline({ onUpdate: draw }).add(state, { morph: 1, duration: 850, ease: 'outQuad' });
      if (!stay) morph.add(state, { morph: 0, duration: 850, ease: 'inOutQuad' }, '+=1000');
    }
    function goHome() {
      morph?.cancel();
      morph = animate(state, { morph: 0, duration: 750, ease: 'inOutQuad', onUpdate: draw });
    }
    const triggers = [[$('.actions [href="#ai"]'), 'flow'], [$('.actions [href="#contact"]'), 'mail']];
    const listeners = triggers.flatMap(([element, icon]) => {
      const enter = event => { if (event.type === 'focus' ? element.matches(':focus-visible') : event.pointerType === 'mouse') become(icon, true); };
      const leave = () => { if (state.morph || morph) goHome(); };
      return [[element, 'pointerenter', enter], [element, 'focus', enter], [element, 'pointerleave', leave], [element, 'blur', leave]];
    });

    const taps = ['message', 'flow', 'check'];
    let tap = 0;
    let press = null;
    let touched = false;
    // If nobody has tried it, show once that the portrait can change.
    const hint = setTimeout(() => { if (!touched && scrollY < 80) become('message'); }, 9000);
    function onDown(event) {
      if (event.button || event.target.closest('a, button')) return;
      const { x, y } = toGrid(event);
      if (!solid(x, y)) return;
      touched = true;
      press = { x, y, id: event.pointerId, time: performance.now(), moved: 0 };
      grab(x, y);
      follow.power(0);
      hero.style.cursor = 'grabbing';
      wake();
    }
    function onMove(event) {
      const { x, y } = toGrid(event);
      if (press) {
        if (event.pointerId !== press.id) return;
        press.moved = Math.max(press.moved, Math.hypot(x - press.x, y - press.y));
        pull(x, y);
        return wake();
      }
      if (event.pointerType !== 'mouse') return;
      hero.style.cursor = solid(x, y) && !event.target.closest('a, button') ? 'grab' : '';
      follow.x(utils.clamp(x, -30, 150));
      follow.y(utils.clamp(y, -30, 190));
      follow.power(1);
      turn.x(utils.clamp((x - 68) / 22, -3.4, 3.4));
      turn.y(utils.clamp((y - 45) / 30, -2, 2));
      wake();
    }
    function onUp(event) {
      if (!press || event.pointerId !== press.id) return;
      const tapped = event.type === 'pointerup' && press.moved < 3 && performance.now() - press.time < 400;
      const { x, y } = press;
      press = null;
      release();
      hero.style.cursor = '';
      if (tapped) {
        ripple(x, y);
        become(taps[tap++ % taps.length]);
      }
      wake();
    }
    function onLeave() {
      follow.power(0);
      turn.x(0);
      turn.y(0);
      wake();
    }
    const onSelect = event => { if (press) event.preventDefault(); };
    listeners.push([hero, 'pointerdown', onDown], [hero, 'pointermove', onMove], [hero, 'pointerleave', onLeave],
      [hero, 'selectstart', onSelect], [window, 'pointerup', onUp], [window, 'pointercancel', onUp]);
    listeners.forEach(([target, type, listener]) => target.addEventListener(type, listener));

    animate(state, { leave: [0, 1], ease: 'linear', onUpdate: draw,
      autoplay: onScroll({ target: hero, enter: 'start start', leave: 'start end', sync: true }) });
    // The white navigation pill opens out into the first white sheet.
    animate('#ai', { clipPath: ['inset(0% 6% 0% 6% round 60px)', 'inset(0% 0% 0% 0% round 0px)'], ease: 'linear',
      autoplay: onScroll({ target: '#ai', enter: 'end start', leave: '35% start', sync: true }) });

    return () => {
      listeners.forEach(([target, type, listener]) => target.removeEventListener(type, listener));
      clearTimeout(hint);
      morph?.cancel();
      cancelAnimationFrame(frame);
      release();
      hero.style.cursor = '';
      Object.assign(state, { on: 1, leave: 0, morph: 0 });
      lens.power = lean.x = lean.y = 0;
      all('.figures strong').forEach(figure => { figure.textContent = figure.dataset.count + (figure.dataset.suffix || ''); });
      draw();
    };
  }
  function mount() {
    pin();
    scope?.revert();
    scope = null;
    if (!moves()) {
      layout?.revert();
      layout = null;
      arrange(group);
      settle();
      runShapes();
      schedule();
      return;
    }
    scope = lib.createScope();
    try {
      scope.add(firstScreen);
    } catch (error) {
      scope.revert();
      scope = null;
      console.warn('Portfolio motion disabled', error);
    }
    runShapes();
    schedule();
  }
  motion.addEventListener('change', mount);
  document.fonts ? document.fonts.load('900 60px Doto').then(mount, mount) : mount();
})();
