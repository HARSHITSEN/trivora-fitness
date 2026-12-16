import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Sensitive values (tokens) are stored in the iOS Keychain / Android Keystore
 * via Expo SecureStore. On web there is no secure enclave, so values are kept
 * in memory only for the lifetime of the tab (web is a development target).
 */
const memoryFallback = new Map<string, string>();
const isWeb = Platform.OS === 'web';

const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export const secureStorage = {
  async get(key: string): Promise<string | null> {
    if (isWeb) return memoryFallback.get(key) ?? null;
    return SecureStore.getItemAsync(key, options);
  },
  async set(key: string, value: string): Promise<void> {
    if (isWeb) {
      memoryFallback.set(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value, options);
  },
  async remove(key: string): Promise<void> {
    if (isWeb) {
      memoryFallback.delete(key);
      return;
    }
    await SecureStore.deleteItemAsync(key, options);
  },
};

export const SecureKeys = {
  session: 'trivora.auth.session',
} as const;
