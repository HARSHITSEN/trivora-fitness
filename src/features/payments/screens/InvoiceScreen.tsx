import * as Linking from 'expo-linking';
import { useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { CreditCard, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ErrorState, toast } from '@/components/feedback';
import { FormBanner } from '@/components/forms';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Badge, Button, Card, Divider, Skeleton, Text } from '@/components/ui';
import { env } from '@/core/config/env';
import { getErrorMessage } from '@/core/errors/AppError';
import { useTheme } from '@/core/theme';
import { haptics } from '@/services/haptics';
import { formatDate, formatMoney } from '@/utils/date';

import { useInvoice, useStartPayment } from '../hooks';
import { invoiceStatusLabel, invoiceStatusTone, isSafeCheckoutUrl } from '../status';

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.xs, gap: spacing.md }}>
      <Text variant={strong ? 'bodyStrong' : 'body'} tone={strong ? 'default' : 'muted'} style={{ flex: 1 }}>
        {label}
      </Text>
      <Text variant={strong ? 'subheading' : 'bodyStrong'} style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
    </View>
  );
}

export function InvoiceScreen() {
  const { invoiceId = '' } = useLocalSearchParams<{ invoiceId: string }>();
  const { colors, spacing, radii } = useTheme();
  const invoice = useInvoice(invoiceId);
  const pay = useStartPayment();
  const [error, setError] = useState<string | null>(null);

  const onPay = async () => {
    setError(null);
    try {
      const returnUrl = Linking.createURL('payments/return');
      const session = await pay.mutateAsync({ id: invoiceId, returnUrl });
      if (isSafeCheckoutUrl(session.checkoutUrl)) {
        // The provider's hosted page handles card/UPI details; the app never sees them.
        await WebBrowser.openAuthSessionAsync(session.checkoutUrl, returnUrl);
        await invoice.refetch();
      } else if (session.status === 'paid') {
        haptics.success();
        toast.success('Payment recorded', env.useMockApi ? 'Demo data: no money was charged.' : undefined);
      } else {
        setError('Online payment isn’t set up for your gym yet. You can pay at the front desk.');
      }
    } catch (e) {
      haptics.error();
      setError(getErrorMessage(e));
    }
  };

  const inv = invoice.data;
  const payable = inv && (inv.status === 'due' || inv.status === 'overdue');
  return (
    <DetailLayout
      title={inv ? inv.number : 'Invoice'}
      eyebrow="Invoice"
      fallbackHref="/payments"
      refreshing={invoice.isRefetching}
      onRefresh={() => invoice.refetch()}
      footer={payable ? <Button label={`Pay ${formatMoney(inv.amountMinor, inv.currency)}`} leadingIcon={CreditCard} loading={pay.isPending} onPress={onPay} testID="invoice-pay" /> : undefined}>
      {invoice.isPending ? (
        <Skeleton height={320} radius={radii.lg} />
      ) : invoice.isError ? (
        <ErrorState error={invoice.error} onRetry={() => invoice.refetch()} />
      ) : (
        <>
          <FormBanner message={error} />
          <Card style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text variant="label" tone="muted">
                {invoice.data.gymName}
              </Text>
              <Badge label={invoiceStatusLabel[invoice.data.status]} tone={invoiceStatusTone[invoice.data.status]} />
            </View>
            <Text variant="display" style={{ fontVariant: ['tabular-nums'] }}>
              {formatMoney(invoice.data.amountMinor, invoice.data.currency)}
            </Text>
            <Text variant="caption" tone="muted">
              {invoice.data.status === 'paid' && invoice.data.paidAt
                ? `Paid ${formatDate(invoice.data.paidAt)}${invoice.data.paymentMethod ? ` · ${invoice.data.paymentMethod}` : ''}`
                : `Due ${formatDate(`${invoice.data.dueDate}T12:00:00`)}`}
            </Text>
          </Card>
          <Card style={{ gap: 0 }}>
            {invoice.data.lines.map((l) => (
              <Line key={l.description} label={l.description} value={formatMoney(l.amountMinor, invoice.data.currency)} />
            ))}
            <Line label="Tax (GST)" value={formatMoney(invoice.data.taxMinor, invoice.data.currency)} />
            <Divider />
            <Line label="Total" value={formatMoney(invoice.data.amountMinor, invoice.data.currency)} strong />
          </Card>
          <Card tone="outline" style={{ gap: spacing.xxs }}>
            <Text variant="caption" tone="muted">
              Issued {formatDate(invoice.data.issuedAt)} · {invoice.data.branchName}
            </Text>
            {invoice.data.taxId ? (
              <Text variant="caption" tone="muted">
                GSTIN {invoice.data.taxId}
              </Text>
            ) : null}
          </Card>
          {payable ? (
            <View style={{ flexDirection: 'row', gap: spacing.xs, alignItems: 'center' }}>
              <ShieldCheck size={16} color={colors.textMuted} />
              <Text variant="caption" tone="muted" style={{ flex: 1 }}>
                You’ll pay on your gym’s secure payment page. Trivora never stores card details.
              </Text>
            </View>
          ) : null}
        </>
      )}
    </DetailLayout>
  );
}
