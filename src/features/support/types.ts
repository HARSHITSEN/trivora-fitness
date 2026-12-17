export const ticketCategories = ['membership', 'billing', 'trainer', 'app', 'other'] as const;
export type TicketCategory = (typeof ticketCategories)[number];
export const ticketCategoryLabel: Record<TicketCategory, string> = { membership: 'Membership', billing: 'Billing', trainer: 'Trainer', app: 'App issue', other: 'Other' };

export type SupportInfo = {
  gymName: string;
  branchName: string;
  phone: string | null;
  email: string | null;
  hours: string | null;
  faqs: { id: string; question: string; answer: string }[];
};

export type TicketStatus = 'open' | 'inProgress' | 'resolved';

export type Ticket = {
  id: string;
  number: string;
  category: TicketCategory;
  subject: string;
  message: string;
  status: TicketStatus;
  createdAt: string;
  lastReply: { from: string; body: string; at: string } | null;
};

export type NewTicket = { category: TicketCategory; subject: string; message: string };
