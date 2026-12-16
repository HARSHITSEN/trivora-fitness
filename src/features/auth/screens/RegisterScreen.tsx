import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Lock, Mail, Phone, UserRound } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { type TextInputInstance, View } from 'react-native';

import { Checkbox, FormBanner, FormTextField, PasswordRequirements } from '@/components/forms';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button, Text } from '@/components/ui';
import { useTheme } from '@/core/theme';

import { applyServerErrors } from '../applyServerErrors';
import { useRegister } from '../hooks';
import { toOtpParams } from '../otpParams';
import { type RegisterForm, registerSchema } from '../schemas';

const FIELDS = ['firstName', 'lastName', 'email', 'phoneNumber', 'password', 'confirmPassword'] as const;

export function RegisterScreen() {
  const { spacing } = useTheme();
  const [formError, setFormError] = useState<string | null>(null);
  const register = useRegister();
  const lastNameRef = useRef<TextInputInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const phoneRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const { control, handleSubmit, setError } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false,
    },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const challenge = await register.mutateAsync(values);
      router.push({ pathname: '/verify-otp', params: toOtpParams(challenge, 'registration') });
    } catch (error) {
      setFormError(applyServerErrors(error, setError, FIELDS));
    }
  });

  return (
    <AuthLayout
      eyebrow="Create account"
      title="Start your journey"
      subtitle="Set up your Trivora account. You'll connect to your gym in the next step."
      footer={
        <>
          <Button label="Create Account" onPress={onSubmit} loading={register.isPending} testID="register-submit" />
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xxs }}>
            <Text variant="body" tone="muted">
              Already a member?
            </Text>
            <Text variant="bodyStrong" tone="accent" accessibilityRole="link" onPress={() => router.replace('/login')} suppressHighlighting>
              Sign in
            </Text>
          </View>
        </>
      }>
      <FormBanner message={formError} />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <FormTextField
            control={control}
            name="firstName"
            label="First name"
            placeholder="Aarav"
            leadingIcon={UserRound}
            autoComplete="given-name"
            textContentType="givenName"
            returnKeyType="next"
            onSubmitEditing={() => lastNameRef.current?.focus()}
            testID="register-first-name"
          />
        </View>
        <View style={{ flex: 1 }}>
          <FormTextField
            control={control}
            name="lastName"
            label="Last name"
            placeholder="Mehta"
            autoComplete="family-name"
            textContentType="familyName"
            returnKeyType="next"
            ref={lastNameRef}
            onSubmitEditing={() => emailRef.current?.focus()}
            testID="register-last-name"
          />
        </View>
      </View>
      <FormTextField
        control={control}
        name="email"
        label="Email"
        placeholder="you@example.com"
        leadingIcon={Mail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        ref={emailRef}
        onSubmitEditing={() => phoneRef.current?.focus()}
        testID="register-email"
      />
      <FormTextField
        control={control}
        name="phoneNumber"
        label="Mobile number"
        placeholder="+91 98765 43210"
        hint="We'll text a verification code to this number."
        leadingIcon={Phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        returnKeyType="next"
        ref={phoneRef}
        onSubmitEditing={() => passwordRef.current?.focus()}
        testID="register-phone"
      />
      <View style={{ gap: spacing.sm }}>
        <FormTextField
          control={control}
          name="password"
          label="Password"
          placeholder="Create a strong password"
          leadingIcon={Lock}
          secure
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          ref={passwordRef}
          onSubmitEditing={() => confirmRef.current?.focus()}
          testID="register-password"
        />
        <PasswordRequirements value={password ?? ''} />
      </View>
      <FormTextField
        control={control}
        name="confirmPassword"
        label="Confirm password"
        placeholder="Re-enter your password"
        leadingIcon={Lock}
        secure
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        ref={confirmRef}
        testID="register-confirm-password"
      />
      <Controller
        control={control}
        name="acceptedTerms"
        render={({ field, fieldState }) => (
          <Checkbox
            checked={Boolean(field.value)}
            onChange={field.onChange}
            accessibilityLabel="I agree to the Terms of Service and Privacy Policy"
            error={fieldState.error?.message}
            label={
              <Text variant="body" tone="muted">
                I agree to the <Text variant="bodyStrong">Terms of Service</Text> and{' '}
                <Text variant="bodyStrong">Privacy Policy</Text>.
              </Text>
            }
          />
        )}
      />
    </AuthLayout>
  );
}
