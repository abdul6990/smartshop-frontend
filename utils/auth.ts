/**
 * SmartShop AI — Auth Helper
 * Shared utilities for reading/writing the logged-in user.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = 'user';

export interface AppUser {
  id: string;
  email: string;
  accessToken?: string;
  tokenExpiresAt?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
}

/** Get logged-in user from storage (returns null if not logged in, or if the login has ended) */
export async function getUser(): Promise<AppUser | null> {
  try {
    const raw = await AsyncStorage.getItem(USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw) as AppUser;
    if (user.tokenExpiresAt && new Date(user.tokenExpiresAt).getTime() <= Date.now()) {
      await clearUser();
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

/** Get the stable user ID for display and route parameters. */
export async function getUserId(): Promise<string | null> {
  const user = await getUser();
  return user?.id ?? null;
}

/** Get the signed backend token used for authenticated API requests. */
export async function getAccessToken(): Promise<string | null> {
  const user = await getUser();
  return user?.accessToken ?? null;
}

/** Save user after login */
export async function saveUser(user: AppUser): Promise<void> {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Clear user on logout */
export async function clearUser(): Promise<void> {
  await AsyncStorage.removeItem(USER_KEY);
}
