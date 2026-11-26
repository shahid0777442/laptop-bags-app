const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { listProducts, createOrder } = require('./store');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

// Only these files are served, so path traversal is not possible.
const STATIC_FILES = {
  '/': ['index.html', 'text/html'],
  '/style.css': ['style.css', 'text/css'],
  '/app.js': ['app.js', 'text/javascript']
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10_000) reject(new Error('Request too large'));
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (req.method === 'GET' && url.pathname === '/health') {
      return sendJson(res, 200, { status: 'ok' });
    }

    if (req.method === 'GET' && url.pathname === '/api/products') {
      return sendJson(res, 200, listProducts({
        type: url.searchParams.get('type'),
        search: url.searchParams.get('search')
      }));
    }

    if (req.method === 'POST' && url.pathname === '/api/orders') {
      try {
        const order = createOrder(JSON.parse(await readBody(req)));
        return sendJson(res, 201, order);
      } catch (err) {
        const message = err instanceof SyntaxError ? 'Invalid JSON' : err.message;
        return sendJson(res, 400, { error: message });
      }
    }

    const file = STATIC_FILES[url.pathname];
    if (req.method === 'GET' && file) {
      res.writeHead(200, { 'Content-Type': `${file[1]}; charset=utf-8` });
      return fs.createReadStream(path.join(PUBLIC_DIR, file[0])).pipe(res);
    }

    sendJson(res, 404, { error: 'Not found' });
  });
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, () => console.log(`Laptop Bags app: http://localhost:${port}`));
  // Let "docker stop" finish quickly.
  process.on('SIGTERM', () => process.exit(0));
}

module.exports = { createServer };
