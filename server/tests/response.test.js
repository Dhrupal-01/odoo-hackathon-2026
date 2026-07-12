import { describe, it, expect, vi } from 'vitest';
import { sendSuccess, sendError } from '../src/utils/response.js';

describe('Standard Response Utility Helpers', () => {
  it('sendSuccess formats standard envelopes correctly', () => {
    const mockJson = vi.fn();
    const mockStatus = vi.fn().mockReturnValue({ json: mockJson });
    const res = { status: mockStatus };

    sendSuccess(res, {
      status: 201,
      message: 'Created item successfully',
      data: { id: 45 },
      meta: { page: 1 }
    });

    expect(mockStatus).toHaveBeenCalledWith(201);
    expect(mockJson).toHaveBeenCalledWith({
      success: true,
      message: 'Created item successfully',
      data: { id: 45 },
      meta: { page: 1 }
    });
  });

  it('sendError formats standard envelopes correctly', () => {
    const mockJson = vi.fn();
    const mockStatus = vi.fn().mockReturnValue({ json: mockJson });
    const res = { status: mockStatus };

    sendError(res, {
      status: 400,
      message: 'Bad Request parameters',
      errors: ['Name required', { field: 'email', message: 'Invalid format' }]
    });

    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockJson).toHaveBeenCalledWith({
      success: false,
      message: 'Bad Request parameters',
      errors: [
        { message: 'Name required' },
        { field: 'email', message: 'Invalid format' }
      ]
    });
  });
});
