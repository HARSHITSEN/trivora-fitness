import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { toast } from '@/components/feedback';
import { FormBanner } from '@/components/forms';
import { AuthLayout } from '@/components/layouts/AuthLayout';
import { Button, OtpInput, Text } from '@/components/ui';
import type { OtpPurpose } from '@/core/auth';
import { getErrorMessage, isAppError } from '@/core/errors';
import { useTheme } from '@/core/theme';
import { useCountdown } from '@/hooks/useCountdown';

import { useResendOtp, useVerifyOtp } from '../hooks';
import type { OtpRouteParams } from '../otpParams';
import { usePasswordResetStore } from '../passwordResetStore';
import { otpSchema } from '../schemas';
import { DevAccountHint } from './DevAccountHint';

const OTP_LENGTH = 6;

const copy: Record<OtpPurpose, { eyebrow: string; title: string }> = {
  registration: { eyebrow: 'Verify your number', title: 'Enter your code' },
  login: { eyebrow: 'Verify your number', title: 'Confirm it’s you' },
  passwordReset: { eyebrow: 'Reset password', title: 'Enter your code' },
};

function formatSeconds(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function OtpScreen() {
  const { spacing } = useTheme();
  const params = useLocalSearchParams<OtpRouteParams>();
  const purpose: OtpPurpose = params.purpose === 'passwordReset' || params.purpose === 'login' ? params.purpose : 'registration';

  const [verificationId, setVerificationId] = useState(params.verificationId ?? '');
  const [destination, setDestination] = useState(params.destination ?? '');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const countdown = useCountdown(Number(params.resendAfter) || 30);
  const verify = useVerifyOtp();
  const resend = useResendOtp();
  const setResetToken = usePasswordResetStore((s) => s.setResetToken);

  const submit = async (value = code) => {
    const parsed = otpSchema.safeParse({ code: value });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter the code.');
      return;
    }
    if (verify.isPending) return;
    setError(null);
    try {
      const res = await verify.mutateAsync({ verificationId, code: parsed.data.code, purpose });
      if (res.purpose === 'passwordReset') {
        setResetToken(res.resetToken);
        router.replace('/reset-password');
      } else {
        toast.success('You’re verified', 'Welcome to Trivora Fitness.');
      }
    } catch (e) {
      setCode('');
      setError(isAppError(e) && e.fieldErrors?.code?.[0] ? e.fieldErrors.code[0] : getErrorMessage(e));
    }
  };

  const onResend = async () => {
    setError(null);
    try {
      const challenge = await resend.mutateAsync(verificationId);
      setVerificationId(challenge.verificationId);
      setDestination(challenge.destination);
      countdown.restart(challenge.resendAfterSeconds);
      toast.info('New code sent', `Check your messages at ${challenge.destination}.`);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  if (!verificationId) {
    return (
      <AuthLayout title="Verification expired" subtitle="This verification session is no longer valid. Please start again.">
        <Button label="Back to Sign In" onPress={() => router.replace('/login')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow={copy[purpose].eyebrow}
      title={copy[purpose].title}
      subtitle={
        <Text variant="bodyLarge" tone="muted">
          We sent a {OTP_LENGTH}-digit code to <Text variant="bodyLarge">{destination || 'your phone'}</Text>.
        </Text>
      }
      footer={<Button label="Verify" onPress={() => submit()} loading={verify.isPending} disabled={code.length < OTP_LENGTH} testID="otp-submit" />}>
      <OtpInput
        value={code}
        onChange={(v) => {
          setCode(v);
          if (error) setError(null);
        }}
        onComplete={(v) => submit(v)}
        error={Boolean(error)}
        length={OTP_LENGTH}
        autoFocus
        testID="otp-input"
      />
      <FormBanner message={error} />
      <DevAccountHint otp />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xxs, minHeight: 48 }}>
        {countdown.done ? (
          <Button
            label={resend.isPending ? 'Sending…' : 'Resend code'}
            variant="ghost"
            size="md"
            fullWidth={false}
            onPress={onResend}
            disabled={resend.isPending}
          />
        ) : (
          <Text variant="body" tone="muted" accessibilityLiveRegion="polite">
            Resend code in {formatSeconds(countdown.remaining)}
          </Text>
        )}
      </View>
    </AuthLayout>
  );
}
