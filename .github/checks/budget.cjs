const assert = require('node:assert/strict');
const path = require('node:path');
const { readFileSync } = require('node:fs');
const { gzipSync } = require('node:zlib');

// One visit loads one page, one style sheet and one script.
for (const page of ['index.html', 'pl/index.html']) {
  const size = [page, 'styles.css', 'script.js'].reduce((sum, file) => sum + gzipSync(readFileSync(path.join(__dirname, '../..', file)), { level: 9 }).length, 0);
  assert.ok(size <= 11 * 1024, `${page} with its CSS and JavaScript is ${size} bytes, more than 11 KiB gzip`);
  console.log(`${page}: ${size} of ${11 * 1024} bytes`);
}
