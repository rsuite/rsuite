import { createServer } from 'node:http';
import { input } from './tasks.mjs';
import buildPage from './build.mjs';

// Only author-controlled reference code is previewable.
export async function preview(names) {
  const pages = new Map();
  for (const name of names) {
    console.log('Building ' + name);
    pages.set('/' + name, await buildPage(name, input(name, 'App.tsx')));
  }
  const index = Array.from(
    pages.keys(),
    path =>
      '<p><a href="' +
      path +
      '">' +
      path.slice(1) +
      '</a> · <a href="' +
      path +
      '#demo" target="_blank">demo</a></p>'
  ).join('');
  const server = createServer((req, res) => {
    const html = req.url === '/' ? index : pages.get(req.url);
    if (!html) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(html);
  });
  server.listen(0, '127.0.0.1', () => {
    const base = 'http://127.0.0.1:' + server.address().port;
    console.log('Checks: ' + base + '/' + (names.length === 1 ? names[0] : ''));
    console.log('Interactive demo: ' + base + '/' + names[0] + '#demo');
  });
}
