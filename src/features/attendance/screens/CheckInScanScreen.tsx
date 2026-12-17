import { router } from 'expo-router';
import { useState } from 'react';

import { toast } from '@/components/feedback';
import { QrScanner } from '@/components/scanner/QrScanner';
import { useAuthStore } from '@/core/auth';
import { env } from '@/core/config/env';
import { getErrorMessage } from '@/core/errors';
import { haptics } from '@/services/haptics';

import { useCheckIn } from '../hooks';

export function CheckInScanScreen() {
  const checkIn = useCheckIn();
  const branchId = useAuthStore((s) => s.user?.gyms[0]?.branchId);
  const [status, setStatus] = useState<string | null>(null);

  const submit = async (code: string) => {
    setStatus(null);
    try {
      const res = await checkIn.mutateAsync(code);
      haptics.success();
      toast.success('Checked in', res.message);
      router.back();
      return true;
    } catch (e) {
      setStatus(getErrorMessage(e));
      return false;
    }
  };

  // Demo builds cannot point a camera at a real gym code; offer the demo code instead.
  const demo = env.useMockApi && branchId;

  return (
    <QrScanner
      title="Scan to check in"
      hint="Scan the check-in QR code at your gym’s entrance."
      busy={checkIn.isPending}
      status={status}
      onScan={submit}
      fallbackLabel={demo ? 'Use demo check-in code' : undefined}
      onFallback={demo ? () => void submit(`trivora://checkin?branch=${branchId}`) : undefined}
    />
  );
}
