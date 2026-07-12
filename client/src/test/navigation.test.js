import { describe, expect, it } from 'vitest';
import { getVisibleNavItems } from '../utils/navigation';

describe('role-aware navigation', () => {
  it('shows finance and reports navigation to financial analysts', () => {
    const items = getVisibleNavItems({ role: 'FINANCIAL_ANALYST' });
    const labels = items.map((item) => item.label);

    expect(labels).toContain('Finance');
    expect(labels).toContain('Reports');
    expect(labels).not.toContain('Drivers');
  });
});
