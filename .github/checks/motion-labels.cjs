const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const languages = [
 { file: 'index.html', stop: 'Pause animation', light: 'Light theme', dark: 'Dark theme' },
 { file: 'pl/index.html', stop: 'Zatrzymaj ruch', light: 'Jasny motyw', dark: 'Ciemny motyw' },
];

(async () => {
 const browser = await chromium.launch();
 try {
  for (const language of languages) {
   for (const javaScriptEnabled of [true, false]) {
    const page = await browser.newPage({ javaScriptEnabled, reducedMotion: 'no-preference', viewport: { width: 375, height: 812 } });
    try {
     await page.goto(pathToFileURL(path.join(__dirname, '../..', language.file)).href);
     // A checkbox keeps one name, and its state says the rest.
     const stop = page.getByRole('checkbox', { name: language.stop });
     assert.equal(await stop.count(), 1);
     assert.equal(await stop.isChecked(), false);
     await stop.check();
     assert.equal(await stop.count(), 1);
     assert.equal(await stop.isChecked(), true);
     await stop.focus();
     await page.keyboard.press('Space');
     assert.equal(await stop.count(), 1);
     assert.equal(await stop.isChecked(), false);
     // The name of the theme switch says which theme it turns on, so its state is true in both systems.
     for (const [colorScheme, name] of [['light', language.dark], ['dark', language.light]]) {
      await page.emulateMedia({ colorScheme });
      const theme = page.getByRole('checkbox', { name, exact: true });
      assert.equal(await theme.count(), 1, `${name} on a ${colorScheme} system`);
      assert.equal(await theme.isChecked(), false);
     }
    } finally {
     await page.close();
    }
   }
  }
 } finally {
  await browser.close();
 }
 console.log('Both switches have one true name in both languages, with and without JavaScript.');
})().catch(error => {
 console.error(error);
 process.exitCode = 1;
});
