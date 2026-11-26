/**
 * Shapes of the API responses the app reads. They are also saved on the device: when a shape
 * changes, bump CACHE_VERSION in useQuery.ts.
 */

export type AqiLevel = 'good' | 'moderate' | 'risk';

export type Place = { id: number; label: string; country: string; district: string; locality: string; selected: boolean };

/** Where the phone is, the places the user saved, and whether the dashboard follows the phone. */
export type Locations = { following: boolean; current: Place | null; saved: Place[] };

export type FoundPlace = { name: string; label: string; country: string; district: string; locality: string; latitude: number; longitude: number };

export type Pollutant = { code: string; name: string; unit: string; description: string; value: number | null; selected: boolean };

/** Where the air-quality numbers come from: a nearby ground station, or the regional model. */
export type DataSource =
  | { kind: 'measured'; station: string; operator: string; distanceKm: number; recordedAt: string }
  | { kind: 'estimated'; provider: string; resolutionKm: number };

export type CommunityReports = { windowHours: number; radiusKm: number; reports: { type: string; label: string; people: number }[] };

export type Dashboard = {
  greetingName: string;
  avatarUrl: string | null;
  location: Place;
  following: boolean;
  weather: { temperatureC: number; humidityPercent: number; windKmh: number };
  aqi: { value: number; level: AqiLevel; label: string; message: string; max: number };
  source: DataSource;
  updatedAt: string;
  bestTime: { from: string; to: string; day: 'today' | 'tomorrow'; aqi: number; note: string } | null;
  community: CommunityReports;
  pollutants: Pollutant[];
  trend: { average: number; points: { at: string; aqi: number }[] };
  healthTips: string[];
};

export type Alert = { id: number; category: string; severity: string; title: string; body: string; createdAt: string; read: boolean };
export type AlertDetail = Alert & { recommendedActions: string[] };

export type Toolkit = { id: number; category: string; title: string; summary: string };
export type ToolkitDetail = Toolkit & { steps: string[] };

export type PolicySummary = { id: number; title: string; category: string; status: string; summary: string };
export type PolicyOverview = {
  stats: { policies: number; inReview: number; adopted: number };
  emissions: { changePercent: number; points: { period: string; value: number; target: number }[] };
  summaries: PolicySummary[];
};

export type User = { id: number; name: string; organization: string; avatarUrl: string | null };
export type Me = { user: User; stats: { locations: number; sensors: number; streakDays: number } };

export type NotificationSettings = { hazardAlerts: boolean; dailySummary: boolean; policyUpdates: boolean };
