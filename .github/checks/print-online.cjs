const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { readFile } = require('node:fs/promises');
const { chromium } = require('playwright');

const root = path.join(__dirname, '../..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer(async ({ url }, response) => {
  const file = path.join(root, url.endsWith('/') ? url + 'index.html' : url);
  response.setHeader('content-type', types[path.extname(file)]);
  response.end(await readFile(file));
});
const scrollThrough = async page => {
  for (const id of ['kiwi', 'pineapple', 'blueberry']) {
    await page.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
    await page.waitForFunction(id => [...document.querySelectorAll(`#${id} img`)].every(image => image.complete), id);
  }
};
const missing = page => page.evaluate(() => [...document.images].filter(image => !image.naturalWidth).length);

(async () => {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch();
  for (const language of ['', 'pl/']) {
    const url = `http://127.0.0.1:${server.address().port}/${language}`;
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });
    await context.setOffline(true);
    await scrollThrough(page);
    assert.ok(await missing(page) > 0, 'no picture failed without a network');
    await context.setOffline(false);
    await page.waitForFunction(() => [...document.images].every(image => image.naturalWidth));

    await page.reload({ waitUntil: 'networkidle' });
    await scrollThrough(page);
    await page.waitForFunction(() => !document.querySelector('.note').hidden);
    const pdf = (await page.pdf({ format: 'A4' })).toString('latin1');
    assert.equal(pdf.match(/\/Type \/Page\b/g).length, 5, 'four fruits and the credits print on five pages');
    await page.emulateMedia({ media: 'print' });
    for (const selector of ['header', 'nav', '.skip']) assert.ok(await page.locator(selector).isHidden(), `${selector} prints`);
    for (const selector of ['.season', '.photos', 'footer h2']) for (const part of await page.locator(selector).all()) assert.ok(await part.isVisible(), `${selector} does not print`);
    await context.close();

    // Safari reports size 0 for some loaded pictures.
    const zero = await browser.newPage();
    await zero.addInitScript(() => {
      const { get } = Object.getOwnPropertyDescriptor(PerformanceResourceTiming.prototype, 'decodedBodySize');
      Object.defineProperty(PerformanceResourceTiming.prototype, 'decodedBodySize', { get() { return this.name.endsWith('strawberry-0.avif') ? 0 : get.call(this); } });
    });
    await zero.goto(url, { waitUntil: 'networkidle' });
    await zero.waitForFunction(() => document.querySelector('.files b').textContent);
    assert.ok(await zero.locator('.note').isHidden(), 'a sum with an unknown size shows');
    await zero.close();
  }
  await browser.close();
  server.close();
  console.log('Lost pictures return, five pages print and an unknown sum stays hidden.');
})().catch(error => { console.error(error); process.exit(1); });
