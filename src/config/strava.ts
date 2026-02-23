export const STRAVA_CONFIG = {
  clientId: 'YOUR_STRAVA_CLIENT_ID',
  supabaseEdgeFunctionUrl: 'https://YOUR_PROJECT.supabase.co/functions/v1/strava-auth',

  authorizationEndpoint: 'https://www.strava.com/oauth/mobile/authorize',
  tokenEndpoint: 'https://www.strava.com/oauth/token',
  revocationEndpoint: 'https://www.strava.com/oauth/deauthorize',

  scopes: ['activity:read_all'],
  redirectUri: 'muscle-and-miles://strava-callback',

  apiBaseUrl: 'https://www.strava.com/api/v3',
} as const;
