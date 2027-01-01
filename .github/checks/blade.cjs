const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { contrast, serve } = require('./shared.cjs');

// Scrolls to a fruit plus a number of window heights and waits for the scroll-driven styles.
const to = (page, id, heights = 0) => page.evaluate(([id, heights]) => {
  scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY + heights * innerHeight, behavior: 'instant' });
  return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
}, [id, heights]);
const wax = page => page.locator('#blueberry img').nth(1).evaluate(image => getComputedStyle(image).maskPosition.split(',').map(part => parseFloat(part)));
const languages = [['', ['Strawberries', 'Kiwi', 'Pineapple', 'Blueberries']], ['pl/', ['Truskawki', 'Kiwi', 'Ananas', 'Borówki']]];

serve(async base => {
  const browser = await chromium.launch();
  try {
    for (const [lang, words] of languages) {
      for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
        const page = await browser.newPage({ viewport });
        await page.goto(`${base}/${lang}`);
        await page.evaluate(() => document.fonts.ready);
        const where = `/${lang} ${viewport.width}`;

        // The word is cut in two for the eye. It is heard once and selected as one word.
        assert.match(await page.locator('main').ariaSnapshot(), new RegExp(words.map(word => `heading "${word}" \\[level=2\\](?:.|\\n)*`).join('')), `${where}: every word is heard once`);
        for (const [i, id] of ['strawberry', 'kiwi', 'pineapple', 'blueberry'].entries()) {
          await to(page, id, 0.8);
          const word = await page.locator(`#${id} h2`).evaluate(heading => {
            getSelection().selectAllChildren(heading);
            return { selected: getSelection().toString().trim(), copy: getComputedStyle(heading, '::before').translate, low: heading.getBoundingClientRect().bottom, right: heading.getBoundingClientRect().right };
          });
          assert.equal(word.selected, words[i], `${where}: the word is selected whole`);
          assert.equal(word.copy !== 'none', id !== 'blueberry', `${where}: the knife cuts every word but the blueberry`);
          assert.ok(word.low <= viewport.height, `${where}: ${words[i]} ends at ${word.low}`);
          assert.ok(word.right <= viewport.width, `${where}: ${words[i]} is wider than the window`);
        }

        // The next section pours in as a wave of its own colour and never covers the name above it.
        for (const [id, before] of [['kiwi', 'strawberry'], ['pineapple', 'kiwi'], ['blueberry', 'pineapple'], ['harvest', 'blueberry']]) {
          for (const heights of [-0.9, -0.5, -0.3]) {
            await to(page, id, heights);
            const wave = await page.evaluate(([id, before]) => {
              const next = document.getElementById(id), edge = getComputedStyle(next, '::before'), word = document.querySelector(`#${before} h2`), style = getComputedStyle(word);
              const mark = document.createElement('i');
              mark.style.cssText = 'display: inline-block';
              word.firstElementChild.append(mark);
              const line = mark.getBoundingClientRect().bottom;
              mark.remove();
              // In a screenshot the "p" of Pineapple ends 0.08 of the stretched font size below the line.
              const tail = /[gjpy]/.test(word.textContent) ? 0.08 * parseFloat(style.fontSize) * new DOMMatrix(style.transform).d : 0;
              return {
                clip: edge.clipPath, colour: edge.backgroundColor, field: getComputedStyle(next).backgroundColor, low: line + tail,
                crest: next.getBoundingClientRect().top + 1 - parseFloat(edge.height) * new DOMMatrix(edge.transform).d * 0.95,
              };
            }, [id, before]);
            assert.match(wave.clip, /#wave/, `${where}: ${id} begins with a wave`);
            assert.equal(wave.colour, wave.field, `${where}: the wave has the colour of ${id}`);
            assert.ok(wave.low <= wave.crest, `${where}: the name of ${before} ends at ${wave.low}, the wave of ${id} begins at ${wave.crest}`);
          }
        }

        // The scroll makes one stroke through the wax, the button all five.
        await to(page, 'blueberry', -0.98);
        assert.ok((await wax(page)).every(x => x < -80 || x > 180), `${where}: the berry comes with all its wax`);
        await to(page, 'blueberry', 0.9);
        assert.deepEqual((await wax(page)).map(x => x === 50), [true, false, false, false, false], `${where}: the scroll makes one stroke`);
        await page.locator('#blueberry .cut').click();
        await page.waitForFunction(() => getComputedStyle(document.querySelectorAll('#blueberry img')[1]).maskPosition.split(',').every(part => parseFloat(part) === 50));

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

    // The name has to hold on its flat field.
    for (const colorScheme of ['light', 'dark']) {
      const page = await browser.newPage({ colorScheme });
      await page.goto(base);
      const [ink, field] = await page.locator('#strawberry').evaluate(season => [getComputedStyle(season.querySelector('h2')).color, getComputedStyle(season).backgroundColor]);
      const ratio = await contrast(page, ink, field);
      assert.ok(ratio >= 4.5, `${colorScheme}: ${ink} on ${field} is ${ratio.toFixed(2)}`);
      await page.close();
    }

    // The system setting stops the motion, the switch wins over it.
    for (const javaScriptEnabled of [true, false]) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', javaScriptEnabled });
      await page.goto(base);
      const animations = () => page.locator('#blueberry img').nth(1).evaluate(image => getComputedStyle(image).animationName);
      assert.equal(await animations(), 'none', 'reduced motion is still');
      assert.ok((await wax(page)).every(x => x === 50), 'the still berry is bare');
      if (javaScriptEnabled) {
        await page.locator('label:has(#motion)').click();
        assert.equal(await animations(), 'hint', 'the switch wins over the system');
      } else {
        assert.equal(await page.locator('label:has(#motion)').isVisible(), false, 'a switch that cannot work is not shown');
      }
      await page.close();
    }

    // The pointer rubs the wax off only while motion is allowed.
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion });
      await page.goto(base);
      await to(page, 'blueberry', 0.2);
      await page.mouse.move(600, 300);
      await page.mouse.move(760, 340);
      const rubbed = await page.locator('#blueberry canvas').evaluate(canvas => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((value, i) => i % 4 === 3 && value > 200));
      assert.equal(rubbed, reducedMotion === 'no-preference', `${reducedMotion}: rubbed is ${rubbed}`);
      await page.close();
    }

    // The theme is there at once, a second press counts, and the other language opens at the same fruit.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(base);
    const { x, y, width, height } = await page.locator('#theme').boundingBox();
    const ground = () => page.locator('#strawberry').evaluate(season => getComputedStyle(season).backgroundColor);
    const light = await ground();
    const dark = await page.evaluate(() => {
      document.querySelector('#theme').click();
      return getComputedStyle(document.querySelector('#strawberry')).backgroundColor;
    });
    assert.notEqual(dark, light, 'the theme is instant');
    assert.equal(await page.evaluate(() => document.getAnimations().filter(animation => animation.transitionProperty?.includes('color')).length), 0, 'no colour fades');
    await page.mouse.click(x + width / 2, y + height / 2);
    assert.equal(await ground(), light, 'a second press counts');
    await to(page, 'pineapple', -0.5);
    await page.waitForFunction(() => document.querySelector('.tool[hreflang]').hash === '#pineapple');
    console.log('Word, wave, wax, last bar, contrast, stillness and both presses hold.');
  } finally {
    await browser.close();
  }
});
