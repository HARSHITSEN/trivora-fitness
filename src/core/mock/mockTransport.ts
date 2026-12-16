/**
 * In-memory implementation of the auth endpoints for development and demo builds.
 *
 * Enabled only when EXPO_PUBLIC_USE_MOCK_API=true AND (`__DEV__` or
 * EXPO_PUBLIC_APP_VARIANT=preview). Production builds never load it. It exists so
 * designers and QA can walk the auth screens before the ASP.NET API is
 * deployed. It plugs in at the transport layer, so the real API client,
 * refresh logic and error normalisation are still exercised.
 */
import type { Transport, TransportRequest, TransportResponse } from '@/core/api/types';

export const MOCK_OTP_CODE = '246810';
export const MOCK_DEMO_ACCOUNT = { email: 'demo@trivora.fit', password: 'Trivora@2026' };

type MockUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  verified: boolean;
};

const users = new Map<string, MockUser>([
  [
    MOCK_DEMO_ACCOUNT.email,
    {
      id: 'usr_demo',
      firstName: 'Aarav',
      lastName: 'Mehta',
      email: MOCK_DEMO_ACCOUNT.email,
      phoneNumber: '+919876543210',
      password: MOCK_DEMO_ACCOUNT.password,
      verified: true,
    },
  ],
]);

const challenges = new Map<string, { email: string; purpose: string }>();
const resetTokens = new Map<string, string>();
const refreshTokens = new Map<string, string>();
const accessTokens = new Map<string, string>();

let counter = 0;
const id = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}`;

function json(status: number, body?: unknown): TransportResponse {
  const text = body === undefined ? '' : JSON.stringify(body);
  return { status, headers: { get: () => 'application/json' }, text: async () => text };
}

function problem(status: number, detail: string, code?: string, errors?: Record<string, string[]>) {
  return json(status, { status, title: detail, detail, code, errors, traceId: id('trace') });
}

function maskPhone(phone: string) {
  return `${phone.slice(0, 3)} ••••• ••${phone.slice(-3)}`;
}

function publicUser(u: MockUser) {
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    phoneNumber: u.phoneNumber,
    avatarUrl: null,
    isPhoneVerified: u.verified,
    gyms: [],
    activeGymId: null,
  };
}

function issueSession(email: string) {
  const accessToken = id('at');
  const refreshToken = id('rt');
  accessTokens.set(accessToken, email);
  refreshTokens.set(refreshToken, email);
  return {
    accessToken,
    refreshToken,
    accessTokenExpiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
  };
}

function challenge(email: string, purpose: string, phone: string) {
  const verificationId = id('otp');
  challenges.set(verificationId, { email, purpose });
  return { verificationId, destination: maskPhone(phone), resendAfterSeconds: 30, expiresInSeconds: 300 };
}

const delay = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      const err = new Error('Aborted');
      err.name = 'AbortError';
      reject(err);
    });
  });

type Body = Record<string, unknown>;

function handle(req: TransportRequest): TransportResponse {
  const body = (req.body ? JSON.parse(req.body) : {}) as Body;
  const route = `${req.method} ${req.path.split('?')[0]}`;
  const str = (k: string) => String(body[k] ?? '').trim();

  switch (route) {
    case 'POST /auth/login': {
      const user = users.get(str('email').toLowerCase());
      if (!user || user.password !== body.password) {
        return problem(401, 'Email or password is incorrect.', 'auth.invalid_credentials');
      }
      if (!user.verified) {
        return json(200, { status: 'otpRequired', ...challenge(user.email, 'login', user.phoneNumber) });
      }
      return json(200, { status: 'authenticated', session: issueSession(user.email), user: publicUser(user) });
    }
    case 'POST /auth/register': {
      const email = str('email').toLowerCase();
      if (users.has(email)) {
        return problem(409, 'An account with this email already exists.', 'auth.email_taken', {
          Email: ['An account with this email already exists.'],
        });
      }
      const user: MockUser = {
        id: id('usr'),
        firstName: str('firstName'),
        lastName: str('lastName'),
        email,
        phoneNumber: str('phoneNumber'),
        password: String(body.password),
        verified: false,
      };
      users.set(email, user);
      return json(201, challenge(email, 'registration', user.phoneNumber));
    }
    case 'POST /auth/otp/verify': {
      const c = challenges.get(str('verificationId'));
      if (!c) return problem(410, 'This code has expired. Request a new one.', 'otp.expired');
      if (str('code') !== MOCK_OTP_CODE) {
        return problem(400, 'That code is incorrect.', 'otp.invalid', { Code: ['That code is incorrect.'] });
      }
      challenges.delete(str('verificationId'));
      const user = users.get(c.email)!;
      if (c.purpose === 'passwordReset') {
        const resetToken = id('rst');
        resetTokens.set(resetToken, c.email);
        return json(200, { purpose: 'passwordReset', resetToken });
      }
      user.verified = true;
      return json(200, { purpose: c.purpose, session: issueSession(user.email), user: publicUser(user) });
    }
    case 'POST /auth/otp/resend': {
      const c = challenges.get(str('verificationId'));
      if (!c) return problem(410, 'This code has expired. Start again.', 'otp.expired');
      challenges.delete(str('verificationId'));
      return json(200, challenge(c.email, c.purpose, users.get(c.email)!.phoneNumber));
    }
    case 'POST /auth/password/forgot': {
      const user = users.get(str('email').toLowerCase());
      // Real API must not reveal whether the account exists; mimic that.
      if (!user) return json(200, challenge(str('email'), 'passwordReset', '+910000000000'));
      return json(200, challenge(user.email, 'passwordReset', user.phoneNumber));
    }
    case 'POST /auth/password/reset': {
      const email = resetTokens.get(str('resetToken'));
      if (!email) return problem(400, 'This reset link has expired.', 'auth.reset_expired');
      users.get(email)!.password = String(body.newPassword);
      resetTokens.delete(str('resetToken'));
      return json(204);
    }
    case 'POST /auth/refresh': {
      const email = refreshTokens.get(str('refreshToken'));
      if (!email) return problem(401, 'Session expired.', 'auth.refresh_invalid');
      refreshTokens.delete(str('refreshToken')); // rotation: old token is single-use
      return json(200, issueSession(email));
    }
    case 'POST /auth/logout': {
      refreshTokens.delete(str('refreshToken'));
      return json(204);
    }
    case 'GET /auth/me': {
      const token = req.headers.Authorization?.replace('Bearer ', '') ?? '';
      const email = accessTokens.get(token);
      if (!email) return problem(401, 'Unauthorized');
      return json(200, publicUser(users.get(email)!));
    }
    default:
      return problem(404, `Mock route not implemented: ${route}`);
  }
}

export const mockTransport: Transport = async (req) => {
  await delay(650, req.signal);
  return handle(req);
};
