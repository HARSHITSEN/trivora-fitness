import { CircleAlert, Lock, ShieldAlert, WifiOff } from 'lucide-react-native';

import { getErrorMessage, isAppError } from '@/core/errors';

import { StateView } from './StateView';

export type ErrorStateProps = {
  error: unknown;
  onRetry?: () => void;
  title?: string;
};

/** Maps any error to the right UX state: offline, permission denied, session or generic. */
export function ErrorState({ error, onRetry, title }: ErrorStateProps) {
  const kind = isAppError(error) ? error.kind : 'unknown';

  if (kind === 'network' || kind === 'timeout') {
    return (
      <StateView
        icon={WifiOff}
        title={title ?? "You're offline"}
        message={getErrorMessage(error)}
        actionLabel={onRetry ? 'Try again' : undefined}
        onAction={onRetry}
      />
    );
  }
  if (kind === 'forbidden') {
    return <StateView icon={ShieldAlert} tone="error" title={title ?? 'Access restricted'} message={getErrorMessage(error)} />;
  }
  if (kind === 'unauthorized') {
    return <StateView icon={Lock} tone="error" title={title ?? 'Signed out'} message={getErrorMessage(error)} />;
  }
  return (
    <StateView
      icon={CircleAlert}
      tone="error"
      title={title ?? 'Something went wrong'}
      message={getErrorMessage(error)}
      actionLabel={onRetry ? 'Try again' : undefined}
      onAction={onRetry}
    />
  );
}
