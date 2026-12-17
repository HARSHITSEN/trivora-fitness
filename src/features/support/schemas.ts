import { z } from 'zod';

import { ticketCategories } from './types';

export const ticketSchema = z.object({
  category: z.enum(ticketCategories),
  subject: z.string().trim().min(4, 'Add a short subject.').max(80, 'Keep the subject under 80 characters.'),
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters).').max(1000, 'Keep it under 1,000 characters.'),
});
export type TicketForm = z.infer<typeof ticketSchema>;
