const KEY = 'kinetic_profile_v1';
const VALID = /^[a-f0-9]{32}\.[a-f0-9]{64}$/;
type Bridge = { isPluginAvailable?(name: string): boolean };
// Only a real native bridge with the plugin may hold the credential; otherwise the profile stays disabled.
export const secureStorageAvailable = () =>
  (globalThis as { Capacitor?: Bridge }).Capacitor?.isPluginAvailable?.('SecureStorage') === true;
const plugin = async () => {
  if (!secureStorageAvailable()) throw Error('Secure storage unavailable');
  return (await import('@aparajita/capacitor-secure-storage')).SecureStorage;
};

export type CredentialStore = {
  read(): Promise<string | null>;
  write(value: string): Promise<void>;
  clear(): Promise<void>;
};

// The native guest profile credential lives only in the Android Keystore or iOS Keychain.
export const nativeCredential: CredentialStore = {
  read: async () => {
    const value = await (await plugin()).getItem(KEY);
    return value && VALID.test(value) ? value : null;
  },
  write: async (value) => {
    if (!VALID.test(value)) throw Error('Invalid profile credential');
    await (await plugin()).setItem(KEY, value);
  },
  clear: async () => (await plugin()).removeItem(KEY),
};
