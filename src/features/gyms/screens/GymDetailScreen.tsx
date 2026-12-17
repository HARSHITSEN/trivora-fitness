import { router, useLocalSearchParams } from 'expo-router';
import { BadgeCheck, Info } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { ErrorState, toast } from '@/components/feedback';
import { FormBanner } from '@/components/forms';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Badge, Button, Skeleton, Text } from '@/components/ui';
import { getErrorMessage } from '@/core/errors';
import { useTheme } from '@/core/theme';

import { BranchOption } from '../components/BranchOption';
import { GymMonogram } from '../components/GymMonogram';
import { useGymDetail, useJoinGym } from '../hooks';

type Params = { gymId: string; code?: string; branchId?: string };

export function GymDetailScreen() {
  const { colors, spacing, radii } = useTheme();
  const { gymId, code, branchId: invitedBranchId } = useLocalSearchParams<Params>();
  const gym = useGymDetail(gymId);
  const join = useJoinGym();
  const [selected, setSelected] = useState<string | null>(invitedBranchId ?? null);
  const [error, setError] = useState<string | null>(null);

  const branchLocked = Boolean(invitedBranchId);
  const branchId = selected ?? (gym.data?.branches.length === 1 ? gym.data.branches[0].id : null);

  const onJoin = async () => {
    if (!gym.data || !branchId) return;
    setError(null);
    try {
      const res = await join.mutateAsync({ gymId: gym.data.id, branchId, invitationCode: code || undefined });
      if (res.status === 'active') {
        toast.success(`Welcome to ${gym.data.name}`, 'Your membership is connected.');
      } else {
        router.replace('/gym-setup/pending');
      }
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  if (gym.isPending) {
    return (
      <AuthLayout title="Loading gym…">
        <Skeleton height={64} width={64} radius={14} />
        <Skeleton height={20} width="70%" />
        <Skeleton height={88} radius={14} />
        <Skeleton height={88} radius={14} />
      </AuthLayout>
    );
  }
  if (gym.isError) {
    return (
      <AuthLayout title="Gym unavailable">
        <ErrorState error={gym.error} onRetry={() => gym.refetch()} />
      </AuthLayout>
    );
  }

  const g = gym.data;
  return (
    <AuthLayout
      eyebrow={code ? 'Invitation' : 'Join request'}
      title={g.name}
      subtitle={g.tagline ?? undefined}
      footer={
        <Button
          label={code ? `Join ${g.name}` : 'Send Join Request'}
          onPress={onJoin}
          loading={join.isPending}
          disabled={!branchId}
          accessibilityHint={branchId ? undefined : 'Choose a branch first'}
          testID="gym-join-submit"
        />
      }>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <GymMonogram name={g.name} size={64} />
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text variant="bodyStrong">{g.city}</Text>
          <Text variant="caption" tone="muted">
            {g.branches.length} {g.branches.length === 1 ? 'branch' : 'branches'}
          </Text>
        </View>
      </View>

      {g.amenities.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          {g.amenities.map((a) => (
            <Badge key={a} label={a} />
          ))}
        </View>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          gap: spacing.sm,
          padding: spacing.md,
          borderRadius: radii.md,
          backgroundColor: code ? colors.successSoft : colors.elevated,
        }}>
        {code ? <BadgeCheck size={18} color={colors.success} /> : <Info size={18} color={colors.textMuted} />}
        <Text variant="caption" style={{ flex: 1 }}>
          {code
            ? `Invitation ${code} is valid. You'll be connected as soon as you join.`
            : `${g.name} will review your request. You'll get access once they approve it.`}
        </Text>
      </View>

      <View style={{ gap: spacing.sm }} accessibilityRole="radiogroup" accessibilityLabel="Choose your branch">
        <Text variant="label" tone="muted">
          {branchLocked ? 'Your branch' : 'Choose your branch'}
        </Text>
        {g.branches.map((b) => (
          <BranchOption
            key={b.id}
            branch={b}
            selected={branchId === b.id}
            disabled={branchLocked && b.id !== invitedBranchId}
            onSelect={() => setSelected(b.id)}
          />
        ))}
      </View>
      <FormBanner message={error} />
    </AuthLayout>
  );
}
