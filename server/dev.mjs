import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import works from '../web/works.json' with { type: 'json' };
import { createArtiHandler } from './arti.mjs';

const handleArti = createArtiHandler(works);

const root = fileURLToPath(new URL('../web', import.meta.url));
const localEnv = new URL('../.env', import.meta.url);
if (existsSync(localEnv)) process.loadEnvFile(localEnv);

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2', '.ttf':'font/ttf', '.txt':'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png'
};
const port = Number(process.env.PORT || 8766);
const server = createServer(async (incoming, outgoing) => {
  try {
    const address = new URL(incoming.url, `http://${incoming.headers.host || 'localhost:' + port}`);
    if (address.pathname === '/api/arti') {
      const request = new Request(address, {
        method: incoming.method,
        headers: incoming.headers,
        ...(['GET','HEAD'].includes(incoming.method) ? {} : {body: Readable.toWeb(incoming), duplex:'half'})
      });
      const response = await handleArti(request, process.env);
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      outgoing.end(await response.text());
      return;
    }
    if (!['GET','HEAD'].includes(incoming.method)) {
      outgoing.writeHead(405,{Allow:'GET, HEAD'}).end();
      return;
    }
    const pathname = decodeURIComponent(address.pathname);
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    const extension = extname(file);
    if (!file.startsWith(root + sep) || !Object.hasOwn(mime, extension)) {
      outgoing.writeHead(404).end();
      return;
    }
    const content = await readFile(file);
    outgoing.writeHead(200, {
      'Content-Type': mime[extension],
      'Cache-Control':'no-cache',
      'X-Content-Type-Options':'nosniff',
    });
    outgoing.end(incoming.method === 'HEAD' ? undefined : content);
  } catch (error) {
    outgoing.writeHead(error.code === 'ENOENT' ? 404 : error instanceof URIError ? 400 : 500).end();
  }
});
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Порт ${port} занят. Останови прежний сервер или выбери другой порт: $env:PORT="8767".` : 'Ошибка запуска локального сервера.');
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Сила искусства AI — http://localhost:${port}/`));
