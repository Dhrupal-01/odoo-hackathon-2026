import prisma from '../db/prisma.js';

export async function createActivityLog(data, tx = prisma) {
  return tx.activityLog.create({ data });
}
