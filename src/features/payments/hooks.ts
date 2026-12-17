import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { paymentsApi } from './api';

export const paymentKeys = {
  list: ['payments', 'invoices'] as const,
  detail: (id: string) => ['payments', 'invoice', id] as const,
};

export function useInvoices() {
  return useQuery({ queryKey: paymentKeys.list, queryFn: ({ signal }) => paymentsApi.invoices(signal) });
}

export function useInvoice(id: string) {
  return useQuery({ queryKey: paymentKeys.detail(id), queryFn: ({ signal }) => paymentsApi.invoice(id, signal), enabled: !!id });
}

export function useStartPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, returnUrl }: { id: string; returnUrl: string }) => paymentsApi.startPayment(id, returnUrl),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: ['payments'] });
      void qc.invalidateQueries({ queryKey: ['membership'] });
    },
  });
}
