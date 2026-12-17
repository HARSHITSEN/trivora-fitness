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

import { json, mockId, problem } from './http';
import { handleTrainerRoute } from './businessRoutes';
import { handleLibraryRoute } from './fitnessRoutes';
import { getMemberState, handleMemberRoute } from './memberRoutes';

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
  gyms: { gymId: string; gymName: string; branchId: string; branchName: string }[];
  pending: { gymId: string; gymName: string; branchId: string; branchName: string; requestedAt: string } | null;
};

export const MOCK_INVITATION_CODES = ['IRONHOUSE', 'PULSE-ANDHERI'] as const;

const gyms = [
  {
    id: 'gym_ironhouse',
    name: 'Ironhouse Strength Club',
    city: 'Bengaluru',
    tagline: 'Strength training, coached properly.',
    amenities: ['Free weights', 'Olympic lifting', 'Personal training', 'Showers', 'Parking'],
    branches: [
      { id: 'br_indiranagar', name: 'Indiranagar', address: '100 Feet Rd, HAL 2nd Stage', city: 'Bengaluru', openingHours: '5:30 AM – 11:00 PM' },
      { id: 'br_koramangala', name: 'Koramangala', address: '80 Feet Rd, 4th Block', city: 'Bengaluru', openingHours: '6:00 AM – 10:30 PM' },
    ],
  },
  {
    id: 'gym_pulse',
    name: 'Pulse Fitness',
    city: 'Mumbai',
    tagline: 'Train together. Go further.',
    amenities: ['Group classes', 'Cardio zone', 'Steam room', 'Nutrition coaching'],
    branches: [
      { id: 'br_andheri', name: 'Andheri West', address: 'Lokhandwala Complex Rd', city: 'Mumbai', openingHours: '6:00 AM – 10:00 PM' },
      { id: 'br_bandra', name: 'Bandra', address: 'Linking Rd, Bandra West', city: 'Mumbai', openingHours: '6:00 AM – 11:00 PM' },
      { id: 'br_powai', name: 'Powai', address: 'Hiranandani Gardens', city: 'Mumbai', openingHours: '5:00 AM – 10:00 PM' },
    ],
  },
];

const invitations: Record<string, { gymId: string; branchId: string | null }> = {
  IRONHOUSE: { gymId: 'gym_ironhouse', branchId: null },
  'PULSE-ANDHERI': { gymId: 'gym_pulse', branchId: 'br_andheri' },
};

const PENDING_APPROVAL_MS = 20_000;

function gymDetail(g: (typeof gyms)[number]) {
  return { ...g, branchCount: g.branches.length, logoUrl: null };
}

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
      gyms: [],
      pending: null,
    },
  ],
]);

const challenges = new Map<string, { email: string; purpose: string }>();
const resetTokens = new Map<string, string>();
const refreshTokens = new Map<string, string>();
const accessTokens = new Map<string, string>();

const id = mockId;

function maskPhone(phone: string) {
  return `${phone.slice(0, 3)} ••••• ••${phone.slice(-3)}`;
}

function publicUser(u: MockUser) {
  // Simulate the gym approving a request a little while after it was made.
  if (u.pending && Date.now() - Date.parse(u.pending.requestedAt) > PENDING_APPROVAL_MS) {
    const { requestedAt: _requestedAt, ...membership } = u.pending;
    u.gyms = [membership];
    u.pending = null;
  }
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    phoneNumber: u.phoneNumber,
    avatarUrl: null,
    isPhoneVerified: u.verified,
    gyms: u.gyms,
    activeGymId: u.gyms[0]?.gymId ?? null,
    pendingJoinRequest: u.pending
      ? { gymId: u.pending.gymId, gymName: u.pending.gymName, branchName: u.pending.branchName, requestedAt: u.pending.requestedAt }
      : null,
  };
}

