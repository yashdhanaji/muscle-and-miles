import { STRAVA_CONFIG } from '../config/strava';
import { stravaTokenStorage } from '../storage/stravaTokenStorage';
import { StravaActivity, StravaAthlete, StravaTokens } from '../types/strava';

async function callEdgeFunction(body: Record<string, string>): Promise<StravaTokens> {
  const res = await fetch(STRAVA_CONFIG.supabaseEdgeFunctionUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Strava auth failed: ${text}`);
  }

  return res.json();
}

export const stravaClient = {
  /** Exchange authorization code for tokens via Supabase edge function */
  async exchangeCode(code: string): Promise<StravaTokens> {
    const tokens = await callEdgeFunction({ action: 'exchange', code });
    await stravaTokenStorage.saveTokens(tokens);
    return tokens;
  },

  /** Refresh an expired access token via Supabase edge function */
  async refreshTokens(refreshToken: string): Promise<StravaTokens> {
    const tokens = await callEdgeFunction({ action: 'refresh', refreshToken });
    await stravaTokenStorage.saveTokens(tokens);
    return tokens;
  },

  /** Return a valid access token, refreshing if expired */
  async getValidToken(): Promise<string> {
    const tokens = await stravaTokenStorage.getTokens();
    if (!tokens) throw new Error('Not connected to Strava');

    const now = Math.floor(Date.now() / 1000);
    if (tokens.expiresAt > now + 60) {
      return tokens.accessToken;
    }

    const refreshed = await this.refreshTokens(tokens.refreshToken);
    return refreshed.accessToken;
  },

  /** Fetch recent activities from Strava API v3 */
  async getActivities(after?: number, page = 1, perPage = 30): Promise<StravaActivity[]> {
    const token = await this.getValidToken();
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
    });
    if (after) params.set('after', String(after));

    const res = await fetch(`${STRAVA_CONFIG.apiBaseUrl}/athlete/activities?${params}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error(`Strava API error: ${res.status}`);
    return res.json();
  },

  /** Fetch the authenticated athlete profile */
  async getAthlete(): Promise<StravaAthlete> {
    const token = await this.getValidToken();
    const res = await fetch(`${STRAVA_CONFIG.apiBaseUrl}/athlete`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) throw new Error(`Strava API error: ${res.status}`);
    return res.json();
  },
};
