import bcrypt from 'bcryptjs';
import config from '../config/env.js';
import prisma from '../db/prisma.js';
import AppError from '../errors/AppError.js';
import { signAuthToken } from '../utils/authToken.js';

function getSafeUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const invalidCredentialsError = new AppError('Invalid email or password.', 401);

  if (!user || !user.isActive) {
    throw invalidCredentialsError;
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw invalidCredentialsError;
  }

  return {
    token: signAuthToken(user),
    expiresIn: config.JWT_EXPIRES_IN,
    user: getSafeUser(user)
  };
}

export async function getCurrentUser(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user || !user.isActive) {
    throw new AppError('Authentication required.', 401);
  }

  return getSafeUser(user);
}
