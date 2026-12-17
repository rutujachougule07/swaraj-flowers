import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import createOrderHandler from '../api/razorpay/create-order.js';
import verifyPaymentHandler from '../api/razorpay/verify-payment.js';

function loadEnvFile(fileName) {
  const filePath = resolve(process.cwd(), fileName);
  if (!existsSync(filePath)) return;

  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)=(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value.replace(/\\n/g, '\n');
  }
}

loadEnvFile('.env.local');
loadEnvFile('.env');

const handlers = new Map([
  ['/api/razorpay/create-order', createOrderHandler],
  ['/api/razorpay/verify-payment', verifyPaymentHandler]
]);

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) throw new Error('Request body is too large.');
    chunks.push(chunk);
  }

  const rawBody = Buffer.concat(chunks).toString('utf8');
  if (!rawBody) return undefined;
  try {
    return JSON.parse(rawBody);
  } catch {
    return rawBody;
  }
}

function createResponse(res) {
  let statusCode = 200;
  return {
    setHeader: (name, value) => res.setHeader(name, value),
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      res.statusCode = statusCode;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(body));
      return res;
    },
    end() {
      res.statusCode = statusCode;
      res.end();
      return res;
    }
  };
}

const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
  const handler = handlers.get(pathname);
  if (!handler) {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'API route not found.' }));
    return;
  }

  try {
    const body = await readBody(req);
    await handler({ method: req.method, headers: req.headers, body }, createResponse(res));
  } catch (error) {
    console.error('Local Razorpay API request failed:', error);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Local payment service failed.' }));
    }
  }
});

server.listen(3001, '127.0.0.1', () => {
  console.log('Local Razorpay API listening at http://127.0.0.1:3001');
});
