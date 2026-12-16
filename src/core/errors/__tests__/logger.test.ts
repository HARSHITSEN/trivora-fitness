import { redact } from '../logger';

describe('redact', () => {
  it('removes credentials at any depth', () => {
    expect(
      redact({ email: 'a@b.c', password: 'x', nested: { refreshToken: 'y', list: [{ otp: '1' }] }, Authorization: 'Bearer z' }),
    ).toEqual({
      email: 'a@b.c',
      password: '[REDACTED]',
      nested: { refreshToken: '[REDACTED]', list: [{ otp: '[REDACTED]' }] },
      Authorization: '[REDACTED]',
    });
  });
});
