import { sendSuccess } from '../utils/response.js';
import asyncHandler from '../utils/asyncHandler.js';
import { getCurrentUser, loginUser } from '../services/authService.js';

export const login = asyncHandler(async (req, res) => {
  const result = await loginUser(req.validated.body);

  return sendSuccess(res, {
    status: 200,
    message: 'Login successful.',
    data: result
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user.id);

  return sendSuccess(res, {
    status: 200,
    message: 'Authenticated user retrieved successfully.',
    data: { user }
  });
});
