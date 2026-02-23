import { useState, useEffect, useCallback, useRef } from 'react';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { STRAVA_CONFIG } from '../config/strava';
import { stravaClient } from '../services/stravaClient';
import { stravaTokenStorage } from '../storage/stravaTokenStorage';
import { workoutStorage } from '../storage/workoutStorage';
import { planStorage } from '../storage/planStorage';
import { StravaAthlete, StravaActivity } from '../types/strava';
import { RunLog } from '../types/workout';

WebBrowser.maybeCompleteAuthSession();

const SYNC_THROTTLE_MS = 60_000;

function stravaActivityToRunLog(activity: StravaActivity): RunLog {
  const distanceKm = activity.distance / 1000;
  const durationMin = activity.moving_time / 60;
  const avgPaceMinKm = durationMin > 0 && distanceKm > 0 ? durationMin / distanceKm : 0;
  const dateStr = activity.start_date_local.split('T')[0];

  return {
    id: `strava-${activity.id}`,
    date: dateStr,
    planDayDate: dateStr,
    distanceKm: Math.round(distanceKm * 100) / 100,
    durationMin: Math.round(durationMin * 10) / 10,
    rpe: 5, // default for synced runs
    completedAt: activity.start_date,
    stravaActivityId: activity.id,
    source: 'strava',
    avgPaceMinKm: Math.round(avgPaceMinKm * 100) / 100,
  };
}

export function useStrava() {
  const [isConnected, setIsConnected] = useState(false);
  const [athlete, setAthlete] = useState<StravaAthlete | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const lastSyncRef = useRef<number>(0);

  // Check connection status on mount
  useEffect(() => {
    (async () => {
      const tokens = await stravaTokenStorage.getTokens();
      if (tokens) {
        setIsConnected(true);
        try {
          const a = await stravaClient.getAthlete();
          setAthlete(a);
        } catch {
          // token may be expired, will refresh on next sync
        }
      }
      setLoading(false);
    })();
  }, []);

  const discovery = {
    authorizationEndpoint: STRAVA_CONFIG.authorizationEndpoint,
    tokenEndpoint: STRAVA_CONFIG.tokenEndpoint,
    revocationEndpoint: STRAVA_CONFIG.revocationEndpoint,
  };

  const connect = useCallback(async () => {
    const redirectUri = AuthSession.makeRedirectUri({ scheme: 'muscle-and-miles', path: 'strava-callback' });

    const request = new AuthSession.AuthRequest({
      clientId: STRAVA_CONFIG.clientId,
      scopes: [...STRAVA_CONFIG.scopes],
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      extraParams: { approval_prompt: 'auto' },
    });

    const result = await request.promptAsync(discovery);

    if (result.type === 'success' && result.params.code) {
      const tokens = await stravaClient.exchangeCode(result.params.code);
      setIsConnected(true);

      try {
        const a = await stravaClient.getAthlete();
        setAthlete(a);
      } catch {
        // athlete fetch is best-effort
        setAthlete({ id: tokens.athleteId, firstname: 'Athlete', lastname: '', profile_medium: '' });
      }
    }
  }, []);

  const disconnect = useCallback(async () => {
    await stravaTokenStorage.clearTokens();
    setIsConnected(false);
    setAthlete(null);
    setLastSyncTime(null);
  }, []);

  const syncActivities = useCallback(async () => {
    if (!isConnected) return;

    // Throttle: max once per 60 seconds
    const now = Date.now();
    if (now - lastSyncRef.current < SYNC_THROTTLE_MS) return;
    lastSyncRef.current = now;

    setSyncing(true);
    try {
      // Fetch activities from the last 30 days
      const thirtyDaysAgo = Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000);
      const activities = await stravaClient.getActivities(thirtyDaysAgo);

      // Filter to runs only
      const runs = activities.filter(
        (a) => a.type === 'Run' || a.sport_type === 'Run'
      );

      let newCount = 0;
      for (const activity of runs) {
        const exists = await workoutStorage.hasStravaActivity(activity.id);
        if (exists) continue;

        const runLog = stravaActivityToRunLog(activity);
        await workoutStorage.saveRunLog(runLog);
        newCount++;

        // Auto-mark matching plan day as completed
        await planStorage.markDayCompleted(runLog.planDayDate);
      }

      setLastSyncTime(new Date());
    } catch (err) {
      console.warn('Strava sync failed:', err);
    } finally {
      setSyncing(false);
    }
  }, [isConnected]);

  return {
    isConnected,
    athlete,
    loading,
    syncing,
    lastSyncTime,
    connect,
    disconnect,
    syncActivities,
  };
}
