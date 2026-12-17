const ALLOWED_ORIGINS = new Set([
  'https://swarajflorist.com',
  'https://www.swarajflorist.com',
  'https://swaraj-flowers.vercel.app'
]);

export function handleCors(req, res) {
  const origin = req.headers.origin;
  if (typeof origin === 'string' && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '600');
  return req.method === 'OPTIONS';
}
