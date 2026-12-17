import { Check } from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale, Stepper, Text } from '@/components/ui';
import { touchTarget, useTheme } from '@/core/theme';

import type { SetLog } from '../draft';
import { formatWeight } from '../format';
import type { PlannedSet } from '../types';

export function SetRow({ index, planned, log, onChange, onToggle }: { index: number; planned: PlannedSet; log: SetLog; onChange: (patch: Partial<Omit<SetLog, 'done'>>) => void; onToggle: () => void }) {
  const { colors, spacing, radii } = useTheme();
  const bodyweight = planned.weightKg === null;
  return (
    <View
      style={{
        gap: spacing.sm,
        padding: spacing.sm,
        borderRadius: radii.md,
        borderWidth: 1,
        borderColor: log.done ? colors.primary : colors.border,
        backgroundColor: log.done ? colors.primarySoft : colors.surface,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="bodyStrong">Set {index + 1}</Text>
        <Text variant="caption" tone="muted">
          Target {planned.reps} reps · {formatWeight(planned.weightKg)}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs }}>
        <View style={{ gap: 2 }}>
          <Text variant="caption" tone="muted" style={{ fontSize: 12 }}>
            Reps
          </Text>
          <Stepper label={`Set ${index + 1} reps`} value={log.reps} onChange={(reps) => onChange({ reps })} step={1} min={0} max={100} testID={`set-${index}-reps`} />
        </View>
        {bodyweight ? null : (
          <View style={{ gap: 2 }}>
            <Text variant="caption" tone="muted" style={{ fontSize: 12 }}>
              Weight (kg)
            </Text>
            <Stepper label={`Set ${index + 1} weight in kilograms`} value={log.weightKg} onChange={(weightKg) => onChange({ weightKg })} step={2.5} min={0} max={500} testID={`set-${index}-weight`} />
          </View>
        )}
        <View style={{ flex: 1 }} />
        <PressableScale
          accessibilityRole="checkbox"
          accessibilityState={{ checked: log.done }}
          accessibilityLabel={`Set ${index + 1} done`}
          accessibilityHint={log.done ? 'Marks the set as not done' : 'Logs this set and starts the rest timer'}
          onPress={onToggle}
          testID={`set-${index}-done`}
          style={{
            width: touchTarget,
            height: touchTarget,
            borderRadius: radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: log.done ? colors.primary : colors.elevated,
            borderWidth: log.done ? 0 : 1.5,
            borderColor: colors.borderStrong,
          }}>
          <Check size={22} color={log.done ? colors.onPrimary : colors.textMuted} strokeWidth={2.6} />
        </PressableScale>
      </View>
    </View>
  );
}
