const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { contrast, serve } = require('./shared.cjs');

const slices = page => page.locator('#kiwi .skin img').evaluateAll(images => images.map(image => Math.round(image.getBoundingClientRect().left)));
const spread = async page => { const lefts = await slices(page); return lefts.at(-1) - lefts[0]; };

serve(async base => {
  const browser = await chromium.launch();
  try {
    for (const colorScheme of ['light', 'dark']) {
      for (const lang of ['', 'pl/']) {
        for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
          const page = await browser.newPage({ viewport, colorScheme });
          const problems = [];
          page.on('pageerror', error => problems.push(error.message));
          page.on('response', response => { if (response.status() >= 400) problems.push(response.url()); });
          await page.goto(`${base}/${lang}`);
          const where = `${colorScheme} /${lang} ${viewport.width}`;

          for (const [ink, field] of await page.locator('.season, #harvest').evaluateAll(all => all.map(section => [getComputedStyle(section.querySelector('h2')).color, getComputedStyle(section).backgroundColor]))) {
            const ratio = await contrast(page, ink, field);
            assert.ok(ratio >= 4.5, `${where}: ${ink} on ${field} is ${ratio.toFixed(2)}`);
          }

          // At every step of the cut, also at its widest (0.57), no slice covers the name, and the page stays inside the window.
          for (const id of ['strawberry', 'kiwi', 'pineapple', 'blueberry']) {
            for (const part of [0, 0.3, 0.57, 0.6]) {
              await page.evaluate(([id, part]) => {
                const season = document.getElementById(id);
                scrollTo({ top: season.offsetTop + (season.offsetHeight - innerHeight) * part, behavior: 'instant' });
                return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
              }, [id, part]);
              const covered = await page.evaluate(id => {
                const range = document.createRange();
                range.selectNodeContents(document.querySelector(`#${id} h2`));
                return [...range.getClientRects()].some(line => [0.02, 0.5, 0.98].some(at =>
                  document.elementFromPoint(line.left + line.width * at, line.top + line.height / 2)?.closest('.fruit')));
              }, id);
              assert.equal(covered, false, `${where}: a slice covers the name of ${id} at ${part}`);
            }
          }
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${where}: sideways scroll`);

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
    await to(1);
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
    await page.close();

    // The whole pineapple with its crown stands between the bar and the word, free of the chapter bar.
    for (const lang of ['', 'pl/']) {
      for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 844, height: 390 }, { width: 1024, height: 768 }, { width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
        const view = await browser.newPage({ viewport });
        await view.goto(`${base}/${lang}`);
        for (const part of [0, 0.3, 0.55]) {
          const { fruit, chapters, bar } = await view.evaluate(part => {
            const season = document.querySelector('#pineapple');
            scrollTo({ top: season.offsetTop + (season.offsetHeight - innerHeight) * part, behavior: 'instant' });
            return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => {
              const box = node => { const { left, top, right, bottom } = node.getBoundingClientRect(); return { left, top, right, bottom }; };
              const pieces = [...season.querySelectorAll('img')].map(box);
              done({
                fruit: { left: Math.min(...pieces.map(piece => piece.left)), top: Math.min(...pieces.map(piece => piece.top)), right: Math.max(...pieces.map(piece => piece.right)), bottom: Math.max(...pieces.map(piece => piece.bottom)) },
                chapters: box(document.querySelector('nav')), bar: box(document.querySelector('header')).bottom,
              });
            })));
          }, part);
          const where = `/${lang} ${viewport.width}: the pineapple at ${part} is ${JSON.stringify(fruit)}`;
          assert.ok(fruit.left >= 0 && fruit.right <= viewport.width && fruit.bottom <= viewport.height && fruit.top >= bar, `${where} in the window`);
          assert.ok(fruit.right <= chapters.left || fruit.bottom <= chapters.top || fruit.top >= chapters.bottom, `${where} beside the chapter bar`);
        }
        await view.close();
      }
    }

    // The links of the bars lead to their places.
    for (const width of [375, 1280]) {
      const view = await browser.newPage({ viewport: { width, height: 812 } });
      await view.goto(base);
      await view.locator('nav a[href="#kiwi"]').click();
      await view.waitForFunction(() => scrollY > 500 && document.querySelector('nav a[href="#kiwi"]').getAttribute('aria-current') === 'true');
      await view.locator('h1 a').click();
      await view.waitForFunction(() => scrollY === 0);
      await view.close();
    }

    // Keyboard focus is seen on every stop of the last screen.
    for (const colorScheme of ['light', 'dark']) {
      const view = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme });
      await view.goto(base);
      await view.locator('#theme').focus();
      await view.keyboard.press('Shift+Tab');
      for (const link of await view.locator('footer a').all()) {
        await link.focus();
        const [ring, ground, seen] = await link.evaluate(node => [getComputedStyle(node).outlineColor, getComputedStyle(document.querySelector('footer')).backgroundColor, node.matches(':focus-visible')]);
        assert.ok(seen && await contrast(view, ring, ground) >= 3, `${colorScheme}: focus ${ring} on ${ground}`);
      }
      await view.close();
    }

    // The choice is the theme itself, not the opposite of the system, and other pages of the same origin do not change it.
    const reader = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'light', reducedMotion: 'reduce' });
    const shared = await reader.newPage();
    const scheme = () => shared.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    await shared.goto(base);
    await shared.evaluate(() => { localStorage.theme = 'dark'; localStorage.motion = 'off'; });
    await shared.reload();
    assert.deepEqual([await shared.locator('#theme').isChecked(), await shared.locator('#motion').isChecked()], [false, true], 'the keys of another page mean nothing here');
    await shared.locator('label:has(#theme)').click();
    await shared.locator('label:has(#motion)').click();
    assert.deepEqual(await shared.evaluate(() => ({ ...localStorage })), { theme: 'dark', motion: 'off', 'fruitend:theme': 'dark', 'fruitend:motion': 'on' }, 'the choices carry the name of the work');
    assert.equal(await scheme(), 'dark');
    await shared.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await shared.waitForFunction(() => !document.querySelector('#theme').checked);
    assert.equal(await scheme(), 'light dark', 'dark stays dark when the system turns dark');
    await shared.reload();
    assert.deepEqual([await shared.locator('#theme').isChecked(), await shared.locator('#motion').isChecked()], [false, false], 'and after a reload');
    await reader.close();

    // A press right after the change of theme reaches the control under the pointer.
    for (const target of ['label:has(#theme)', 'label:has(#motion)', 'nav a[href="#pineapple"]', '.tool[hreflang]']) {
      const view = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await view.goto(base);
      const { x, y, width, height } = await view.locator(target).boundingBox();
      await view.locator('label:has(#theme)').click();
      await view.mouse.click(x + width / 2, y + height / 2);
      await view.waitForFunction(target => target.includes('#theme') ? !document.querySelector('#theme').checked
        : target.includes('#motion') ? document.querySelector('#motion').checked
        : target.includes('nav') ? location.hash === '#pineapple' : location.pathname === '/pl/', target, { timeout: 5000 });
      await view.close();
    }
    // The change of language is a transition of the browser, and the other page is ready after it.
    const other = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await other.goto(base);
    for (const pathname of ['/pl/', '/']) {
      assert.ok(await other.evaluate(() => [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]).some(rule =>
        rule.conditionText?.replaceAll(' ', '') === '(prefers-reduced-motion:no-preference)' && [...rule.cssRules].some(inner => inner.navigation === 'auto'))), `the way to ${pathname} is a transition only with motion`);
      await other.locator('.tool[hreflang]').click();
      await other.waitForFunction(pathname => location.pathname === pathname && document.documentElement.classList.contains('ready'), pathname);
    }
    await other.close();
    console.log('Fruit, colours, links, language, focus and both switches hold.');
  } finally {
    await browser.close();
  }
});
