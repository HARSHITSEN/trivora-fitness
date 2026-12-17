export type InvoiceStatus = 'paid' | 'due' | 'overdue' | 'void';

export type InvoiceSummary = {
  id: string;
  number: string;
  description: string;
  amountMinor: number;
  currency: string;
  status: InvoiceStatus;
  issuedAt: string;
  dueDate: string;
  paidAt: string | null;
};

export type Invoice = InvoiceSummary & {
  gymName: string;
  branchName: string;
  lines: { description: string; amountMinor: number }[];
  taxMinor: number;
  paymentMethod: string | null;
  /** Gym's tax registration, printed on the invoice when present. */
  taxId: string | null;
};

export type PaymentSession = {
  /** Hosted checkout page from the payment provider (https). Null when the gym takes payment at the desk. */
  checkoutUrl: string | null;
  status: 'pending' | 'paid';
};
