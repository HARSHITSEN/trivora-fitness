import { AppError, getErrorMessage } from '@/core/errors';

import { errorFromException, errorFromResponse } from '../normalizeError';

describe('errorFromResponse', () => {
  it('maps ASP.NET ValidationProblemDetails to camelCase field errors', () => {
    const err = errorFromResponse(400, {
      title: 'One or more validation errors occurred.',
      status: 400,
      traceId: '00-abc',
      errors: { Email: ['Email is taken.'], 'Address.PostCode': ['Required'] },
    });
    expect(err.kind).toBe('validation');
    expect(err.fieldErrors).toEqual({ email: ['Email is taken.'], 'address.postCode': ['Required'] });
    expect(err.message).toBe('Email is taken.');
    expect(err.traceId).toBe('00-abc');
  });

  it.each([
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'notFound'],
    [409, 'conflict'],
    [429, 'rateLimited'],
    [503, 'server'],
  ])('maps %i to %s', (status, kind) => {
    expect(errorFromResponse(status, undefined).kind).toBe(kind);
  });

  it('prefers problem detail and keeps the machine code', () => {
    const err = errorFromResponse(401, { detail: 'Email or password is incorrect.', code: 'auth.invalid_credentials' });
    expect(err.message).toBe('Email or password is incorrect.');
    expect(err.code).toBe('auth.invalid_credentials');
  });
});

describe('errorFromException', () => {
  it('distinguishes timeouts, cancellation and network failures', () => {
    const abort = Object.assign(new Error('aborted'), { name: 'AbortError' });
    expect(errorFromException(abort, true).kind).toBe('timeout');
    expect(errorFromException(abort, false).kind).toBe('cancelled');
    expect(errorFromException(new TypeError('Network request failed'), false).kind).toBe('network');
  });
});

describe('getErrorMessage', () => {
  it('never leaks raw server messages for server errors', () => {
    const err = new AppError({ kind: 'server', message: 'NullReferenceException at Foo.cs:42' });
    expect(getErrorMessage(err)).not.toContain('NullReference');
  });
});
