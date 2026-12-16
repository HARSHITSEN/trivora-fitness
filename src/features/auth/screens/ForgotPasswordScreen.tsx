import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Mail } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { FormBanner, FormTextField } from '@/components/forms';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button } from '@/components/ui';

import { applyServerErrors } from '../applyServerErrors';
import { useForgotPassword } from '../hooks';
import { toOtpParams } from '../otpParams';
import { type ForgotPasswordForm, forgotPasswordSchema } from '../schemas';

export function ForgotPasswordScreen() {
  const [formError, setFormError] = useState<string | null>(null);
  const forgot = useForgotPassword();
  const { control, handleSubmit, setError } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(null);
    try {
      const challenge = await forgot.mutateAsync(forgotPasswordSchema.parse({ email }).email);
      router.push({ pathname: '/verify-otp', params: toOtpParams(challenge, 'passwordReset') });
    } catch (error) {
      setFormError(applyServerErrors(error, setError, ['email']));
    }
  });

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Forgot your password?"
      subtitle="Enter the email on your account. If it's registered, we'll text a code to the mobile number on file."
      footer={<Button label="Send Code" onPress={onSubmit} loading={forgot.isPending} testID="forgot-submit" />}>
      <FormBanner message={formError} />
      <FormTextField
        control={control}
        name="email"
        label="Email"
        placeholder="you@example.com"
        leadingIcon={Mail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="send"
        onSubmitEditing={() => onSubmit()}
        testID="forgot-email"
      />
    </AuthLayout>
  );
}
