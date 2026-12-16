import { useCallback, useEffect, useState } from 'react';

/** Counts down once per second from `initialSeconds`; `restart` resets it. */
export function useCountdown(initialSeconds: number) {
  const [remaining, setRemaining] = useState(initialSeconds);

  useEffect(() => {
    if (remaining <= 0) return;
    const t = setTimeout(() => setRemaining((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining]);

  const restart = useCallback((seconds: number) => setRemaining(seconds), []);
  return { remaining, restart, done: remaining <= 0 };
}
