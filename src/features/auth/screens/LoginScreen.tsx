import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Lock, Mail } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { type TextInputInstance, View } from 'react-native';

import { FormBanner, FormTextField } from '@/components/forms';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { applyServerErrors } from '../applyServerErrors';
import { useLogin } from '../hooks';
import { toOtpParams } from '../otpParams';
import { type LoginForm, loginSchema } from '../schemas';
import { DevAccountHint } from './DevAccountHint';

export function LoginScreen() {
  const { spacing } = useTheme();
  const passwordRef = useRef<TextInputInstance>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const login = useLogin();

  const { control, handleSubmit, setError } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const res = await login.mutateAsync(values);
      if (res.status === 'otpRequired') {
        router.push({ pathname: '/verify-otp', params: toOtpParams(res, 'login') });
      }
      // On success the root navigator's auth guard swaps to the app.
    } catch (error) {
      setFormError(applyServerErrors(error, setError, ['email', 'password']));
    }
  });

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to Trivora"
      subtitle="Pick up where you left off with your workouts and membership."
      footer={
        <>
          <Button label="Sign In" onPress={onSubmit} loading={login.isPending} testID="login-submit" />
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xxs }}>
            <Text variant="body" tone="muted">
              New to Trivora?
            </Text>
            <Text
              variant="bodyStrong"
              tone="accent"
              accessibilityRole="link"
              onPress={() => router.replace('/register')}
              suppressHighlighting>
              Create an account
            </Text>
          </View>
        </>
      }>
      <FormBanner message={formError} />
      <DevAccountHint />
      <FormTextField
        control={control}
        name="email"
        label="Email"
        placeholder="you@example.com"
        leadingIcon={Mail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        testID="login-email"
      />
      <View style={{ gap: spacing.xs }}>
        <FormTextField
          control={control}
          name="password"
          label="Password"
          placeholder="Your password"
          leadingIcon={Lock}
          secure
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={() => onSubmit()}
          ref={passwordRef}
          testID="login-password"
        />
        <Button
          label="Forgot password?"
          variant="ghost"
          size="md"
          fullWidth={false}
          onPress={() => router.push('/forgot-password')}
          style={{ alignSelf: 'flex-end', paddingHorizontal: spacing.xs }}
        />
      </View>
    </AuthLayout>
  );
}
