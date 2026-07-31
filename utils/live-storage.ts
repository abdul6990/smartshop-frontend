const fallbackMemory = new Map<string, string>();

const getWebStorage = () => {
  if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
    return globalThis.localStorage;
  }
  return null;
};

export const loadStoredValue = async (key: string): Promise<string | null> => {
  const storage = getWebStorage();
  if (!storage) {
    return fallbackMemory.get(key) ?? null;
  }

  try {
    return storage.getItem(key);
  } catch {
    return fallbackMemory.get(key) ?? null;
  }
};

export const saveStoredValue = async (key: string, value: string): Promise<void> => {
  const storage = getWebStorage();
  if (!storage) {
    fallbackMemory.set(key, value);
    return;
  }

  try {
    storage.setItem(key, value);
  } catch {
    fallbackMemory.set(key, value);
  }
};
