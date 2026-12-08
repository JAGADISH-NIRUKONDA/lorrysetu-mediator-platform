import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerUser } from '../authApi';

describe('authApi.registerUser', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends POST /api/auth/register with required registration payload and returns user on 201', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        ok: true,
        message: 'Registration successful! Please sign in.',
        user: {
          id: 'USR-101',
          fullName: 'Srinivas Transport',
          email: 'srinivas@fleet.in',
          mobile: '9848012345',
          role: 'seller',
        },
      }),
    });

    const result = await registerUser({
      fullName: 'Srinivas Transport',
      email: 'srinivas@fleet.in',
      mobile: '9848012345',
      password: 'Password@1',
      confirmPassword: 'Password@1',
      role: 'seller',
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/register',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({
          fullName: 'Srinivas Transport',
          email: 'srinivas@fleet.in',
          mobile: '9848012345',
          password: 'Password@1',
          confirmPassword: 'Password@1',
          role: 'seller',
        }),
      })
    );

    expect(result).toEqual({
      ok: true,
      status: 201,
      message: 'Registration successful! Please sign in.',
      user: {
        id: 'USR-101',
        fullName: 'Srinivas Transport',
        email: 'srinivas@fleet.in',
        mobile: '9848012345',
        role: 'seller',
      },
    });
  });

  it('returns backend validation errors and fieldErrors on 409 / 400 responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        ok: false,
        error: 'An account with this email address is already registered.',
        fieldErrors: {
          email: 'This email address is already registered.',
        },
      }),
    });

    const result = await registerUser({
      fullName: 'Srinivas Transport',
      email: 'srinivas@fleet.in',
      mobile: '9848012345',
      password: 'Password@1',
      confirmPassword: 'Password@1',
      role: 'seller',
    });

    expect(result.ok).toBe(false);
    expect(result.status).toBe(409);
    expect(result.error).toMatch(/already registered/i);
    expect(result.fieldErrors.email).toMatch(/already registered/i);
  });

  it('handles 500 server errors and network failures gracefully', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    });

    const serverErr = await registerUser({
      fullName: 'Srinivas Transport',
      email: 'srinivas@fleet.in',
      mobile: '9848012345',
      password: 'Password@1',
      confirmPassword: 'Password@1',
      role: 'buyer',
    });

    expect(serverErr.ok).toBe(false);
    expect(serverErr.status).toBe(500);
    expect(serverErr.error).toMatch(/server error/i);

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
      new TypeError('Failed to fetch')
    );

    const netErr = await registerUser({
      fullName: 'Srinivas Transport',
      email: 'srinivas@fleet.in',
      mobile: '9848012345',
      password: 'Password@1',
      confirmPassword: 'Password@1',
      role: 'buyer',
    });

    expect(netErr.ok).toBe(false);
    expect(netErr.status).toBe(0);
    expect(netErr.error).toMatch(/unable to reach/i);
  });
});
