const assert = require('node:assert/strict');
const path = require('node:path');
const { readFileSync } = require('node:fs');
const { gzipSync } = require('node:zlib');

const read = file => readFileSync(path.join(__dirname, '../..', file));
const sum = (files, size) => files.reduce((total, file) => total + size(read(file)), 0);
for (const page of ['index.html', 'pl/index.html']) {
  const code = sum([page, 'styles.css', 'script.js', 'preferences.js'], file => gzipSync(file, { level: 9 }).length);
  // The first view loads every picture of the page, the brush and the fonts of its language.
  const images = new Set([...read(page).toString().matchAll(/<img src="(?:\.\.\/)?(images\/[^"]+)"/g)].map(match => match[1]));
  const fonts = ['climate', 'rethink-latin', ...(page.startsWith('pl') ? ['rethink-latin-ext'] : [])].map(font => `fonts/${font}.woff2`);
  const first = code + sum([...images, ...fonts, 'images/rub.avif'], file => file.length);
  assert.ok(code <= 17 * 1024, `${page}: own code is ${code} bytes, more than 17 KiB gzip`);
  assert.ok(first <= 350_000, `${page}: the first view is ${first} bytes, more than 350000`);
  console.log(`${page}: own code ${code} of ${17 * 1024} bytes, first view ${first} of 350000`);
}
