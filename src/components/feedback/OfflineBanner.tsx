import { onlineManager } from '@tanstack/react-query';
import { WifiOff } from 'lucide-react-native';
import { useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/core/theme';

const subscribe = (cb: () => void) => onlineManager.subscribe(cb);
const getOnline = () => onlineManager.isOnline();

/** Slim bottom banner while the device is offline. Cached screens stay readable. */
export function OfflineBanner() {
  const online = useSyncExternalStore(subscribe, getOnline, getOnline);
  const { colors, spacing, radii } = useTheme();
  const insets = useSafeAreaInsets();
  if (online) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + 96, alignItems: 'center' }}>
      <View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radii.pill, backgroundColor: colors.inverseSurface }}>
        <WifiOff size={16} color={colors.inverseText} />
        <Text variant="caption" tone="inverse">
          You’re offline. Showing saved data.
        </Text>
      </View>
    </View>
  );
}
