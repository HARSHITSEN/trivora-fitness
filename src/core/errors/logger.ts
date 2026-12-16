/**
 * Safe logger. Redacts anything that looks like a credential before it can
 * reach the console or a crash-reporting sink (OWASP MASVS-STORAGE-2).
 */
const SENSITIVE_KEYS = /pass(word)?|token|secret|otp|code|authorization|cookie|pin/i;

export function redact(value: unknown, depth = 0): unknown {
  if (depth > 4 || value === null || value === undefined) return value;
  if (Array.isArray(value)) return value.map((v) => redact(v, depth + 1));
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      out[key] = SENSITIVE_KEYS.test(key) ? '[REDACTED]' : redact(v, depth + 1);
    }
    return out;
  }
  return value;
}

type Sink = (level: 'info' | 'warn' | 'error', message: string, context?: unknown) => void;

let externalSink: Sink | null = null;

/** Register a crash reporter (e.g. Sentry) in Phase 6. */
export function setLogSink(sink: Sink | null) {
  externalSink = sink;
}

function emit(level: 'info' | 'warn' | 'error', message: string, context?: unknown) {
  const safe = context === undefined ? undefined : redact(context);
  if (__DEV__) {
    // eslint-disable-next-line no-console
    console[level === 'info' ? 'log' : level](`[trivora] ${message}`, safe ?? '');
  }
  externalSink?.(level, message, safe);
}

export const logger = {
  info: (message: string, context?: unknown) => emit('info', message, context),
  warn: (message: string, context?: unknown) => emit('warn', message, context),
  error: (message: string, context?: unknown) => emit('error', message, context),
};
