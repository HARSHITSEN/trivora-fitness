import { selectNeedsGymSetup, type AuthUser } from '@/core/auth';

import { invitationCodeSchema, parseGymQrPayload } from '../invitationCode';

const baseUser: AuthUser = {
  id: 'u1',
  firstName: 'A',
  lastName: 'B',
  email: 'a@b.co',
  isPhoneVerified: true,
  gyms: [],
};

describe('parseGymQrPayload', () => {
  it.each([
    ['trivora://join?code=ironhouse', 'IRONHOUSE'],
    ['trivora://join?ref=x&code=PULSE-ANDHERI&utm=1', 'PULSE-ANDHERI'],
    ['https://trivora.app/join/abc123', 'ABC123'],
    ['https://trivora.app/join?code=abc123', 'ABC123'],
    ['  IRONHOUSE ', 'IRONHOUSE'],
  ])('reads %s', (raw, expected) => {
    expect(parseGymQrPayload(raw)).toBe(expected);
  });

  it.each(['', 'hello world', 'http://evil.example/join/ABC123', 'https://x.y/other/ABC123', 'AB'])('rejects %p', (raw) => {
    expect(parseGymQrPayload(raw)).toBeNull();
  });
});

describe('invitationCodeSchema', () => {
  it('normalises case and spaces', () => {
    expect(invitationCodeSchema.parse({ code: ' iron house ' }).code).toBe('IRONHOUSE');
  });
  it('rejects invalid codes', () => {
    expect(invitationCodeSchema.safeParse({ code: '' }).success).toBe(false);
    expect(invitationCodeSchema.safeParse({ code: 'a$b!' }).success).toBe(false);
  });
});

describe('selectNeedsGymSetup', () => {
  it('requires setup only for a known member without gyms', () => {
    expect(selectNeedsGymSetup({ user: null })).toBe(false);
    expect(selectNeedsGymSetup({ user: baseUser })).toBe(true);
    expect(
      selectNeedsGymSetup({ user: { ...baseUser, gyms: [{ gymId: 'g', gymName: 'G', branchId: 'b', branchName: 'B' }] } }),
    ).toBe(false);
  });
});
