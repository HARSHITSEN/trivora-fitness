import { z } from 'zod';

/** Invitation codes are 4–24 letters, digits or dashes, case-insensitive. */
export const invitationCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Enter your invitation code.')
    .transform((v) => v.toUpperCase().replace(/\s+/g, ''))
    .pipe(z.string().regex(/^[A-Z0-9-]{4,24}$/, 'Codes use 4–24 letters, numbers or dashes.')),
});

export type InvitationCodeForm = z.input<typeof invitationCodeSchema>;

/**
 * Extracts an invitation code from a scanned QR payload. Accepts
 * `trivora://join?code=X`, `https://<host>/join/X`, `https://<host>/join?code=X`
 * or a bare code. Returns null for anything else.
 */
export function parseGymQrPayload(raw: string): string | null {
  const value = raw.trim();
  const viaQuery = /^(?:trivora:\/\/|https:\/\/[^/\s]+\/)join\?(?:.*&)?code=([A-Za-z0-9-]{4,24})(?:&.*)?$/.exec(value);
  if (viaQuery) return viaQuery[1].toUpperCase();
  const viaPath = /^https:\/\/[^/\s]+\/join\/([A-Za-z0-9-]{4,24})\/?$/.exec(value);
  if (viaPath) return viaPath[1].toUpperCase();
  if (/^[A-Za-z0-9-]{4,24}$/.test(value)) return value.toUpperCase();
  return null;
}
