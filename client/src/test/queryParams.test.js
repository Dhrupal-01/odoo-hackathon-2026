import { describe, expect, it } from 'vitest';
import { cleanQueryParams } from '../utils/queryParams';

describe('cleanQueryParams', () => {
  it('omits empty query parameters before requests are sent', () => {
    expect(cleanQueryParams({
      search: '',
      status: '',
      type: 'Standard',
      region: null,
      page: undefined
    })).toEqual({
      type: 'Standard'
    });
  });
});
