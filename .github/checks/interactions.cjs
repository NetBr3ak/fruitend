const assert = require('node:assert/strict');
const path = require('node:path');
const { readFileSync } = require('node:fs');
const engines = require('playwright');
const { serve } = require('./shared.cjs');

const expression = readFileSync(path.join(__dirname, 'fruit-interactions.js'), 'utf8');
// What a stroke can change on the first fruit.
const state = page => page.locator('#strawberry .stage').evaluate(stage => {
  const heading = stage.querySelector('h2'), style = getComputedStyle(stage);
  return {
    name: stage.className, cut: parseFloat(style.getPropertyValue('--cut')).toFixed(2), slope: style.getPropertyValue('--slope'),
    line: getComputedStyle(heading, '::before').clipPath, upper: getComputedStyle(heading, '::before').translate, lower: getComputedStyle(heading.firstElementChild).translate,
    halves: [...stage.querySelectorAll('.half')].map(half => getComputedStyle(half).translate), selected: getSelection().toString(),
  };
});
const stroke = async (page, from, to, end = () => {}) => {
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 8 });
  assert.equal(await page.locator('#strawberry .trail').count(), 1, 'the stroke leaves a line');
  await end();
  await page.mouse.up();
  // The line goes when the stroke is decided, and then the halves come to rest.
  await page.waitForFunction(() => !document.querySelector('#strawberry .trail'));
  await page.locator('#strawberry .stage').evaluate(stage => Promise.all([stage.opening, stage.closing].map(animation => animation?.finished)));
};

serve(async base => {
  for (const engine of ['chromium', 'firefox', 'webkit']) {
    const browser = await engines[engine].launch();
    try {
      for (const lang of ['', 'pl/']) {
        const where = `${engine} /${lang}`;
        const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
        const open = async () => {
          await page.goto(`${base}/${lang}`);
          return { before: await state(page), ...await page.locator('#strawberry').evaluate(season => {
            const box = selector => season.querySelector(selector).getBoundingClientRect(), slices = [...season.querySelectorAll('img')].map(image => image.getBoundingClientRect());
            return {
              left: Math.min(...slices.map(slice => slice.left)) - 20, right: Math.max(...slices.map(slice => slice.right)) + 20,
              top: box('.board').top + 20, middle: box('.board').top + box('.board').height / 2, name: box('h2').top + box('h2').height / 2,
            };
          }) };
        };
        await page.goto(`${base}/${lang}`);
        console.log(`${where}: ${await page.evaluate(expression)}`);

        for (const start of ['beside', 'inside']) {
          const { left, right, middle, before } = await open();
          await stroke(page, [start === 'beside' ? left : 640, middle + 40], [right, middle - 40]);
          const cut = await state(page);
          assert.equal(cut.name, 'stage split', `${where}: a stroke from ${start} cuts the fruit`);
          assert.equal(new Set(cut.halves).size, 2, `${where}: two halves part: ${cut.halves}`);
          assert.notEqual(cut.line, before.line, `${where}: the stroke from ${start} cuts the name at its own angle`);
          assert.notEqual(cut.upper, cut.lower, `${where}: the name parts`);

          // A cancelled stroke at another angle leaves the cut as it was.
          await stroke(page, [640, middle], [670, middle + 120], () => page.locator('#strawberry .board').dispatchEvent('pointercancel', { isPrimary: true }));
          assert.deepEqual(await state(page), cut, `${where}: a cancelled stroke changes nothing`);
        }

        // A stroke past the fruit runs down over the name.
        const { left, top, name, before } = await open();
        await stroke(page, [left, top], [left, name]);
        assert.deepEqual(await state(page), before, `${where}: a miss changes nothing and selects nothing`);

        for (const [end, month] of [['first', '1'], ['last', '12']]) {
          const button = page.locator('.chooser button')[end]();
          await button.focus();
          for (let press = 0; press < 12; press++) await page.keyboard.press('Enter');
          assert.deepEqual(await button.evaluate(node => [document.activeElement === node, node.getAttribute('aria-disabled')]), [true, 'true'], `${where}: month ${month} keeps the focus`);
          assert.equal(await page.locator('.dial').getAttribute('aria-valuenow'), month, `${where}: the keys reach month ${month}`);
        }
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }
  console.log('The page expression, strokes and keyboard ends hold in three engines.');
});
