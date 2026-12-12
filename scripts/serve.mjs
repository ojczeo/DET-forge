import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT ?? 8000);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('PORT must be an integer between 0 and 65535.');
}

const page = await readFile(new URL('../dist/index.html', import.meta.url));
const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const path = request.url.split('?', 1)[0];
  if (path !== '/' && path !== '/index.html') {
    response.writeHead(404).end('Not found');
    return;
  }
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': page.byteLength,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(request.method === 'HEAD' ? undefined : page);
});

server.listen(port, host, () => {
  const address = server.address();
  const hostname = address.family === 'IPv6' ? '[' + address.address + ']' : address.address;
  console.log('det-diy listening at http://' + hostname + ':' + address.port);
});
