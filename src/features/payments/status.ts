import type { BadgeTone } from '@/components/ui';

import type { InvoiceStatus } from './types';

export const invoiceStatusLabel: Record<InvoiceStatus, string> = { paid: 'Paid', due: 'Due', overdue: 'Overdue', void: 'Void' };
export const invoiceStatusTone: Record<InvoiceStatus, BadgeTone> = { paid: 'success', due: 'warning', overdue: 'error', void: 'neutral' };

/** Only https checkout pages from the server are opened. */
export function isSafeCheckoutUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}
