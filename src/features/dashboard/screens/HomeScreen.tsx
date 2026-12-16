import { Building2 } from 'lucide-react-native';
import { View } from 'react-native';

import { ComingSoonPanel } from '@/components/feedback';
import { TabScreen } from '@/components/layouts/TabScreen';
import { Avatar, Text } from '@/components/ui';
import { useAuthStore } from '@/core/auth';
import { useTheme } from '@/core/theme';

import { greetingFor } from '../greeting';

export function HomeScreen() {
  const { spacing } = useTheme();
  const user = useAuthStore((s) => s.user);
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Member';

  return (
    <TabScreen
      eyebrow={greetingFor()}
      title={user?.firstName ?? 'Welcome back'}
      trailing={<Avatar name={fullName} uri={user?.avatarUrl} size={48} />}>
      <View style={{ gap: spacing.xs }}>
        <Text variant="bodyLarge" tone="muted">
          Your membership, today’s workout and activity summary will live here once your account is linked to your gym.
        </Text>
      </View>
      <ComingSoonPanel
        icon={Building2}
        title="Connect your gym"
        description="Gym selection arrives in the next release. You’ll join with an invitation code or by scanning your gym’s QR code."
        highlights={['Membership card with days remaining', 'Today’s workout from your trainer', 'Weekly activity and streaks']}
      />
    </TabScreen>
  );
}
