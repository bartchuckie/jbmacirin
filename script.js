(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const mobile = matchMedia('(max-width: 920px)');
  const menu = $('.menu');
  const nav = $('#navigation');
  const links = all('#navigation a');
  const sections = links.map(link => $(link.hash));
  let menuAnimation;

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menuAnimation?.revert();
    if (open && motion.matches && window.anime) {
      menuAnimation = anime.animate(links, {
        opacity: [0, 1], y: [-8, 0], duration: 240, delay: anime.stagger(30), ease: 'outQuad'
      });
    }
  }

  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  mobile.addEventListener('change', () => setMenu(false));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && menu.getAttribute('aria-expanded') === 'true') setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && event.target !== menu && menu.getAttribute('aria-expanded') === 'true') setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  document.documentElement.classList.add('enhanced');

  // The last section may be shorter than a viewport. Cache offsets between layout changes.
  let active = 0;
  let offsets = [];
  const mast = $('.mast');
  let pageHeight = 1;
  function highlight() {
    mast.style.setProperty('--read', Math.min(1, scrollY / pageHeight));
    const edge = window.scrollY + Math.max(100, innerHeight * .28);
    const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const index = atEnd ? links.length - 1 : Math.max(0, offsets.findLastIndex(top => top <= edge));
    if (active === index) return;
    links[active].removeAttribute('aria-current');
    links[index].setAttribute('aria-current', 'location');
    active = index;
  }
  function measure() {
    pageHeight = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    offsets = sections.map(section => section.getBoundingClientRect().top + window.scrollY);
    highlight();
  }
  measure();
  new ResizeObserver(measure).observe(document.body);
  window.addEventListener('scroll', highlight, { passive: true });

  function openAnchor() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('details')) target.open = true;
  }
  window.addEventListener('hashchange', openAnchor);
  openAnchor();

  const viewer = $('#project-viewer');
  if (viewer.showModal) {
    all('.preview').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      const image = viewer.querySelector('img');
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      viewer.showModal();
    }));
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
  }

  const track = $('.skill-scroll');
  const stage = $('.skill-stage');
  const mosaic = $('.mosaic');
  const tiles = [...mosaic.children];
  const skills = all('.bento details');
  let layout;
  let selected = -1;

  function selectSkill(index, instant = false) {
    if (index === selected) return;
    selected = index;
    skills.forEach((item, i) => item.classList.toggle('active', i === index));
    const arrange = ({ root }) => {
      root.dataset.grid = index + 1;
      tiles.forEach((tile, i) => {
        tile.classList.toggle('focus', i === index * 2);
        tile.classList.toggle('partner', i === index * 2 + 1);
      });
    };
    if (instant || !layout) arrange({ root: mosaic });
    else layout.update(arrange, {
      duration: 710, delay: stagger(38, { from: index * 2 }), ease: 'inOutQuart'
    });
  }

  // Selecting an item by hand takes precedence until a different scroll step arrives.
  skills.forEach((item, i) => {
    item.querySelector('summary').addEventListener('click', () => selectSkill(i));
  });
  selectSkill(0, true);
  if (!window.anime) return;
  const { animate, createLayout, createTimeline, createScope, onScroll, stagger } = window.anime;
  let scope;
  let firstVisit = true;
  function mountMotion() {
    scope?.revert();
    scope = null;
    if (!motion.matches) return;
    scope = createScope();
    try {
      scope.add(setupMotion);
    } catch (error) {
      scope.revert();
      scope = null;
      console.warn('Portfolio motion disabled', error);
    }
  }

  function setupSkills() {
    layout = createLayout(mosaic, { children: tiles, swapAt: { opacity: .85 } });
    let lastStep = -1;
    let request;
    let pinned = false;
    function step() {
      request = 0;
      const bounds = track.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight) return;
      const headerHeight = mast.offsetHeight;
      // On narrow displays the list travels beneath a sticky mosaic.
      // Use each row's actual position, including expanded descriptions.
      let index = 0;
      if (pinned) {
        const progress = (headerHeight - bounds.top) / (track.offsetHeight - stage.offsetHeight);
        index = Math.min(skills.length - 1, Math.max(0, Math.floor(progress * skills.length)));
      } else {
        const cursor = innerWidth <= 740 ? headerHeight + mosaic.offsetHeight + 86 : innerHeight * .5;
        index = Math.max(0, skills.findLastIndex(item => item.getBoundingClientRect().top <= cursor));
      }
      if (index !== lastStep) selectSkill(index, lastStep === -1);
      lastStep = index;
    }
    function schedule() {
      if (!request) request = requestAnimationFrame(step);
    }
    function resize() {
      pinned = !mobile.matches && innerHeight >= 700;
      track.classList.toggle('pinned', pinned);
      stage.style.setProperty('--stage-height', stage.offsetHeight + 'px');
      schedule();
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      observer.disconnect();
      cancelAnimationFrame(request);
      track.classList.remove('pinned');
      stage.style.removeProperty('--stage-height');
      // Anime can commit its last measured tile sizes during scope.revert().
      // Return the sizing to the CSS grid before measuring at a new breakpoint.
      for (const node of [mosaic, ...mosaic.querySelectorAll('[style]')]) node.removeAttribute('style');
      layout = null;
    };
  }

  function setupMotion(scene) {
    const resetSkills = setupSkills();
    const hero = $('.hero');
    function moveLayers(event) {
      if (event.pointerType !== 'mouse') return;
      const offset = event.type === 'pointerleave' ? 0 : event.clientX / innerWidth - .5;
      hero.style.setProperty('--drift', offset * 36 + 'px');
    }
    hero.addEventListener('pointermove', moveLayers);
    hero.addEventListener('pointerleave', moveLayers);
    if (firstVisit && scrollY < 50 && (!location.hash || /^(#top|#home)$/.test(location.hash))) {
      createTimeline({ defaults: { duration: 680, ease: 'outCubic' } })
        .add('.hero-copy .kicker', { opacity: [0, 1], x: [-16, 0] }, 0)
        .add('h1 span span', { y: ['105%', '0%'], delay: stagger(90) }, 50)
        .add('.art', { opacity: [0, 1], scale: [.93, 1], duration: 900 }, 90)
        .add('.hero-copy .roles, .hero-copy .summary, .actions', {
          opacity: [0, 1], y: [18, 0], delay: stagger(70)
        }, 260)
        .add('.distant', { x: ['5%', '0%'], opacity: [0, 1], duration: 1100 }, 0);
    }
    firstVisit = false;

    // Continuous effects use the enclosing, untransformed element as the scroll target.
    function scrub(target, subject, values, enter = 'end start', leave = 'start end') {
      animate(subject, { ...values, ease: 'linear', autoplay: onScroll({ target, enter, leave, sync: true }) });
    }
    scrub('.jobs', '.rail', { scaleY: [0, 1] }, '72% start', '50% end');
    scrub('.journey', '.journey path', { strokeDashoffset: [292, 0] }, '95% start', '62% end');
    scrub('.crop', '.crop img', { scale: [1.28, 1] });
    scrub('.crop', '.crop', { clipPath: ['inset(0% 12% 12% 0%)', 'inset(0% 0% 0% 0%)'] }, 'end start', '56% start');
    all('.preview').forEach(preview => {
      scrub(preview, preview, {
        clipPath: ['inset(13% 12% 13% 12% round 80px)', 'inset(0% 0% 0% 0% round 18px)']
      }, 'end start', '38% start');
      scrub(preview, preview.querySelector('.icon'), { rotate: [-90, 0] }, 'end start', '50% start');
      scrub(preview, preview.firstElementChild, { y: ['6%', '-6%'] });
    });
    // Depth comes from the different travel distances, all tied to native scroll.
    scrub('.hero', '.portrait', { translateY: [0, mobile.matches ? 68 : 144], scale: [1, 1.16] }, 'start start');
    scrub('.hero', '.near', { x: ['0%', '-6%'], y: ['0%', '-29%'] }, 'start start');
    scrub('.hero', '.atmosphere', { opacity: [1, .18] }, 'start start');
    if (!mobile.matches) {
      scrub('.hero', '.hero-copy', { y: [0, -96] }, 'start start');
      scrub('.hero', 'h1 > span:last-child', { x: [0, 90] }, 'start start');
      scrub('.about', '.about h2 em', { x: [95, 0] }, 'end start', '35% start');
    }
    scrub('footer', '.outro', { x: ['6%', '-4%'], y: ['22%', '0%'] }, 'end start', 'end end');


    // Start one-shot reveals only when content arrives. No hidden pre-animation state.
    const entrance = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
      if (!visible.length) return;
      visible.forEach(element => entrance.unobserve(element));
      scene.execute(() => {
        animate(visible, { opacity: [0, 1], y: [22, 0], ease: 'outCubic', duration: 580, delay: stagger(55) });
        visible.filter(element => element.matches('.tags')).forEach(tags => {
          animate([...tags.children], { scale: [.88, 1], opacity: [0, 1], duration: 360, delay: stagger(60) });
        });
      });
    }, { rootMargin: '0px 0px -3% 0px' });
    all('[data-reveal], .bento details, .jobs details, .tags, footer .link, footer .social').forEach(element => entrance.observe(element));
    return () => {
      entrance.disconnect();
      resetSkills();
      hero.removeEventListener('pointermove', moveLayers);
      hero.removeEventListener('pointerleave', moveLayers);
      hero.style.removeProperty('--drift');
    };
  }

  motion.addEventListener('change', mountMotion);
  mobile.addEventListener('change', mountMotion);
  window.addEventListener('pagehide', () => {
    setMenu(false);
    scope?.revert();
    scope = null;
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) mountMotion();
  });
  mountMotion();
})();
