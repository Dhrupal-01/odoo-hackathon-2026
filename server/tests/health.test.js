import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Base API Server Integration Tests', () => {
  it('GET /api/health returns 200 with standardized success envelope', async () => {
    const res = await request(app)
      .get('/api/health')
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('API is running successfully');
    expect(res.body.data.status).toBe('Healthy');
    expect(res.body.data.environment).toBeDefined();
    expect(res.body.data.uptime).toBeTypeOf('number');
    expect(res.body.data.timestamp).toBeDefined();
  });

  it('centralized 404 middleware catches non-existing routes', async () => {
    const res = await request(app)
      .get('/api/unmapped-route-path')
      .expect(404);

    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Resource not found');
    expect(res.body.errors).toBeInstanceOf(Array);
    expect(res.body.errors).toHaveLength(1);
    expect(res.body.errors[0].message).toContain('does not exist');
  });
});
