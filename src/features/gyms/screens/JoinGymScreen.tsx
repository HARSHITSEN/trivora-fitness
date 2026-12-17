import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, router } from 'expo-router';
import { KeyRound, ScanQrCode, Search } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';

import { FormBanner, FormTextField } from '@/components/forms';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button, Divider, Text } from '@/components/ui';
import { useAuthStore } from '@/core/auth';
import { env } from '@/core/config/env';
import { useTheme } from '@/core/theme';
import { applyServerErrors } from '@/features/auth/applyServerErrors';

import { OptionRow } from '../components/OptionRow';
import { SignOutLink } from '../components/SignOutLink';
import { useResolveInvitation } from '../hooks';
import { type InvitationCodeForm, invitationCodeSchema } from '../invitationCode';

export function JoinGymScreen() {
  const { spacing } = useTheme();
  const user = useAuthStore((s) => s.user);
  const [formError, setFormError] = useState<string | null>(null);
  const resolve = useResolveInvitation();
  const { control, handleSubmit, setError } = useForm<InvitationCodeForm>({
    resolver: zodResolver(invitationCodeSchema),
    defaultValues: { code: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { code } = invitationCodeSchema.parse(values);
      const preview = await resolve.mutateAsync(code);
      router.push({
        pathname: '/gym-setup/[gymId]',
        params: { gymId: preview.gym.id, code: preview.code, ...(preview.branchId ? { branchId: preview.branchId } : {}) },
      });
    } catch (error) {
      setFormError(applyServerErrors(error, setError, ['code']));
    }
  });

  if (user?.pendingJoinRequest) return <Redirect href="/gym-setup/pending" />;

  return (
    <AuthLayout
      showBack={false}
      headerRight={<SignOutLink />}
      eyebrow="Final step"
      title="Connect your gym"
      subtitle="Join with the invitation code from your gym, or scan the QR code at the front desk.">
      <FormBanner message={formError} />
      {env.useMockApi ? (
        <Text variant="caption" tone="muted">
          Demo codes: IRONHOUSE or PULSE-ANDHERI
        </Text>
      ) : null}
      <FormTextField
        control={control}
        name="code"
        label="Invitation code"
        placeholder="e.g. IRONHOUSE"
        leadingIcon={KeyRound}
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="go"
        onSubmitEditing={() => onSubmit()}
        testID="gym-invite-code"
      />
      <Button label="Continue" onPress={onSubmit} loading={resolve.isPending} testID="gym-invite-submit" />

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.xs }}>
        <View style={{ flex: 1 }}>
          <Divider />
        </View>
        <Text variant="caption" tone="muted">
          or
        </Text>
        <View style={{ flex: 1 }}>
          <Divider />
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <OptionRow
          icon={ScanQrCode}
          title="Scan gym QR code"
          description="Use your camera at the front desk."
          onPress={() => router.push('/gym-setup/scan')}
          testID="gym-option-scan"
        />
        <OptionRow
          icon={Search}
          title="Find your gym"
          description="Search by name or city. Your gym approves the request."
          onPress={() => router.push('/gym-setup/search')}
          testID="gym-option-search"
        />
      </View>
    </AuthLayout>
  );
}
