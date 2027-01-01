const http = require('node:http');
const path = require('node:path');
const { readFile } = require('node:fs/promises');

const root = path.join(__dirname, '../..');
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', avif: 'image/avif', woff2: 'font/woff2' };

// Runs one check against the folder over http and closes the server after it.
exports.serve = async check => {
  const server = http.createServer(async ({ url }, response) => {
    const file = new URL(url, 'http://localhost').pathname.replace(/\/$/, '/index.html');
    try {
      const body = await readFile(path.join(root, file));
      response.writeHead(200, { 'Content-Type': types[file.split('.').pop()] }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  try {
    await check(`http://127.0.0.1:${server.address().port}`);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    server.closeAllConnections();
    server.close();
  }
};

// A canvas turns oklch() into the sRGB bytes that the contrast formula needs.
const rgb = (page, colour) => page.evaluate(colour => {
  const context = document.createElement('canvas').getContext('2d');
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b, alpha] = context.getImageData(0, 0, 1, 1).data;
  if (alpha < 255) throw new Error(`${colour} is not a solid colour`);
  return [r, g, b];
}, colour);
const luminance = bytes => {
  const [r, g, b] = bytes.map(byte => byte / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
exports.contrast = async (page, ink, ground) => {
  const [lo, hi] = [luminance(await rgb(page, ink)), luminance(await rgb(page, ground))].sort((a, b) => a - b);
  return (hi + 0.05) / (lo + 0.05);
};
