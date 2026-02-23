import * as SecureStore from 'expo-secure-store';
import { StravaTokens } from '../types/strava';

const KEY = 'strava_tokens';

export const stravaTokenStorage = {
  async saveTokens(tokens: StravaTokens): Promise<void> {
    await SecureStore.setItemAsync(KEY, JSON.stringify(tokens));
  },

  async getTokens(): Promise<StravaTokens | null> {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StravaTokens;
  },

  async clearTokens(): Promise<void> {
    await SecureStore.deleteItemAsync(KEY);
  },
};
