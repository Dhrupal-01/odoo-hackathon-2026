import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const mockUser = { id: 7, role: 'DISPATCHER' };

vi.mock('../src/middleware/authenticate.js', () => ({
  default: (req, _res, next) => {
    req.user = mockUser;
    next();
  }
}));

describe('route RBAC', () => {
  afterEach(() => {
    vi.resetModules();
  });

  it('blocks dispatcher maintenance mutations with 403', async () => {
    const { default: app } = await import('../src/app.js');

    const res = await request(app)
      .post('/api/maintenance')
      .send({ vehicleId: 1, type: 'Inspection' })
      .expect(403);

    expect(res.body.success).toBe(false);
  });

  it('blocks dispatcher expense creation with 403', async () => {
    const { default: app } = await import('../src/app.js');

    const res = await request(app)
      .post('/api/expenses')
      .send({ vehicleId: 1, type: 'TOLL', amount: 10, date: '2026-07-12' })
      .expect(403);

    expect(res.body.success).toBe(false);
  });
});
