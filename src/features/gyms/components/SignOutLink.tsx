import { useState } from 'react';

import { Button } from '@/components/ui';
import { useAuthStore } from '@/core/auth';

/** Lets a member leave gym setup (e.g. they signed in with the wrong account). */
export function SignOutLink() {
  const signOut = useAuthStore((s) => s.signOut);
  const [busy, setBusy] = useState(false);
  return (
    <Button
      label="Sign out"
      variant="ghost"
      size="md"
      fullWidth={false}
      loading={busy}
      onPress={async () => {
        setBusy(true);
        await signOut();
      }}
    />
  );
}
