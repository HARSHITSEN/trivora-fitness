import { loginSchema, otpSchema, registerSchema, resetPasswordSchema } from '@/features/auth/schemas';

const validRegistration = {
  firstName: 'Priya',
  lastName: "D'Souza",
  email: '  Priya@Example.COM ',
  phoneNumber: '+91 98123 45678',
  password: 'Strong@Pass1',
  confirmPassword: 'Strong@Pass1',
  acceptedTerms: true,
};

const messages = (r: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((r.error?.issues ?? []).map((i) => [i.path.join('.'), i.message]));

describe('registerSchema', () => {
  it('accepts and normalises a valid registration', () => {
    const parsed = registerSchema.parse(validRegistration);
    expect(parsed.email).toBe('priya@example.com');
    expect(parsed.phoneNumber).toBe('+919812345678');
  });

  it('enforces password strength', () => {
    const r = registerSchema.safeParse({ ...validRegistration, password: 'weakpass', confirmPassword: 'weakpass' });
    expect(messages(r).password).toMatch(/8\+ characters/);
  });

  it('requires matching passwords and accepted terms', () => {
    const r = registerSchema.safeParse({ ...validRegistration, confirmPassword: 'Other@Pass1', acceptedTerms: false });
    const m = messages(r);
    expect(m.confirmPassword).toBe("Passwords don't match.");
    expect(m.acceptedTerms).toMatch(/accept the Terms/);
  });

  it('rejects invalid phone numbers and names', () => {
    const r = registerSchema.safeParse({ ...validRegistration, phoneNumber: '12345', firstName: '123' });
    const m = messages(r);
    expect(m.phoneNumber).toMatch(/valid mobile number/);
    expect(m.firstName).toMatch(/valid first name/);
  });
});

describe('loginSchema', () => {
  it('requires a valid email and any non-empty password', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: '' }).success).toBe(false);
    expect(loginSchema.parse({ email: 'A@B.co', password: 'x' }).email).toBe('a@b.co');
  });
});

describe('otpSchema', () => {
  it('requires exactly six digits', () => {
    expect(otpSchema.safeParse({ code: '12345' }).success).toBe(false);
    expect(otpSchema.safeParse({ code: '12345a' }).success).toBe(false);
    expect(otpSchema.safeParse({ code: '123456' }).success).toBe(true);
  });
});

describe('resetPasswordSchema', () => {
  it('requires confirmation to match', () => {
    const r = resetPasswordSchema.safeParse({ newPassword: 'Strong@Pass1', confirmPassword: 'Strong@Pass2' });
    expect(messages(r).confirmPassword).toBe("Passwords don't match.");
  });
});
