import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentUser, loginUser, registerUser } from '../authApi';

describe('authApi login & registration client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends POST /api/auth/login with identifier and password only and returns token + safe user on 200', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        message: 'Signed in successfully.',
        token: 'jwt.token.value',
        user: {
          id: 'USR-101',
          fullName: 'Srinivas Transport',
          email: 'srinivas@fleet.in',
          role: 'truck_owner',
          dashboardRole: 'seller',
        },
      }),
    });

    const result = await loginUser({
      identifier: ' srinivas@fleet.in ',
      password: 'Password@1',
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({
          identifier: 'srinivas@fleet.in',
          password: 'Password@1',
        }),
      })
    );

    expect(result).toEqual({
      ok: true,
      status: 200,
      message: 'Signed in successfully.',
      token: 'jwt.token.value',
      user: {
        id: 'USR-101',
        fullName: 'Srinivas Transport',
        email: 'srinivas@fleet.in',
        role: 'truck_owner',
        dashboardRole: 'seller',
      },
    });
  });

  it('handles 401 invalid credentials, 500 server error, and network failures on login', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({
        ok: false,
        error: 'Invalid email address or password.',
      }),
    });

    const invalidRes = await loginUser({
      identifier: 'buyer@fleet.in',
      password: 'wrong-password',
    });
    expect(invalidRes.ok).toBe(false);
    expect(invalidRes.status).toBe(401);
    expect(invalidRes.error).toMatch(/invalid email/i);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => {
        throw new SyntaxError('Bad gateway');
      },
    });

    const serverErr = await loginUser({
      identifier: 'buyer@fleet.in',
      password: 'Password@1',
    });
    expect(serverErr.ok).toBe(false);
    expect(serverErr.status).toBe(500);
    expect(serverErr.error).toMatch(/server error/i);

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
      new TypeError('Failed to fetch')
    );

    const netErr = await loginUser({
      identifier: 'buyer@fleet.in',
      password: 'Password@1',
    });
    expect(netErr.ok).toBe(false);
    expect(netErr.status).toBe(0);
    expect(netErr.error).toMatch(/unable to reach/i);
  });

  it('verifies JWT session via GET /api/auth/me', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        user: { id: 'USR-1', role: 'mediator', dashboardRole: 'mediator' },
      }),
    });

    const res = await fetchCurrentUser('jwt.token.abc');
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/auth/me',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt.token.abc',
        }),
      })
    );
    expect(res.ok).toBe(true);
    expect(res.user.dashboardRole).toBe('mediator');
  });

  it('sends POST /api/auth/register with required registration payload and returns user on 201', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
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
          role: 'truck_owner',
          dashboardRole: 'seller',
        },
      }),
    });

    const result = await registerUser({
      fullName: 'Srinivas Transport',
      email: 'srinivas@fleet.in',
      mobile: '9848012345',
      password: 'Password@1',
      confirmPassword: 'Password@1',
      role: 'truck_owner',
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
          role: 'truck_owner',
        }),
      })
    );

    expect(result).toEqual({
      ok: true,
      status: 201,
      message: 'Registration successful! Please sign in.',
      token: null,
      user: {
        id: 'USR-101',
        fullName: 'Srinivas Transport',
        email: 'srinivas@fleet.in',
        mobile: '9848012345',
        role: 'truck_owner',
        dashboardRole: 'seller',
      },
    });
  });

  it('preserves JWT token returned by POST /api/auth/register on 201', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({
        ok: true,
        message: 'Registration successful!',
        token: 'reg.jwt.token',
        user: {
          id: 'USR-202',
          fullName: 'Ravi Kumar',
          email: 'ravi@fleet.in',
          mobile: '9848011122',
          role: 'customer',
          dashboardRole: 'buyer',
        },
      }),
    });

    const reg = await registerUser({
      fullName: 'Ravi Kumar',
      email: 'ravi@fleet.in',
      mobile: '9848011122',
      password: 'Password1',
      confirmPassword: 'Password1',
      role: 'customer',
    });

    expect(reg.ok).toBe(true);
    expect(reg.status).toBe(201);
    expect(reg.token).toBe('reg.jwt.token');
    expect(reg.user.role).toBe('customer');
  });

  it('returns backend validation errors and fieldErrors on 409 / 400 registration responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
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
      role: 'truck_owner',
    });

    expect(result.ok).toBe(false);
    expect(result.status).toBe(409);
    expect(result.error).toMatch(/already registered/i);
    expect(result.fieldErrors.email).toMatch(/already registered/i);
  });

  it('handles 500 server errors and network failures gracefully during registration', async () => {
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
      role: 'customer',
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
      role: 'customer',
    });

    expect(netErr.ok).toBe(false);
    expect(netErr.status).toBe(0);
    expect(netErr.error).toMatch(/unable to reach/i);
  });
});
