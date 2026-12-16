import { useMemo } from 'react';
import { type ImageStyle, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { type Theme, useTheme } from './ThemeProvider';

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

/**
 * Creates a themed style hook. Styles are memoised per theme so screens never
 * reference raw colour values.
 *
 *   const useStyles = makeStyles((t) => ({ root: { backgroundColor: t.colors.background } }));
 */
export function makeStyles<T extends NamedStyles>(factory: (theme: Theme) => T) {
  return function useStyles(): T {
    const theme = useTheme();
    return useMemo(() => StyleSheet.create(factory(theme)) as T, [theme]);
  };
}
