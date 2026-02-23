export interface Race {
  id: string;
  name: string;
  city: string;
  date: string; // ISO date
  distanceKm: number;
  distanceLabel: string; // "Half Marathon", "10K", etc.
  description: string;
  registrationUrl?: string;
  imageColor: string; // fallback color for card
}
