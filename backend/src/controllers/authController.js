import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import * as authService from '../services/authService.js';
import { validateLoginInput } from '../utils/validators.js';

export const login = asyncHandler(async (req, res) => {
  const errors = validateLoginInput(req.body || {});
  if (errors.length > 0) {
    throw ApiError.badRequest(errors.join(' '));
  }

  const result = await authService.login(req.body.email, req.body.password);
  res.status(200).json(result);
});
