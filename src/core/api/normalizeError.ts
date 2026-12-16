import { AppError, type AppErrorKind, type FieldErrors } from '@/core/errors';

import type { ProblemDetails } from './types';

function kindFromStatus(status: number): AppErrorKind {
  if (status === 400 || status === 422) return 'validation';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'notFound';
  if (status === 409) return 'conflict';
  if (status === 429) return 'rateLimited';
  if (status >= 500) return 'server';
  return 'unknown';
}

/** ASP.NET returns PascalCase keys ("Email"); forms use camelCase ("email"). */
function camelCaseFieldErrors(errors?: Record<string, string[]>): FieldErrors | undefined {
  if (!errors) return undefined;
  const out: FieldErrors = {};
  for (const [key, messages] of Object.entries(errors)) {
    const normalised = key
      .split('.')
      .map((part) => (part ? part[0].toLowerCase() + part.slice(1) : part))
      .join('.');
    out[normalised] = messages;
  }
  return out;
}

export function errorFromResponse(status: number, body: unknown): AppError {
  const problem = (body && typeof body === 'object' ? body : {}) as ProblemDetails;
  const fieldErrors = camelCaseFieldErrors(problem.errors);
  const firstFieldMessage = fieldErrors ? Object.values(fieldErrors)[0]?.[0] : undefined;

  return new AppError({
    kind: kindFromStatus(status),
    status,
    code: problem.code,
    traceId: problem.traceId,
    fieldErrors,
    message: problem.detail ?? firstFieldMessage ?? problem.title ?? `Request failed (${status})`,
  });
}

export function errorFromException(error: unknown, timedOut: boolean): AppError {
  if (error instanceof AppError) return error;
  if (timedOut) return new AppError({ kind: 'timeout', message: 'Request timed out' });
  if (error instanceof Error && error.name === 'AbortError') {
    return new AppError({ kind: 'cancelled', message: 'Request cancelled' });
  }
  return new AppError({ kind: 'network', message: 'Network request failed' });
}
