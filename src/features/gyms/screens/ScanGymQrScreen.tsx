import { router } from 'expo-router';
import { useState } from 'react';

import { QrScanner } from '@/components/scanner/QrScanner';
import { getErrorMessage } from '@/core/errors';

import { useResolveInvitation } from '../hooks';
import { parseGymQrPayload } from '../invitationCode';

export function ScanGymQrScreen() {
  const resolve = useResolveInvitation();
  const [status, setStatus] = useState<string | null>(null);

  return (
    <QrScanner
      title="Scan your gym’s code"
      hint="Point your camera at the Trivora QR code at the front desk."
      busy={resolve.isPending}
      status={status}
      fallbackLabel="Enter a code instead"
      onFallback={() => router.back()}
      onScan={async (data) => {
        const code = parseGymQrPayload(data);
        if (!code) {
          setStatus('That isn’t a Trivora gym code. Try the code at your front desk.');
          return false;
        }
        setStatus(null);
        try {
          const preview = await resolve.mutateAsync(code);
          router.replace({
            pathname: '/gym-setup/[gymId]',
            params: { gymId: preview.gym.id, code: preview.code, ...(preview.branchId ? { branchId: preview.branchId } : {}) },
          });
          return true;
        } catch (error) {
          setStatus(getErrorMessage(error));
          return false;
        }
      }}
    />
  );
}
