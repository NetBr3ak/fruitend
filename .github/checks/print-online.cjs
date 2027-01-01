const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { serve } = require('./shared.cjs');

const fruits = ['kiwi', 'pineapple', 'blueberry'];

serve(async base => {
  const browser = await chromium.launch();
  try {
    for (const language of ['', 'pl/']) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
      const page = await context.newPage();
      await page.goto(`${base}/${language}`, { waitUntil: 'networkidle' });
      await context.setOffline(true);
      for (const id of fruits) {
        const lost = page.waitForEvent('requestfailed', request => request.url().includes(`/images/${id}-`));
        await page.evaluate(id => document.getElementById(id).scrollIntoView({ behavior: 'instant' }), id);
        await lost;
      }
      assert.equal(await page.evaluate(() => [...document.images].filter(image => !image.naturalWidth).length), 0, 'a picture is empty without a network');
      assert.ok(await page.evaluate(() => [...document.querySelectorAll('.season img')].some(image => image.src.includes('/small/'))), 'no small picture stands in');
      await context.setOffline(false);
      // Only the fruits change to the large pictures; the calendar keeps the small ones.
      await page.waitForFunction(() => [...document.querySelectorAll('.season img')].every(image => image.naturalWidth && !image.src.includes('/small/')));

      const pages = (await page.pdf({ format: 'A4' })).toString('latin1').match(/\/Type \/Page\b/g).length;
      console.log(`/${language} prints on ${pages} pages`);
      assert.ok(pages <= 5, `/${language} prints on ${pages} pages, more than five`);
      await page.emulateMedia({ media: 'print' });
      for (const selector of ['header', 'nav', '.skip']) assert.ok(await page.locator(selector).isHidden(), `${selector} prints`);
      for (const selector of ['.season', '#harvest', '.photos', 'footer h2']) for (const part of await page.locator(selector).all()) assert.ok(await part.isVisible(), `${selector} does not print`);
      await context.close();
    }
    console.log('Small pictures stand in, lost pictures return and the print fits five pages.');
  } finally {
    await browser.close();
  }
});
