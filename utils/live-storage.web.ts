const fallbackMemory = new Map<string, string>();

export const loadStoredValue = async (key: string): Promise<string | null> => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallbackMemory.get(key) ?? null;
  }

  try {
    return window.localStorage.getItem(key);
  } catch {
    return fallbackMemory.get(key) ?? null;
  }
};

export const saveStoredValue = async (key: string, value: string): Promise<void> => {
  if (typeof window === 'undefined' || !window.localStorage) {
    fallbackMemory.set(key, value);
    return;
  }

  try {
    window.localStorage.setItem(key, value);
  } catch {
    fallbackMemory.set(key, value);
  }
};
