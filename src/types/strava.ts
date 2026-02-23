export interface StravaTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // unix epoch seconds
  athleteId: number;
}

export interface StravaAthlete {
  id: number;
  firstname: string;
  lastname: string;
  profile_medium: string;
}

export interface StravaActivity {
  id: number;
  name: string;
  type: string;
  sport_type: string;
  distance: number; // metres
  moving_time: number; // seconds
  elapsed_time: number;
  start_date: string; // ISO
  start_date_local: string;
  average_speed: number; // m/s
  max_speed: number;
  average_heartrate?: number;
  max_heartrate?: number;
  total_elevation_gain: number;
  map?: { summary_polyline: string };
}
