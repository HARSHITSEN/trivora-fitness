import { LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { TabScreen } from '@/components/layouts/TabScreen';
import { Avatar, Button, Card, Divider, SegmentedControl, Text } from '@/components/ui';
import { useAuthStore } from '@/core/auth';
import { useTheme } from '@/core/theme';
import { type ThemePreference, usePreferencesStore } from '@/store/preferencesStore';

const themeOptions: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

function Row({ label, value }: { label: string; value: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm, gap: spacing.md }}>
      <Text variant="body" tone="muted">
        {label}
      </Text>
      <Text variant="bodyStrong" style={{ flexShrink: 1 }} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export function ProfileScreen() {
  const { spacing } = useTheme();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const themePreference = usePreferencesStore((s) => s.themePreference);
  const setThemePreference = usePreferencesStore((s) => s.setThemePreference);
  const [signingOut, setSigningOut] = useState(false);
  const fullName = user ? `${user.firstName} ${user.lastName}` : 'Member';

  return (
    <TabScreen eyebrow="Account" title="Profile">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Avatar name={fullName} uri={user?.avatarUrl} size={72} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="heading">{fullName}</Text>
          {user?.email ? (
            <Text variant="body" tone="muted" numberOfLines={1}>
              {user.email}
            </Text>
          ) : null}
        </View>
      </View>

      <Card style={{ gap: spacing.xxs }}>
        <Text variant="label" tone="muted" style={{ marginBottom: spacing.xs }}>
          Personal information
        </Text>
        <Row label="Mobile" value={user?.phoneNumber ?? 'Not added'} />
        <Divider />
        <Row label="Gym" value={user?.gyms[0]?.gymName ?? 'Not connected yet'} />
      </Card>

      <View style={{ gap: spacing.sm }}>
        <Text variant="label" tone="muted">
          Appearance
        </Text>
        <SegmentedControl
          accessibilityLabel="Theme"
          options={themeOptions}
          value={themePreference}
          onChange={setThemePreference}
        />
      </View>

      <Button
        label="Sign Out"
        variant="danger"
        leadingIcon={LogOut}
        loading={signingOut}
        onPress={async () => {
          setSigningOut(true);
          await signOut();
        }}
        testID="profile-sign-out"
      />
    </TabScreen>
  );
}
