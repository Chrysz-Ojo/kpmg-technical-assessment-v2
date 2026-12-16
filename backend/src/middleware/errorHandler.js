import { ApiError } from '../utils/ApiError.js';

// Centralized error handler: keeps JSON error shape consistent
// ({"error": "..."}) and ensures the API never crashes the process or
// leaks internal details for unexpected (500) errors.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // express.json() throws a SyntaxError with a status for malformed JSON bodies.
  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Malformed JSON body.' });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({ error: 'Internal server error' });
}
