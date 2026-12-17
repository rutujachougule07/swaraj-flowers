export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function readJsonBody(req) {
  let value = req.body;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      throw new HttpError(400, 'Request body must be valid JSON.');
    }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value) || Buffer.isBuffer(value)) {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }
  return value;
}

export function sendApiError(res, error) {
  const status = error instanceof HttpError ? error.status : 500;
  if (status >= 500) console.error('Razorpay API error:', error);
  res.status(status).json({
    error: status === 500 ? 'Payment service is temporarily unavailable. Please try again.' : error.message
  });
}
