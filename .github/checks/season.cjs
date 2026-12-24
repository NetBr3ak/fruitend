const assert = require('node:assert/strict');
const http = require('node:http');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '../..');
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', avif: 'image/avif', woff2: 'font/woff2' };
const linear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = text => {
  const [r, g, b] = text.match(/[\d.]+/g).map(part => linear(part / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const slices = page => page.locator('#kiwi .fruit img').evaluateAll(images => images.map(image => Math.round(image.getBoundingClientRect().left)));
const spread = async page => { const lefts = await slices(page); return lefts.at(-1) - lefts[0]; };

(async () => {
  const server = http.createServer(async (request, response) => {
    const file = request.url.endsWith('/') ? request.url + 'index.html' : request.url;
    try {
      response.writeHead(200, { 'Content-Type': types[file.split('.').pop()] }).end(await readFile(path.join(root, file)));
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch();
    for (const colorScheme of ['light', 'dark']) {
      for (const lang of ['', 'pl/']) {
        for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
          const page = await browser.newPage({ viewport, colorScheme });
          const problems = [];
          page.on('pageerror', error => problems.push(error.message));
          page.on('response', response => { if (response.status() >= 400) problems.push(response.url()); });
          await page.goto(`${base}/${lang}`);
          const where = `${colorScheme} /${lang} ${viewport.width}`;

          // The skin is drawn between two colours, so the text has to hold on both.
          for (const [ink, field, under] of await page.locator('.season').evaluateAll(all => all.map(season => {
            const style = getComputedStyle(season);
            return [getComputedStyle(season.querySelector('p')).color, style.backgroundColor, style.borderTopColor];
          }))) for (const ground of [field, under]) assert.ok(contrast(ink, ground) >= 4.5, `${where}: ${ink} on ${ground} is ${contrast(ink, ground).toFixed(2)}`);

          // At every step of the cut no slice covers the fact, and the page stays inside the window.
          for (const id of ['strawberry', 'kiwi', 'pineapple', 'blueberry']) {
            for (const part of [0, 0.3, 0.6]) {
              await page.evaluate(([id, part]) => {
                const season = document.getElementById(id);
                scrollTo({ top: season.offsetTop + (season.offsetHeight - innerHeight) * part, behavior: 'instant' });
                return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
              }, [id, part]);
              const covered = await page.evaluate(id => {
                const range = document.createRange();
                range.selectNodeContents(document.querySelector(`#${id} p`));
                return [...range.getClientRects()].some(line => [0.02, 0.5, 0.98].some(at =>
                  document.elementFromPoint(line.left + line.width * at, line.top + line.height / 2)?.closest('.fruit')));
              }, id);
              assert.equal(covered, false, `${where}: a slice covers the fact of ${id} at ${part}`);
            }
          }
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${where}: sideways scroll`);

          await page.locator('footer').scrollIntoViewIfNeeded();
          await page.waitForFunction(() => /\d/.test(document.querySelector('.files b').textContent));
          assert.equal(await page.locator('.note').isVisible(), true, `${where}: the files are measured`);
          assert.deepEqual(problems, [], where);
          await page.close();
        }
      }
    }

    // Scrolling cuts the fruit; without motion it is already cut.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(base);
    const to = part => page.evaluate(part => {
      const season = document.querySelector('#kiwi');
      scrollTo({ top: season.offsetTop + (season.offsetHeight - innerHeight) * part, behavior: 'instant' });
      return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    }, part);
    await to(0);
    const whole = await spread(page);
    await to(0.6);
    const open = await spread(page);
    assert.ok(open > whole + 400, `the kiwi opens: ${whole} to ${open}`);
    await page.locator('#motion').focus();
    await page.keyboard.press('Space');
    await to(0);
    assert.ok(Math.abs(await spread(page) - open) < 4, 'the still kiwi is open');
    const before = await page.locator('#kiwi').evaluate(season => getComputedStyle(season).backgroundColor);
    await page.locator('#theme').focus();
    await page.keyboard.press('Space');
    assert.notEqual(await page.locator('#kiwi').evaluate(season => getComputedStyle(season).backgroundColor), before, 'the theme changes');
    await page.reload();
    assert.deepEqual([await page.locator('#motion').isChecked(), await page.locator('#theme').isChecked()], [true, true], 'both choices are kept');
    console.log('Fruit, facts, colours, files and both switches hold.');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
