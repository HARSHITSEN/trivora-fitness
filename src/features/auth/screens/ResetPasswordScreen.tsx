import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';

import { toast } from '@/components/feedback';
import { FormBanner, FormTextField, PasswordRequirements } from '@/components/forms';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { applyServerErrors } from '../applyServerErrors';
import { useResetPassword } from '../hooks';
import { usePasswordResetStore } from '../passwordResetStore';
import { type ResetPasswordForm, resetPasswordSchema } from '../schemas';

export function ResetPasswordScreen() {
  const { spacing } = useTheme();
  const resetToken = usePasswordResetStore((s) => s.resetToken);
  const setResetToken = usePasswordResetStore((s) => s.setResetToken);
  const [formError, setFormError] = useState<string | null>(null);
  const reset = useResetPassword();

  const { control, handleSubmit, setError } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
    mode: 'onTouched',
  });
  const newPassword = useWatch({ control, name: 'newPassword' });

  const onSubmit = handleSubmit(async ({ newPassword: pw }) => {
    if (!resetToken) return;
    setFormError(null);
    try {
      await reset.mutateAsync({ resetToken, newPassword: pw });
      setResetToken(null);
      toast.success('Password updated', 'Sign in with your new password.');
      router.dismissTo('/login');
    } catch (error) {
      setFormError(applyServerErrors(error, setError, ['newPassword']));
    }
  });

  if (!resetToken) {
    return (
      <AuthLayout title="Link expired" subtitle="Your reset session has ended. Request a new code to continue." showBack={false}>
        <Button label="Request New Code" onPress={() => router.replace('/forgot-password')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="Reset password"
      title="Create a new password"
      subtitle="Choose a password you haven't used before."
      showBack={false}
      footer={<Button label="Update Password" onPress={onSubmit} loading={reset.isPending} testID="reset-submit" />}>
      <FormBanner message={formError} />
      <View style={{ gap: spacing.sm }}>
        <FormTextField control={control} name="newPassword" label="New password" leadingIcon={Lock} secure autoComplete="new-password" textContentType="newPassword" />
        <PasswordRequirements value={newPassword ?? ''} />
      </View>
      <FormTextField control={control} name="confirmPassword" label="Confirm new password" leadingIcon={Lock} secure autoComplete="new-password" textContentType="newPassword" />
    </AuthLayout>
  );
}
