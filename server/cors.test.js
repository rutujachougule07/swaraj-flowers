import assert from 'node:assert/strict';
import test from 'node:test';
import { handleCors } from './cors.js';

function createResponse() {
  const headers = new Map();
  return {
    headers,
    setHeader(name, value) {
      headers.set(name.toLowerCase(), value);
    }
  };
}

test('allows the production storefront and handles preflight requests', () => {
  const response = createResponse();
  const handled = handleCors(
    { method: 'OPTIONS', headers: { origin: 'https://swarajflorist.com' } },
    response
  );

  assert.equal(handled, true);
  assert.equal(response.headers.get('access-control-allow-origin'), 'https://swarajflorist.com');
  assert.equal(response.headers.get('access-control-allow-methods'), 'POST, OPTIONS');
});

test('does not allow unrecognized origins', () => {
  const response = createResponse();
  const handled = handleCors(
    { method: 'POST', headers: { origin: 'https://untrusted.example' } },
    response
  );

  assert.equal(handled, false);
  assert.equal(response.headers.has('access-control-allow-origin'), false);
});
