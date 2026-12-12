import { watch } from 'node:fs';
import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT ?? 8000);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('PORT must be an integer between 0 and 65535.');
}

const dev = process.argv.includes('--watch');
const root = new URL(dev ? '../' : '../dist/', import.meta.url);
const assets = new URL('assets/', root);
const clients = new Set();
let revision = 0;

async function loadResources(version) {
  const snapshot = new Map();
  async function register(path, type) {
    let body = await readFile(new URL(path, root));
    if (dev && path === 'index.html') {
      const client = '<script>const updates = new EventSource("./__dev/events");' +
        'updates.onmessage = event => { if (Number(event.data) !== ' + version +
        ') location.reload(); };</script>';
      body = Buffer.from(body.toString('utf8').replace('</body>', client + '</body>'));
    }
    snapshot.set('/' + path, { type, body });
  }
  await register('index.html', 'text/html');
  snapshot.set('/', snapshot.get('/index.html'));
  for (const name of await readdir(assets)) {
    if (name.endsWith('.js')) await register('assets/' + name, 'text/javascript');
    if (name.endsWith('.css')) await register('assets/' + name, 'text/css');
  }
  return snapshot;
}

let resources = await loadResources(revision);
if (dev) {
  let timer;
  let queue = Promise.resolve();
  function changed() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      queue = queue.then(async () => {
        try {
          resources = await loadResources(revision + 1);
          revision++;
          for (const client of clients) client.write('data: ' + revision + '\n\n');
          console.log('Source changed; browser refreshed.');
        } catch (error) {
          console.error('Reload failed:', error.message);
        }
      });
    }, 100);
  }
  watch(root, (_, name) => { if (!name || name === 'index.html') changed(); });
  watch(assets, (_, name) => { if (!name || /\.(css|js)$/.test(name)) changed(); });
}
const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const path = request.url.split('?', 1)[0];
  if (dev && path === '/__dev/events' && request.method === 'GET') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    response.write('data: ' + revision + '\n\n');
    clients.add(response);
    response.on('close', () => clients.delete(response));
    return;
  }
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
