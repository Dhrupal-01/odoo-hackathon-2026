import { PrismaClient } from '@prisma/client';
import config from '../config/env.js';

let prisma;

if (config.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // Prevent duplicate connection pools in dev mode hot reloads
  if (!global.globalPrisma) {
    global.globalPrisma = new PrismaClient({
      log: config.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error', 'warn']
    });
  }
  prisma = global.globalPrisma;
}

export default prisma;