function currentUser(req: TransportRequest): MockUser | null {
  const token = req.headers.Authorization?.replace('Bearer ', '') ?? '';
  const email = accessTokens.get(token);
  return email ? (users.get(email) ?? null) : null;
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
        gyms: [],
        pending: null,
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
      const me = currentUser(req);
      if (!me) return problem(401, 'Unauthorized');
      return json(200, publicUser(me));
    }
    case 'POST /gyms/invitations/resolve': {
      if (!currentUser(req)) return problem(401, 'Unauthorized');
      const code = str('code').toUpperCase();
      const inv = invitations[code];
      if (!inv) {
        return problem(404, "We couldn't find that invitation code. Check it with your gym.", 'gyms.invitation_not_found', {
          Code: ["We couldn't find that invitation code. Check it with your gym."],
        });
      }
      const gym = gyms.find((g) => g.id === inv.gymId)!;
      return json(200, { code, gym: gymDetail(gym), branchId: inv.branchId });
    }
    case 'GET /gyms': {
      if (!currentUser(req)) return problem(401, 'Unauthorized');
      const q = decodeURIComponent(/[?&]q=([^&]*)/.exec(req.url)?.[1] ?? '').toLowerCase();
      const results = gyms
        .filter((g) => g.name.toLowerCase().includes(q) || g.city.toLowerCase().includes(q) || g.branches.some((b) => b.name.toLowerCase().includes(q)))
        .map((g) => ({ id: g.id, name: g.name, city: g.city, branchCount: g.branches.length, logoUrl: null }));
      return json(200, results);
    }
    case 'POST /members/me/gym-memberships': {
      const me = currentUser(req);
      if (!me) return problem(401, 'Unauthorized');
      const gym = gyms.find((g) => g.id === str('gymId'));
      const branch = gym?.branches.find((b) => b.id === str('branchId'));
      if (!gym || !branch) return problem(404, 'That gym or branch is no longer available.', 'gyms.not_found');
      const code = str('invitationCode').toUpperCase();
      const membership = { gymId: gym.id, gymName: gym.name, branchId: branch.id, branchName: branch.name };
      if (code) {
        const inv = invitations[code];
        if (!inv || inv.gymId !== gym.id || (inv.branchId && inv.branchId !== branch.id)) {
          return problem(403, 'This invitation is not valid for the selected gym or branch.', 'gyms.invitation_mismatch');
        }
        me.gyms = [membership];
        me.pending = null;
        return json(201, { status: 'active', user: publicUser(me) });
      }
      me.pending = { ...membership, requestedAt: new Date().toISOString() };
      return json(202, { status: 'pendingApproval', user: publicUser(me) });
    }
    default: {
      const member = handleMemberRoute(route, req, body, currentUser(req));
      if (member) return member;
      if (route.startsWith('GET /exercises')) {
        const me = currentUser(req);
        if (!me) return problem(401, 'Unauthorized');
        const library = handleLibraryRoute(route, new URLSearchParams(req.url.split('?')[1] ?? ''), getMemberState(me));
        if (library) return library;
      }
      if (route.startsWith('GET /trainers')) {
        const me = currentUser(req);
        if (!me) return problem(401, 'Unauthorized');
        const state = getMemberState(me);
        if (!state) return problem(403, 'Connect to a gym first.', 'gyms.no_membership');
        const res = handleTrainerRoute(route, new URLSearchParams(req.url.split('?')[1] ?? ''), state, me);
        if (res) return res;
      }
      const detail = /^GET \/gyms\/([^/]+)$/.exec(route);
      if (detail) {
        if (!currentUser(req)) return problem(401, 'Unauthorized');
        const gym = gyms.find((g) => g.id === decodeURIComponent(detail[1]));
        return gym ? json(200, gymDetail(gym)) : problem(404, 'Gym not found.');
      }
      return problem(404, `Mock route not implemented: ${route}`);
    }
  }
}

export const mockTransport: Transport = async (req) => {
  await delay(650, req.signal);
  return handle(req);
};
