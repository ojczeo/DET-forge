import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT ?? 8000);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('PORT must be an integer between 0 and 65535.');
}

const dist = new URL('../dist/', import.meta.url);
const assets = new URL('assets/', dist);
const resources = new Map();
async function register(path, type) {
  const body = await readFile(new URL(path, dist));
  resources.set('/' + path, { type, body });
}

await register('index.html', 'text/html');
resources.set('/', resources.get('/index.html'));
for (const name of await readdir(assets)) {
  if (name.endsWith('.js')) await register('assets/' + name, 'text/javascript');
  if (name.endsWith('.css')) await register('assets/' + name, 'text/css');
}
const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const path = request.url.split('?', 1)[0];
  const resource = resources.get(path);
  if (!resource) {
    response.writeHead(404).end('Not found');
    return;
  }
  response.writeHead(200, {
    'Content-Type': resource.type + '; charset=utf-8',
    'Content-Length': resource.body.byteLength,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(request.method === 'HEAD' ? undefined : resource.body);
});

server.listen(port, host, () => {
  const address = server.address();
  const hostname = address.family === 'IPv6' ? '[' + address.address + ']' : address.address;
  console.log('DET-forge listening at http://' + hostname + ':' + address.port);
});
