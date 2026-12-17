import { router } from 'expo-router';
import { ReceiptText } from 'lucide-react-native';
import { View } from 'react-native';

import { EmptyState, ErrorState } from '@/components/feedback';
import { DetailLayout } from '@/components/layouts/DetailLayout';
import { Card, Divider, SectionHeader, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatMoney } from '@/utils/date';

import { InvoiceRow } from '../components/InvoiceRow';
import { useInvoices } from '../hooks';

export function PaymentsScreen() {
  const { spacing, radii } = useTheme();
  const invoices = useInvoices();
  const outstanding = (invoices.data ?? []).filter((i) => i.status === 'due' || i.status === 'overdue');
  const currency = outstanding[0]?.currency;
  const owed = outstanding.reduce((n, i) => n + i.amountMinor, 0);

  return (
    <DetailLayout title="Payments" eyebrow="Invoices" fallbackHref="/profile" refreshing={invoices.isRefetching} onRefresh={() => invoices.refetch()}>
      {invoices.isPending ? (
        <Skeleton height={240} radius={radii.lg} />
      ) : invoices.isError ? (
        <ErrorState error={invoices.error} onRetry={() => invoices.refetch()} />
      ) : invoices.data.length === 0 ? (
        <EmptyState icon={ReceiptText} title="No invoices yet" message="Invoices from your gym will appear here." />
      ) : (
        <>
          <Card style={{ gap: spacing.xxs }}>
            <Text variant="label" tone="muted">
              Outstanding
            </Text>
            <Text variant="display" style={{ fontVariant: ['tabular-nums'] }}>
              {currency ? formatMoney(owed, currency) : 'Nothing due'}
            </Text>
            <Text variant="caption" tone="muted">
              {outstanding.length > 0 ? `${outstanding.length} unpaid ${outstanding.length === 1 ? 'invoice' : 'invoices'}` : 'You’re all paid up.'}
            </Text>
          </Card>
          <View>
            <SectionHeader title="All invoices" />
            <Card padding="md">
              {invoices.data.map((inv, i) => (
                <View key={inv.id}>
                  {i > 0 ? <Divider /> : null}
                  <InvoiceRow invoice={inv} onPress={() => router.push({ pathname: '/payments/[invoiceId]', params: { invoiceId: inv.id } })} />
                </View>
              ))}
            </Card>
          </View>
        </>
      )}
    </DetailLayout>
  );
}
