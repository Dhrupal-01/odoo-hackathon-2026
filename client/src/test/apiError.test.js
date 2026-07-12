import { describe, it, expect } from 'vitest';
import { handleApiError } from '../services/apiClient';

describe('Axios Client Error Normalization', () => {
  it('handles standard server response error statuses', () => {
    const errorResponse = {
      response: {
        status: 400,
        data: {
          message: 'Validation failed',
          errors: [{ field: 'name', message: 'Name is required' }]
        }
      }
    };
    
    const result = handleApiError(errorResponse);
    expect(result.success).toBe(false);
    expect(result.status).toBe(400);
    expect(result.message).toBe('Validation failed');
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].field).toBe('name');
    expect(result.fieldErrors.name).toBe('Name is required');
  });

  it('handles client timeout / connection failure requests', () => {
    const errorNoResponse = {
      request: {}
    };
    
    const result = handleApiError(errorNoResponse);
    expect(result.success).toBe(false);
    expect(result.status).toBe(0);
    expect(result.message).toContain('No response received');
    expect(result.errors).toHaveLength(0);
    expect(result.fieldErrors).toEqual({});
  });

  it('handles arbitrary config execution failures', () => {
    const errorGeneral = {
      message: 'Request aborted'
    };
    
    const result = handleApiError(errorGeneral);
    expect(result.success).toBe(false);
    expect(result.status).toBeNull();
    expect(result.message).toBe('Request aborted');
    expect(result.fieldErrors).toEqual({});
  });
});
