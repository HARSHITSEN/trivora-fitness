import { type BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { Camera, CameraOff, X } from 'lucide-react-native';
import { useRef } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StateView } from '@/components/feedback/StateView';
import { IconButton } from '@/components/ui/IconButton';
import { Text } from '@/components/ui/Text';
import { palette, useTheme } from '@/core/theme';
import { haptics } from '@/services/haptics';

export type QrScannerProps = {
  title: string;
  hint: string;
  /** Return true to stop scanning (accepted), false to keep scanning. */
  onScan: (data: string) => boolean | Promise<boolean>;
  busy?: boolean;
  /** Message shown under the frame, e.g. "That isn't a Trivora code". */
  status?: string | null;
  fallbackLabel?: string;
  onFallback?: () => void;
};

const FRAME = 248;

/**
 * Full-screen QR scanner with permission handling. Decoding happens on the
 * device; whatever the code means is always validated by the server.
 */
export function QrScanner({ title, hint, onScan, busy, status, fallbackLabel, onFallback }: QrScannerProps) {
  const { colors, spacing, radii } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const locked = useRef(false);

  const close = () => (router.canGoBack() ? router.back() : undefined);

  const handleScan = async ({ data }: BarcodeScanningResult) => {
    if (locked.current || busy) return;
    locked.current = true;
    haptics.selection();
    const accepted = await onScan(data);
    if (!accepted) {
      // Give the member a moment to move the camera before scanning again.
      setTimeout(() => {
        locked.current = false;
      }, 1500);
    }
  };

  const header = (
    <View style={[styles.header, { paddingHorizontal: spacing.md }]}>
      <IconButton icon={X} accessibilityLabel="Close scanner" onPress={close} />
    </View>
  );

  if (!permission) {
    return (
      <SafeAreaView style={[styles.flex, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]}>
        {header}
        <View style={[styles.flex, styles.center]}>
          {permission.canAskAgain ? (
            <StateView
              icon={Camera}
              title="Allow camera access"
              message="Trivora uses your camera only to read QR codes. Nothing is recorded."
              actionLabel="Allow camera"
              onAction={() => void requestPermission()}
            />
          ) : (
            <StateView
              icon={CameraOff}
              tone="error"
              title="Camera access is off"
              message="Turn on camera access for Trivora Fitness in Settings to scan QR codes."
              actionLabel="Open Settings"
              onAction={() => void Linking.openSettings()}
            />
          )}
          {onFallback && fallbackLabel ? (
            <Text variant="bodyStrong" tone="accent" accessibilityRole="link" onPress={onFallback} style={{ padding: spacing.md }}>
              {fallbackLabel}
            </Text>
          ) : null}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: palette.black }]}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={busy ? undefined : handleScan}
        accessibilityLabel="Camera viewfinder"
      />
      <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
        {header}
        <View style={[styles.flex, styles.center, { gap: spacing.xl }]}>
          <View style={{ alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.xl }}>
            <Text variant="heading" style={{ color: palette.chalk50 }} align="center">
              {title}
            </Text>
            <Text variant="body" style={{ color: palette.chalk50, opacity: 0.8 }} align="center">
              {hint}
            </Text>
          </View>
          <View
            accessibilityElementsHidden
            style={{ width: FRAME, height: FRAME, borderRadius: radii.xl, borderWidth: 3, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            {busy ? <ActivityIndicator color={colors.primary} size="large" /> : null}
          </View>
          <View style={{ minHeight: 48, paddingHorizontal: spacing.xl }}>
            {status ? (
              <Text variant="bodyStrong" style={{ color: palette.chalk50 }} align="center" accessibilityLiveRegion="polite">
                {status}
              </Text>
            ) : null}
          </View>
        </View>
        {onFallback && fallbackLabel ? (
          <View style={{ alignItems: 'center', paddingBottom: spacing.xl }}>
            <Text variant="bodyStrong" style={{ color: palette.lime300, padding: spacing.sm }} accessibilityRole="link" onPress={onFallback}>
              {fallbackLabel}
            </Text>
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', justifyContent: 'flex-end', minHeight: 56, alignItems: 'center' },
});
