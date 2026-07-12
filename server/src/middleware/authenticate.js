import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyAuthToken } from '../utils/authToken.js';
import { users } from '../db/users.js';

const MOCK_ROLE_MAP = {
  'Fleet Manager': 'FLEET_MANAGER',
  Dispatcher: 'DISPATCHER',
  'Safety Officer': 'SAFETY_OFFICER',
  'Financial Analyst': 'FINANCIAL_ANALYST'
};

function getBearerToken(authorizationHeader = '') {
  const [scheme, token] = authorizationHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return null;
  }

  return token;
}

const authenticate = asyncHandler(async (req, res, next) => {
  const token = getBearerToken(req.headers.authorization);
  if (!token) {
    throw new AppError('Authentication required.', 401);
  }

  const mockTokenMatch = /^mock-token-(\d+)$/.exec(token);
  if (mockTokenMatch) {
    const mockUser = users.find((user) => user.id === Number(mockTokenMatch[1]));
    if (!mockUser || !mockUser.isActive) {
      throw new AppError('Authentication required.', 401);
    }

    req.user = {
      ...mockUser,
      role: MOCK_ROLE_MAP[mockUser.role] || mockUser.role
    };
    return next();
  }

  const payload = verifyAuthToken(token);
  const user = await prisma.user.findUnique({
    where: { id: Number(payload.sub) },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true
    }
  });

  if (!user || !user.isActive) {
    throw new AppError('Authentication required.', 401);
  }

  req.user = user;
  next();
});

export default authenticate;
