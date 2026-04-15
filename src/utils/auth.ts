// src/utils/auth.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';

const KEYS = {
  TOKEN: 'crm-token',
  NAME: 'crm-user-name',
  EMAIL: 'crm-user-email',
  LOGO_URL: 'crm-logo-url',
};

export const saveUser = async (user: User): Promise<void> => {
  await AsyncStorage.multiSet([
    [KEYS.TOKEN, user.token],
    [KEYS.NAME, user.name],
    [KEYS.EMAIL, user.email],
    [KEYS.LOGO_URL, user.logo_url],
  ]);
};

export const getToken = async (): Promise<string | null> => {
  return AsyncStorage.getItem(KEYS.TOKEN);
};

export const getUser = async (): Promise<User | null> => {
  const results = await AsyncStorage.multiGet([
    KEYS.TOKEN,
    KEYS.NAME,
    KEYS.EMAIL,
    KEYS.LOGO_URL,
  ]);
  const token = results[0][1];
  if (!token) return null;
  return {
    token,
    name: results[1][1] || '',
    email: results[2][1] || '',
    logo_url: results[3][1] || '',
  };
};

export const clearUser = async (): Promise<void> => {
  await AsyncStorage.multiRemove([KEYS.TOKEN, KEYS.NAME, KEYS.EMAIL, KEYS.LOGO_URL]);
};