import { Image } from 'expo-image';
import { View } from 'react-native';

import { useTheme } from '@/core/theme';

import { Text } from './Text';

export type AvatarProps = { name: string; uri?: string | null; size?: number };

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : '';
  return (first + last).toUpperCase();
}

export function Avatar({ name, uri, size = 44 }: AvatarProps) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`${name} profile photo`}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: colors.primarySoft,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} contentFit="cover" transition={150} />
      ) : (
        <Text variant={size >= 64 ? 'heading' : 'bodyStrong'} tone="accent">
          {initialsOf(name)}
        </Text>
      )}
    </View>
  );
}
