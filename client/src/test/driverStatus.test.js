import { describe, expect, it, vi } from 'vitest';
import { getLicenceStatus } from '../utils/driverStatus';

describe('getLicenceStatus', () => {
  it('returns an error tone for expired licences', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-12T00:00:00.000Z'));
    const result = getLicenceStatus('2026-07-01T00:00:00.000Z');

    expect(result.tone).toBe('error');
    expect(result.label).toContain('Expired');
    vi.useRealTimers();
  });

  it('returns a warning tone for upcoming expiries', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-12T00:00:00.000Z'));
    const result = getLicenceStatus('2026-07-20T00:00:00.000Z');

    expect(result.tone).toBe('warning');
    expect(result.label).toContain('Valid for');
    vi.useRealTimers();
  });
});
