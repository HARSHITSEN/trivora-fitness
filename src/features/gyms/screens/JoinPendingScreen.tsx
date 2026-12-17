import { Redirect } from 'expo-router';
import { Hourglass } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { toast } from '@/components/feedback';
import { FormBanner } from '@/components/forms';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button, Card, Text } from '@/components/ui';
import { useAuthStore } from '@/core/auth';
import { getErrorMessage } from '@/core/errors';
import { useTheme } from '@/core/theme';

import { SignOutLink } from '../components/SignOutLink';

function formatRequested(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export function JoinPendingScreen() {
  const { colors, spacing, radii } = useTheme();
  const pending = useAuthStore((s) => s.user?.pendingJoinRequest ?? null);
  const refreshUser = useAuthStore((s) => s.refreshUser);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!pending) return <Redirect href="/gym-setup" />;

  const check = async () => {
    setChecking(true);
    setError(null);
    try {
      const user = await refreshUser();
      if (user.gyms.length > 0) toast.success('Request approved', `Welcome to ${user.gyms[0].gymName}.`);
      else toast.info('Still waiting', 'Your gym hasn’t responded yet.');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setChecking(false);
    }
  };

  return (
    <AuthLayout
      showBack={false}
      headerRight={<SignOutLink />}
      eyebrow="Request sent"
      title="Waiting for approval"
      subtitle="Your gym will confirm your membership. This usually happens at the front desk or within a day."
      footer={<Button label="Check Status" onPress={check} loading={checking} testID="gym-pending-check" />}>
      <Card style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
          <View style={{ width: 48, height: 48, borderRadius: radii.md, backgroundColor: colors.warningSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Hourglass size={22} color={colors.warning} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="bodyStrong">{pending.gymName}</Text>
            <Text variant="caption" tone="muted">
              {pending.branchName} branch
            </Text>
          </View>
        </View>
        <Text variant="caption" tone="muted">
          Requested {formatRequested(pending.requestedAt)}
        </Text>
      </Card>
      <FormBanner message={error} />
    </AuthLayout>
  );
}
