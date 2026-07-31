import AsyncStorage from '@react-native-async-storage/async-storage';

export const loadStoredValue = async (key: string): Promise<string | null> => {
  return AsyncStorage.getItem(key);
};

export const saveStoredValue = async (key: string, value: string): Promise<void> => {
  await AsyncStorage.setItem(key, value);
};
