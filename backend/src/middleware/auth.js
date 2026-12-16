import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';

// Requires a valid "Authorization: Bearer <token>" header for write
// operations (per the assessment spec, GET endpoints remain public).
// On success, attaches { id, email } to req.user.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(ApiError.unauthorized('Missing authentication token.'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email };
    return next();
  } catch (err) {
    return next(ApiError.unauthorized('Invalid or expired token.'));
  }
}
