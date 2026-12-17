import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/core/theme';

import { Button, type ButtonVariant } from './Button';
import { Text } from './Text';

export type ConfirmAction = { label: string; onPress: () => void; variant?: ButtonVariant; testID?: string };

export type ConfirmSheetProps = {
  visible: boolean;
  title: string;
  message?: string;
  actions: ConfirmAction[];
  onDismiss: () => void;
};

/** In-app bottom sheet for confirmations; works the same on iOS, Android and web. */
export function ConfirmSheet({ visible, title, message, actions, onDismiss }: ConfirmSheetProps) {
  const { colors, spacing, radii, layout } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss} statusBarTranslucent>
      <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" onPress={onDismiss} style={{ flex: 1, backgroundColor: colors.overlay }} />
      <View
        accessibilityViewIsModal
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          alignSelf: 'center',
          width: '100%',
          maxWidth: layout.maxContentWidth,
          backgroundColor: colors.card,
          borderTopLeftRadius: radii.xl,
          borderTopRightRadius: radii.xl,
          borderWidth: 1,
          borderColor: colors.border,
          padding: layout.screenPadding,
          paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xs,
          gap: spacing.md,
        }}>
        <View style={{ gap: spacing.xs }}>
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          {message ? (
            <Text variant="body" tone="muted">
              {message}
            </Text>
          ) : null}
        </View>
        <View style={{ gap: spacing.sm }}>
          {actions.map((a) => (
            <Button key={a.label} label={a.label} variant={a.variant ?? 'secondary'} onPress={a.onPress} testID={a.testID} />
          ))}
        </View>
      </View>
    </Modal>
  );
}
