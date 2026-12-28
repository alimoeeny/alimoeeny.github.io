// serve.mjs — tiny static preview server for dist/, no dependencies.
// Like GitHub Pages, any unknown address (including nested ones such as
// /posts/name/) serves 404.html with status 404.
//   npm run preview        → http://localhost:4173/
// Also imported by tests/test.mjs (startServer).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = join(process.cwd(), 'dist');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

async function fileFor(pathname) {
  let p = normalize(decodeURIComponent(pathname));
  if (p.endsWith('/')) p += 'index.html';
  const full = join(ROOT, p);
  if (!full.startsWith(ROOT)) return null;
  try {
    const st = await stat(full);
    if (st.isFile()) return full;
    if (st.isDirectory()) {
      const idx = join(full, 'index.html');
      if ((await stat(idx)).isFile()) return idx;
    }
  } catch { /* fall through to 404 */ }
  return null;
}

export function startServer(port = 4173) {
  const server = createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const found = await fileFor(pathname);
    const file = found || join(ROOT, '404.html');
    try {
      const body = await readFile(file);
      res.writeHead(found ? 200 : 404, {
        'Content-Type': TYPES[extname(file)] || 'application/octet-stream',
        'Content-Length': body.length
      });
      res.end(body);
    } catch {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('build first: npm run build');
    }
  });
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 4173);
  startServer(port).then(() => console.log(`preview: http://localhost:${port}/ (dist/)`));
}
