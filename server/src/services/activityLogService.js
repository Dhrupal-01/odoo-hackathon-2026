import prisma from '../db/prisma.js';

export async function createActivityLog(data, tx = prisma) {
  const payload = { ...data };
  if (payload.metadata && typeof payload.metadata === 'object') {
    payload.metadata = JSON.stringify(payload.metadata);
  }
  return tx.activityLog.create({ data: payload });
}
