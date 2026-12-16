import { Inbox } from 'lucide-react-native';

import { StateView, type StateViewProps } from './StateView';

export type EmptyStateProps = Omit<StateViewProps, 'icon' | 'tone'> & { icon?: StateViewProps['icon'] };

export function EmptyState({ icon = Inbox, ...rest }: EmptyStateProps) {
  return <StateView icon={icon} {...rest} />;
}
