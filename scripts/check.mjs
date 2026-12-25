import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { once } from 'node:events';
import { chromium } from 'playwright-core';
import { server } from './site.mjs';
const browser = await chromium.launch({ channel: 'chrome' });
const host = server('dist/').listen(0, '127.0.0.1');
await once(host, 'listening');
const home = 'http://127.0.0.1:' + host.address().port + '/';
const errors = [];

async function visit(options = {}) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (['warning', 'error'].includes(message.type())) errors.push(message.text());
  });
  await page.goto(home);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function audit(page) {
  const paths = await page.locator('a[href], [src], link[href]').evaluateAll(nodes =>
    nodes.map(node => node.href || node.src).filter(url => url.startsWith(location.origin)));
  for (const path of paths) {
    const url = new URL(path);
    const file = 'dist/' + (decodeURIComponent(url.pathname.slice(1)) || 'index.html');
    assert(existsSync(file), path);
    if (url.hash) assert(readFileSync(file, 'utf8').includes('id="' + url.hash.slice(1) + '"'), path);
  }
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const issues = await page.evaluate(async () => (await axe.run()).violations.map(issue =>
    [issue.id, issue.nodes.map(node => node.target)]));
  assert.deepEqual(issues, []);
}

async function layout(page) {
  for (const width of [320, 360, 390, 740, 741, 768, 920, 921, 1024, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
}

async function checkGrid() {
  const page = await visit({ viewport: { width: 1280, height: 800 } });
  const grid = page.locator('.mosaic');
  const fits = () => grid.evaluate(el => {
    const outer = el.getBoundingClientRect();
    return [...el.children].every(tile => {
      const rect = tile.getBoundingClientRect();
      return rect.left >= outer.left - 1 && rect.right <= outer.right + 1
        && rect.top >= outer.top - 1 && rect.bottom <= outer.bottom + 1;
    });
  });
  // Scrolling steps through all four areas while the stage stays in place.
  const track = page.locator('.tool-track.pinned');
  for (const index of [1, 2, 3, 4, 2]) {
    await track.evaluate((el, index) => {
      const stage = el.firstElementChild;
      const start = scrollY + el.getBoundingClientRect().top - parseFloat(stage.style.top);
      scrollTo({ top: start + (el.offsetHeight - stage.offsetHeight) * (index - .5) / 4, behavior: 'instant' });
    }, index);
    await page.waitForSelector(`.mosaic[data-grid="${index}"]`);
  }
  // Left alone, it moves on without a button.
  await page.waitForSelector('.mosaic[data-grid="3"]');
  await page.waitForSelector('.mosaic[data-grid="4"]');
  const buttons = page.locator('.groups li button');
  for (const index of [3, 1, 4, 2]) {
    await buttons.nth(index - 1).click();
    await page.waitForSelector(`.mosaic[data-grid="${index}"]`);
  }
  await page.waitForTimeout(1600);
  assert(await fits(), 'tiles after quick changes');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  assert(await fits(), 'tiles after resizing to phone');
  await buttons.nth(0).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(300);
  assert(await fits(), 'tiles after switching to reduced motion');
  await page.close();
}

async function checkRun() {
  for (const width of [1280, 800, 390]) {
    const page = await visit({ viewport: { width, height: 800 } });
    await page.locator('.messages button').nth(2).click();
    await page.waitForSelector('[data-node=person].now');
    await page.waitForSelector('.wires:not(:has(.packet))');
    assert.equal(await page.locator('.node.now').count(), 5);
    assert.match(await page.locator('.run .sr').textContent(), /calls back/);
    // Interrupting a run must leave one clean result.
    await page.locator('#replay').click();
    await page.locator('.messages button').first().click();
    await page.waitForSelector('[data-node=draft].now');
    await page.waitForSelector('.wires:not(:has(.packet))');
    assert.equal(await page.locator('.wires .trail').count(), 4);
    assert(await page.locator('[data-node=person].off').count());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('.messages button').nth(1).click();
    assert.equal(await page.locator('.node.now').count(), 5);
    await page.close();
  }
}

async function checkHeadline() {
  const page = await visit({ viewport: { width: 1280, height: 800 } });
  await page.waitForTimeout(3000);
  assert(await page.locator('.portrait canvas').evaluate(canvas =>
    canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(Boolean)), 'portrait');
  assert(await page.locator('.figures strong').evaluateAll(figures => figures.every(figure =>
    figure.textContent === figure.dataset.count + (figure.dataset.suffix || ''))), 'figures finish counting');
  // Drag, release and tap leave the portrait at rest, with no loop running.
  const box = await page.locator('.portrait').boundingBox();
  const face = [box.x + box.width * .57, box.y + box.height * .3];
  const picture = () => page.locator('.portrait canvas').evaluate(canvas => canvas.toDataURL());
  const rest = await picture();
  await page.mouse.move(...face);
  await page.mouse.down();
  await page.mouse.move(face[0] + 90, face[1] + 30, { steps: 6 });
  await page.waitForTimeout(200);
  assert.notEqual(await picture(), rest, 'dots follow a drag');
  await page.mouse.up();
  await page.mouse.move(...face);
  await page.mouse.down();
  await page.mouse.up();
  // The head keeps facing the pointer, so let the pointer leave before comparing.
  await page.locator('.hero').dispatchEvent('pointerleave');
  await page.waitForFunction(rest => document.querySelector('.portrait canvas').toDataURL() === rest, rest,
    { timeout: 15000, polling: 500 });
  await page.locator('.method ol').scrollIntoViewIfNeeded();
  // The shapes loop unaided: each one reaches the end of its lane, and starts over.
  const at = (name, end) => page.waitForFunction(([name, end]) => {
    const go = Number(getComputedStyle(document.querySelector('.shape.' + name)).getPropertyValue('--go'));
    return end ? go > .99 : go < .01;
  }, [name, end], { timeout: 9000 });
  for (const [name, end] of [['square', false], ['square', true], ['circle', false], ['circle', true]]) await at(name, end);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await at('circle', true);
  await at('triangle', true);
  await at('square', true);
  await page.close();
}

async function checkPage() {
  const page = await visit();
  await page.locator('.actions .primary').click();
  await page.waitForSelector('#navigation [aria-current][href="#ai"]');
  await page.locator('#navigation [href="#home"]').click();
  await page.waitForFunction(() => scrollY < 2);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.locator('.menu').click();
  await page.locator('#navigation [href="#about"]').click();
  await page.waitForURL('**/#about');
  await page.waitForFunction(() => Math.abs(document.getElementById('about').getBoundingClientRect().top - 80) < 8);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.querySelector('#ai').style.clipPath);
  await layout(page);
  await audit(page);
  assert.equal(await page.locator('.email').getAttribute('href'), 'mailto:jhunbartm@gmail.com');
  assert.equal(await page.locator('[download]').getAttribute('href'), 'Resume.pdf');
  await page.locator('.actions [href="#contact"]').click();
  await page.waitForSelector('#navigation [aria-current][href="#contact"]');
  const download = page.waitForEvent('download');
  await page.locator('[download]').click();
  assert.equal(await (await download).failure(), null);
  await page.locator('.up').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.menu').click();
  await page.keyboard.press('Escape');
  assert(await page.locator('#navigation').isHidden());
  await page.locator('.menu').click();
  await page.locator('#navigation [href="#skills"]').click();
  assert(await page.locator('#navigation').isHidden());
  for (const selector of ['#tools', '.jobs details:nth-of-type(2)', '#reporting', '#leads']) {
    await page.locator(selector + ' summary').first().click();
    assert(await page.locator(selector).first().evaluate(el => el.open), selector);
  }
  await audit(page);
  for (const preview of await page.locator('.preview').all()) {
    await preview.click();
    await page.waitForSelector('#project-viewer img:visible');
    await page.keyboard.press('Escape');
  }
  await page.locator('.cert-window').scrollIntoViewIfNeeded();
  await page.locator('.cert-tile').first().click();
  await page.waitForSelector('.cert-stage img:visible');
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('.cert-stage img:visible');
  await page.locator('[data-zoom="1"]').click();
  await page.waitForSelector('.cert-stage.zoomed');
  await page.keyboard.press('Escape');
  await page.locator('.samples a').first().click();
  await page.waitForURL('**/index.html#client-inquiry');
  await page.locator('figure a').first().click();
  await page.waitForSelector('dialog[open]');
  await page.keyboard.press('Escape');
  await audit(page);
  await layout(page);
  const fallback = await visit({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  for (const selector of ['#navigation', 'h1', '.portrait img', '.primary', '.preview', '.email']) {
    assert(await fallback.locator(selector).first().isVisible(), selector);
  }
}

try {
  await Promise.all([checkGrid(), checkRun(), checkHeadline(), checkPage()]);
  assert.deepEqual(errors, []);
  console.log('Passed layout, links, navigation, sample run, toolkit, reduced motion, accessibility, previews and fallback checks.');
} finally {
  host.close();
  await browser.close();
}
