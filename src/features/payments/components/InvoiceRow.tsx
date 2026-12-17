import { ChevronRight, ReceiptText } from 'lucide-react-native';
import { View } from 'react-native';

import { Badge, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDate, formatMoney } from '@/utils/date';

import { invoiceStatusLabel, invoiceStatusTone } from '../status';
import type { InvoiceSummary } from '../types';

export function InvoiceRow({ invoice, onPress }: { invoice: InvoiceSummary; onPress: () => void }) {
  const { colors, spacing, radii } = useTheme();
  const amount = formatMoney(invoice.amountMinor, invoice.currency);
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${invoice.description}, ${amount}, ${invoiceStatusLabel[invoice.status]}, invoice ${invoice.number}`}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
      <View style={{ width: 44, height: 44, borderRadius: radii.md, backgroundColor: colors.elevated, alignItems: 'center', justifyContent: 'center' }}>
        <ReceiptText size={20} color={colors.textMuted} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {invoice.description}
        </Text>
        <Text variant="caption" tone="muted">
          {invoice.number} · {invoice.status === 'paid' && invoice.paidAt ? `Paid ${formatDate(invoice.paidAt)}` : `Due ${formatDate(`${invoice.dueDate}T12:00:00`)}`}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: spacing.xxs }}>
        <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>
          {amount}
        </Text>
        <Badge label={invoiceStatusLabel[invoice.status]} tone={invoiceStatusTone[invoice.status]} />
      </View>
      <ChevronRight size={18} color={colors.textMuted} />
    </PressableScale>
  );
}
