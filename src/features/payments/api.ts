import { apiClient } from '@/core/api/client';

import type { Invoice, InvoiceSummary, PaymentSession } from './types';

export const paymentsApi = {
  invoices: (signal?: AbortSignal) => apiClient.get<InvoiceSummary[]>('/members/me/invoices', { signal }),
  invoice: (id: string, signal?: AbortSignal) => apiClient.get<Invoice>(`/members/me/invoices/${encodeURIComponent(id)}`, { signal }),
  /** The server creates the provider checkout; amounts are never sent from the device. */
  startPayment: (id: string, returnUrl: string) => apiClient.post<PaymentSession>(`/members/me/invoices/${encodeURIComponent(id)}/payment-sessions`, { returnUrl }),
};
