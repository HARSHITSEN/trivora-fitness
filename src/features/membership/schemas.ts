import { z } from 'zod';

export const freezeSchema = z.object({
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a start date.'),
  days: z.number().int().min(7).max(30),
  reason: z.string().trim().min(3, 'Tell your gym briefly why (e.g. travel, injury).').max(200, 'Keep it under 200 characters.'),
});
export type FreezeForm = z.input<typeof freezeSchema>;
