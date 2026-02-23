// Supabase Edge Function — Strava OAuth token exchange
// Deploy with: supabase functions deploy strava-auth
// Set secrets: supabase secrets set STRAVA_CLIENT_ID=xxx STRAVA_CLIENT_SECRET=xxx

const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const clientId = Deno.env.get('STRAVA_CLIENT_ID');
  const clientSecret = Deno.env.get('STRAVA_CLIENT_SECRET');

  if (!clientId || !clientSecret) {
    return new Response('Server misconfigured: missing Strava credentials', { status: 500 });
  }

  const { action, code, refreshToken } = await req.json();

  let body: Record<string, string>;

  if (action === 'exchange') {
    if (!code) return new Response('Missing code', { status: 400 });
    body = {
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
    };
  } else if (action === 'refresh') {
    if (!refreshToken) return new Response('Missing refreshToken', { status: 400 });
    body = {
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    };
  } else {
    return new Response('Invalid action', { status: 400 });
  }

  const stravaRes = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!stravaRes.ok) {
    const err = await stravaRes.text();
    return new Response(err, { status: stravaRes.status });
  }

  const data = await stravaRes.json();

  const tokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: data.expires_at,
    athleteId: data.athlete?.id ?? null,
  };

  return new Response(JSON.stringify(tokens), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
});
