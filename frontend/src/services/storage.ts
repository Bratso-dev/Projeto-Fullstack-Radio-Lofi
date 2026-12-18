import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'auth_token';
const GUEST_KEY = 'lofi_guest';

/** Token em memória para que chamadas síncronas (headers) não precisem de await. */
let tokenCache: string | null = null;

export const session = {
  async load() {
    tokenCache = await AsyncStorage.getItem(TOKEN_KEY);
    const guest = await AsyncStorage.getItem(GUEST_KEY);
    return { token: tokenCache, isGuest: guest === 'true' };
  },
  getToken: () => tokenCache,
  async setToken(token: string) {
    tokenCache = token;
    await AsyncStorage.setItem(TOKEN_KEY, token);
    await AsyncStorage.removeItem(GUEST_KEY);
  },
  async setGuest() {
    await AsyncStorage.setItem(GUEST_KEY, 'true');
  },
  async clear() {
    tokenCache = null;
    await AsyncStorage.multiRemove([TOKEN_KEY, GUEST_KEY]);
  },
};

export const storage = {
  async getJSON<T>(key: string, fallback: T): Promise<T> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  setJSON: (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}),
};
