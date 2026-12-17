import { router } from 'expo-router';
import { Info, Plus, Scale, Trophy } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { BarChart, LineChart } from '@/components/charts';
import { ErrorState } from '@/components/feedback';
import { TabScreen } from '@/components/layouts/TabScreen';
import { Badge, Button, Card, Divider, IconButton, SectionHeader, SegmentedControl, Skeleton, StatTile, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';
import { formatDate } from '@/utils/date';

import { useProgress } from '../hooks';
import { bmi, type ChartRange, formatSigned, weightChange, withinRange } from '../metrics';

const ranges: { value: ChartRange; label: string }[] = [
  { value: '1m', label: '1M' },
  { value: '3m', label: '3M' },
  { value: '6m', label: '6M' },
  { value: 'all', label: 'All' },
];
const short = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export function ProgressScreen() {
  const { colors, spacing, radii } = useTheme();
  const progress = useProgress();
  const [range, setRange] = useState<ChartRange>('3m');
  const data = progress.data;
  const inRange = data ? withinRange(data.measurements, range) : [];
  const latest = data?.measurements[data.measurements.length - 1];
  const change = weightChange(inRange);
  const bmiValue = bmi(latest?.weightKg, data?.heightCm);
  const kg = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}`;

  return (
    <TabScreen
      eyebrow="Analytics"
      title="Progress"
      refreshing={progress.isRefetching}
      onRefresh={() => progress.refetch()}
      trailing={<IconButton icon={Plus} accessibilityLabel="Add measurement" onPress={() => router.push('/measurements/new')} testID="progress-add" />}>
      {progress.isPending ? (
        <View style={{ gap: spacing.lg }}>
          <Skeleton height={96} radius={radii.md} />
          <Skeleton height={280} radius={radii.lg} />
          <Skeleton height={180} radius={radii.lg} />
        </View>
      ) : progress.isError ? (
        <ErrorState error={progress.error} onRetry={() => progress.refetch()} />
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <StatTile value={String(progress.data.workoutsCompleted)} label="Workouts logged" />
            <StatTile value={latest ? kg(latest.weightKg) : '—'} label="Weight (kg)" caption={change !== null ? formatSigned(change, 'kg') : undefined} />
            {bmiValue !== null ? <StatTile value={String(bmiValue)} label="BMI" /> : null}
          </View>

          <View>
            <SectionHeader title="Body weight" />
            <Card style={{ gap: spacing.md }}>
              {progress.data.measurements.length < 2 ? (
                <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl }}>
                  <Scale size={28} color={colors.textMuted} />
                  <Text variant="bodyStrong" align="center">
                    {progress.data.measurements.length === 0 ? 'No measurements yet' : 'One measurement so far'}
                  </Text>
                  <Text variant="caption" tone="muted" align="center">
                    Add at least two measurements, or ask your trainer to record them, to see a trend.
                  </Text>
                  <Button label="Add Measurement" size="md" fullWidth={false} variant="secondary" onPress={() => router.push('/measurements/new')} />
                </View>
              ) : (
                <>
                  <SegmentedControl accessibilityLabel="Chart range" options={ranges} value={range} onChange={setRange} />
                  {inRange.length >= 2 ? (
                    <LineChart
                      data={inRange.map((m) => ({ label: short(m.recordedOn), value: m.weightKg }))}
                      format={(n) => `${kg(n)} kg`}
                      accessibilityLabel={`Body weight chart, ${inRange.length} measurements from ${kg(inRange[0].weightKg)} to ${kg(inRange[inRange.length - 1].weightKg)} kilograms. The table below lists each value.`}
                    />
                  ) : (
                    <Text variant="body" tone="muted" align="center" style={{ paddingVertical: spacing.xl }}>
                      Fewer than two measurements in this range. Try a longer range.
                    </Text>
                  )}
                </>
              )}
            </Card>
          </View>

          {bmiValue !== null ? (
            <Card tone="outline" style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Info size={18} color={colors.textMuted} style={{ marginTop: 2 }} />
              <Text variant="caption" tone="muted" style={{ flex: 1 }}>
                BMI {bmiValue} uses your latest weight and a height of {progress.data.heightCm} cm. It’s a general screening number, not a diagnosis, and it doesn’t account for muscle mass. Talk to your trainer or a doctor about what’s right for you.
              </Text>
            </Card>
          ) : null}

          <View>
            <SectionHeader title="Workouts per week" />
            <Card style={{ gap: spacing.xs }}>
              <BarChart
                data={progress.data.weeklyWorkouts.map((w, i) => ({
                  key: w.weekStart,
                  label: i % 2 === progress.data.weeklyWorkouts.length % 2 ? '' : short(w.weekStart),
                  value: w.count,
                  a11yLabel: `Week of ${short(w.weekStart)}: ${w.count} workouts`,
                }))}
                highlightIndex={progress.data.weeklyWorkouts.length - 1}
                accessibilityLabel={`Workouts per week for the last ${progress.data.weeklyWorkouts.length} weeks`}
              />
              <Text variant="caption" tone="muted">
                Counts workouts you finished in the app. Tap a bar to see its week.
              </Text>
            </Card>
          </View>

          {progress.data.personalRecords.length > 0 ? (
            <View>
              <SectionHeader title="Personal records" />
              <Card padding="md">
                {progress.data.personalRecords.map((r, i) => (
                  <View key={r.exerciseId}>
                    {i > 0 ? <Divider /> : null}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
                      <Trophy size={20} color={colors.textAccent} />
                      <View style={{ flex: 1 }}>
                        <Text variant="bodyStrong">{r.exerciseName}</Text>
                        <Text variant="caption" tone="muted">
                          {formatDate(`${r.achievedOn}T12:00:00`)}
                        </Text>
                      </View>
                      <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>
                        {kg(r.weightKg)} kg × {r.reps}
                      </Text>
                    </View>
                  </View>
                ))}
              </Card>
            </View>
          ) : null}

          {progress.data.measurements.length > 0 ? (
            <View>
              <SectionHeader title="Measurements" actionLabel="Add" onAction={() => router.push('/measurements/new')} />
              <Card padding="md">
                {[...progress.data.measurements]
                  .reverse()
                  .slice(0, 8)
                  .map((m, i) => (
                    <View key={m.id}>
                      {i > 0 ? <Divider /> : null}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm }}>
                        <View style={{ flex: 1 }}>
                          <Text variant="bodyStrong">{formatDate(`${m.recordedOn}T12:00:00`)}</Text>
                          <Text variant="caption" tone="muted">
                            {[m.bodyFatPct !== null ? `${m.bodyFatPct}% body fat` : null, m.waistCm !== null ? `${m.waistCm} cm waist` : null].filter(Boolean).join(' · ') || 'Weight only'}
                          </Text>
                        </View>
                        <Text variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>
                          {kg(m.weightKg)} kg
                        </Text>
                        <Badge label={m.recordedBy === 'trainer' ? 'Trainer' : 'You'} tone={m.recordedBy === 'trainer' ? 'primary' : 'neutral'} />
                      </View>
                    </View>
                  ))}
              </Card>
            </View>
          ) : null}
        </>
      )}
    </TabScreen>
  );
}
