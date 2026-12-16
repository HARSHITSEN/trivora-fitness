export type AppErrorKind =
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'validation'
  | 'conflict'
  | 'rateLimited'
  | 'server'
  | 'unknown';

export type FieldErrors = Record<string, string[]>;

/**
 * The single error type surfaced to UI code. Every failure from the API layer
 * is normalised into an AppError so screens can render consistent states.
 */
export class AppError extends Error {
  readonly kind: AppErrorKind;
  readonly status?: number;
  readonly code?: string;
  readonly fieldErrors?: FieldErrors;
  readonly traceId?: string;

  constructor(params: {
    kind: AppErrorKind;
    message: string;
    status?: number;
    code?: string;
    fieldErrors?: FieldErrors;
    traceId?: string;
  }) {
    super(params.message);
    this.name = 'AppError';
    this.kind = params.kind;
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors;
    this.traceId = params.traceId;
  }

  get isRetryable(): boolean {
    return this.kind === 'network' || this.kind === 'timeout' || this.kind === 'server';
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

const friendlyMessages: Record<AppErrorKind, string> = {
  network: "You're offline or the connection dropped. Check your internet and try again.",
  timeout: 'The server took too long to respond. Please try again.',
  cancelled: 'The request was cancelled.',
  unauthorized: 'Your session has expired. Please sign in again.',
  forbidden: "You don't have permission to do that.",
  notFound: "We couldn't find what you were looking for.",
  validation: 'Some details need attention.',
  conflict: 'That conflicts with existing information.',
  rateLimited: 'Too many attempts. Please wait a moment and try again.',
  server: 'Something went wrong on our side. Please try again shortly.',
  unknown: 'Something unexpected happened. Please try again.',
};

/** Returns a message safe to show to members. Never exposes stack traces. */
export function getErrorMessage(error: unknown): string {
  if (isAppError(error)) {
    if (error.kind === 'validation' || error.kind === 'conflict' || error.kind === 'unauthorized') {
      return error.message || friendlyMessages[error.kind];
    }
    return friendlyMessages[error.kind];
  }
  return friendlyMessages.unknown;
}
