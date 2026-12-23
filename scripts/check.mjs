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
  const track = page.locator('.skill-scroll.pinned');
  const grid = page.locator('.mosaic');
  const goToStep = async index => {
    await track.evaluate((el, index) => {
      const start = scrollY + el.getBoundingClientRect().top - document.querySelector('.mast').offsetHeight;
      const distance = el.offsetHeight - el.firstElementChild.offsetHeight;
      scrollTo({ top: start + distance * (index - .5) / 6, behavior: 'instant' });
    }, index);
    await page.waitForSelector('.mosaic[data-grid="' + index + '"]');
  };
  const fits = () => grid.evaluate(el => {
    const outer = el.getBoundingClientRect();
    return [...el.children].every(tile => {
      const rect = tile.getBoundingClientRect();
      return rect.left >= outer.left - 1 && rect.right <= outer.right + 1
        && rect.top >= outer.top - 1 && rect.bottom <= outer.bottom + 1;
    });
  });
  await goToStep(1);
  // The initial grid is in the HTML. Give the scroll observer its first frame.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await goToStep(2);
  await page.waitForSelector('.mosaic.is-animated');
  for (const index of [3, 4, 5, 6, 2, 1]) await goToStep(index);
  await page.waitForSelector('.mosaic:not(.is-animated)');
  assert(await fits(), 'tiles after fast scrolling');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForSelector('.skill-scroll:not(.pinned)');
  await page.locator('#skills').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
  await page.waitForSelector('.mosaic[data-grid="1"]:not(.is-animated)');
  assert(await fits(), 'tiles after resizing to phone');
  await page.locator('.bento details').nth(2).evaluate(el => el.querySelector('summary').click());
  await page.waitForSelector('.mosaic[data-grid="3"].is-animated');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForSelector('.mosaic:not(.is-animated)');
  assert(await fits(), 'tiles after switching to reduced motion');
  await page.close();
}

try {
  await checkGrid();
  const page = await visit();
  await page.waitForFunction(() => document.querySelector('.rail').style.transform.includes('scaleY(0)'));
  await page.locator('.primary').click();
  await page.waitForSelector('#navigation [aria-current][href="#projects"]');
  await page.waitForFunction(() => document.querySelector('.rail').style.transform === 'scaleY(1)');
  await page.locator('#navigation [href="#home"]').click();
  await page.waitForFunction(() => scrollY < 2 && document.querySelector('.rail').style.transform === 'scaleY(0)');
  await page.setViewportSize({ width: 360, height: 800 });
  await page.locator('.menu').click();
  await page.locator('#navigation [href="#about"]').click();
  await page.waitForURL('**/#about');
  await page.waitForFunction(() => Math.abs(document.getElementById('about').getBoundingClientRect().top - 66) < 3);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForFunction(() => document.querySelector('.portrait').style.transform.includes('translateY'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.querySelector('.portrait').style.transform);
  await layout(page);
  await audit(page);
  assert.equal(await page.locator('.email').getAttribute('href'), 'mailto:jhunbartm@gmail.com');
  assert.equal(await page.locator('[download]').getAttribute('href'), 'res.pdf');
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
  for (const selector of ['.bento details', '#tools', '.jobs details:nth-of-type(2)', '#reporting', '#leads']) {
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
  for (const selector of ['#navigation', 'h1', '.primary', '.preview', '.email']) {
    assert(await fallback.locator(selector).first().isVisible(), selector);
  }
  assert.deepEqual(errors, []);
  console.log('Passed layout, links, navigation, scroll, reduced motion, accessibility, previews and fallback checks.');
} finally {
  host.close();
  await browser.close();
}
