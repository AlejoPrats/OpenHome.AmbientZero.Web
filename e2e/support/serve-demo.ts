import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '../../dist/demo/browser');
const basePath = '/demo/';
const port = Number(process.env['DEMO_PORT'] ?? 4300);
const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const relativePath = normalize(decodeURIComponent(pathname.slice(basePath.length)));
  const file = join(root, pathname === basePath ? 'index.html' : relativePath);

  if (!pathname.startsWith(basePath) || !file.startsWith(root) || !isFile(file)) {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, {
    'Cache-Control': 'no-store',
    'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
}).listen(port);

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}
