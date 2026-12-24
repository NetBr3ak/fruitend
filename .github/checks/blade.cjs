const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const url = file => pathToFileURL(path.join(__dirname, '../..', file)).href;
const linear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = text => {
  const [r, g, b] = text.match(/[\d.]+/g).map(part => linear(part / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
// Scrolls to a fruit plus a number of window heights and waits for the scroll-driven styles.
const to = (page, id, heights = 0) => page.evaluate(([id, heights]) => {
  scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY + heights * innerHeight, behavior: 'instant' });
  return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
}, [id, heights]);
const wax = page => page.locator('#blueberry img').nth(1).evaluate(image => getComputedStyle(image).maskPosition.split(',').map(part => parseFloat(part)));
const languages = [['index.html', ['Strawberries', 'Kiwi', 'Pineapple', 'Blueberries']], ['pl/index.html', ['Truskawki', 'Kiwi', 'Ananas', 'Borówki']]];

(async () => {
  const browser = await chromium.launch();
  try {
    for (const [file, words] of languages) {
      for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
        const page = await browser.newPage({ viewport });
        await page.goto(url(file));
        await page.evaluate(() => document.fonts.ready);
        const where = `${file} ${viewport.width}`;

        // The word is cut in two for the eye. It is heard once and selected as one word.
        assert.match(await page.locator('main').ariaSnapshot(), new RegExp(words.map(word => `heading "${word}" \\[level=2\\](?:.|\\n)*`).join('')), `${where}: every word is heard once`);
        for (const [i, id] of ['strawberry', 'kiwi', 'pineapple', 'blueberry'].entries()) {
          await to(page, id, 0.8);
          const word = await page.locator(`#${id} h2`).evaluate(heading => {
            getSelection().selectAllChildren(heading);
            const mark = document.createElement('i');
            mark.style.cssText = 'display: inline-block';
            (heading.firstElementChild ?? heading).append(mark);
            const text = document.createElement('canvas').getContext('2d'), style = getComputedStyle(heading);
            text.font = `800 ${style.fontSize} Archivo`;
            text.fontStretch = 'extra-condensed';
            const size = text.measureText(heading.textContent), low = mark.getBoundingClientRect().bottom + size.actualBoundingBoxDescent;
            mark.remove();
            return { selected: getSelection().toString().trim(), copy: getComputedStyle(heading, '::before').translate, low, right: heading.getBoundingClientRect().right };
          });
          assert.equal(word.selected, words[i], `${where}: the word is selected whole`);
          assert.equal(word.copy !== 'none', id !== 'blueberry', `${where}: the knife cuts every word but the blueberry`);
          assert.ok(word.low <= viewport.height, `${where}: ${words[i]} ends at ${word.low}`);
          assert.ok(word.right <= viewport.width, `${where}: ${words[i]} is wider than the window`);
        }

        // Between two fruits the next one already stands in its half disc.
        for (const id of ['kiwi', 'pineapple', 'blueberry']) {
          for (const heights of [-1.4, -1.2, -1.02]) {
            await to(page, id, heights);
            const [fruit, disc] = await page.locator(`#${id}`).evaluate(season => {
              const box = season.querySelector('.fruit').getBoundingClientRect(), radius = parseFloat(getComputedStyle(season.firstElementChild).clipPath.match(/circle\(([\d.]+)px/)[1]);
              return [box.top + box.height / 2, innerHeight - radius];
            });
            assert.ok(fruit > disc && fruit < viewport.height, `${where}: ${id} is at ${fruit}, its disc begins at ${disc}`);
          }
        }

        // The scroll rubs the wax off.
        await to(page, 'blueberry', -0.98);
        assert.ok((await wax(page)).every(x => x < -80 || x > 180), `${where}: the berry comes with all its wax`);
        await to(page, 'blueberry', 0.9);
        assert.ok((await wax(page)).every(x => x === 50), `${where}: the berry ends bare`);

        // On the last screen the controls keep a clean bar and the button is free.
        await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
        const bar = await page.evaluate(() => {
          const bottom = document.querySelector('header').getBoundingClientRect().bottom;
          return Array.from({ length: 20 }, (_, i) => document.elementFromPoint(innerWidth * (i + 0.5) / 20, bottom - 4)?.closest('header, .sheet > *')?.tagName ?? 'BAR').filter(name => !['HEADER', 'BAR'].includes(name));
        });
        assert.deepEqual(bar, [], `${where}: nothing shows between the controls`);
        await page.close();
      }
    }

    // The seeds lie under the text, so the text has to hold on them too.
    for (const colorScheme of ['light', 'dark']) {
      const page = await browser.newPage({ colorScheme });
      await page.goto(url('index.html'));
      const [ink, seed] = await page.locator('#strawberry').evaluate(season => [getComputedStyle(season).color, getComputedStyle(season).borderBottomColor]);
      assert.ok(contrast(ink, seed) >= 4.5, `${colorScheme}: ${ink} on a seed ${seed} is ${contrast(ink, seed).toFixed(2)}`);
      await page.close();
    }

    // The system setting stops the motion, the switch wins over it.
    for (const javaScriptEnabled of [true, false]) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', javaScriptEnabled });
      await page.goto(url('index.html'));
      const animations = () => page.locator('#blueberry img').nth(1).evaluate(image => getComputedStyle(image).animationName);
      assert.equal(await animations(), 'none', 'reduced motion is still');
      assert.ok((await wax(page)).every(x => x === 50), 'the still berry is bare');
      if (javaScriptEnabled) {
        await page.locator('label:has(#motion)').click();
        assert.equal(await animations(), 'rub', 'the switch wins over the system');
      } else {
        assert.equal(await page.locator('label:has(#motion)').isVisible(), false, 'a switch that cannot work is not shown');
      }
      await page.close();
    }

    // The pointer rubs the skin only while the page moves, so no mark stays behind.
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion });
      await page.goto(url('index.html'));
      await to(page, 'blueberry', 0.2);
      await page.mouse.move(600, 300);
      await page.mouse.move(760, 340);
      await page.waitForTimeout(400);
      const marks = await page.locator('#blueberry .fruit').evaluate(fruit => fruit.style.getPropertyValue('--rub'));
      if (await page.locator('canvas').count()) assert.equal(marks !== '', reducedMotion === 'no-preference', `${reducedMotion}: marks ${marks}`);
      await page.close();
    }

    // A second press during the change of theme counts, and the other language opens at the same fruit.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(url('index.html'));
    const { x, y, width, height } = await page.locator('#theme').boundingBox();
    const press = () => page.mouse.click(x + width / 2, y + height / 2);
    await press();
    await page.waitForFunction(() => document.getAnimations().some(animation => animation.animationName === 'rise') && document.querySelector('#theme').checked);
    await press();
    await page.waitForFunction(() => !document.querySelector('#theme').checked);
    await to(page, 'pineapple', -0.5);
    await page.waitForFunction(() => document.querySelector('.tool[hreflang]').hash === '#pineapple');
    console.log('Word, half disc, wax, last bar, seeds, stillness and both presses hold.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
