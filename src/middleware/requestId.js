import { v4 as uuidv4 } from 'uuid';

export function requestId(req, res, next) {
  // Prefer existing header if present (e.g., from a proxy), else create one
  const hdr = req.headers['x-request-id'];
  req.id = typeof hdr === 'string' && hdr.trim() ? hdr.trim() : uuidv4();
  // Set response header so clients can correlate
  res.setHeader('X-Request-Id', req.id);
  // Expose on response locals for templates if needed
  if (req.app) req.app.locals.requestId = req.id;
  next();
}
