import { describe, expect, it, vi } from 'vitest';
import { requireAuth } from '../src/middleware/requireAuth.js';

describe('requireAuth middleware', () => {
  it('rejects missing bearer token with 401', () => {
    const req = { headers: {} };
    const res = { status: vi.fn(() => res), json: vi.fn() };
    const next = vi.fn();

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Authentication required' });
    expect(next).not.toHaveBeenCalled();
  });
});
