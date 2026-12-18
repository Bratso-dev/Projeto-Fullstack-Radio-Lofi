import type { Station, Track, User } from '../types/radio';
import { session } from './storage';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');
export const BACKEND_URL = API_URL.replace(/\/api$/, '');

export class ApiError extends Error {
  constructor(public status: number) {
    super(`API error: ${status}`);
  }
}

async function request<T>(method: 'GET' | 'POST', path: string, opts?: { params?: Record<string, string | number>; body?: unknown }): Promise<T> {
  const query = new URLSearchParams(Object.entries(opts?.params ?? {}).map(([k, v]) => [k, String(v)])).toString();
  const url = `${API_URL}/${path.replace(/^\//, '')}${query ? `?${query}` : ''}`;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (opts?.body !== undefined) headers['Content-Type'] = 'application/json';
  const token = session.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, {
    method,
    headers,
    body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  if (!response.ok) throw new ApiError(response.status);
  const payload = (await response.json()) as ApiResponse<T>;
  return payload.data;
}

export const api = {
  get: <T>(path: string, params?: Record<string, string | number>) => request<T>('GET', path, { params }),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, { body }),
};

export const authService = {
  getMe: () => api.get<User>('/me'),
  logout: () => api.post<void>('/logout'),
};

export const favoriteService = {
  getFavorites: () => api.get<Track[]>('/favorites'),
  toggleFavorite: (trackId: number) => api.post<{ track_id: number; is_favorited: boolean }>(`/favorites/toggle/${trackId}`),
};

export interface HistoryEntry {
  id: number;
  played_at: string;
  track: Track;
}

export const historyService = {
  getHistory: () => api.get<HistoryEntry[]>('/history'),
  recordPlay: (trackId: number) => api.post<HistoryEntry>('/history', { track_id: trackId }),
};

export interface NowPlaying {
  station: Station;
  track: Track;
  next_track: Track | null;
  offset_seconds: number;
  cycle_started_at: string;
  status: 'playing' | 'stopped';
  last_heartbeat_at: string | null;
}

export const radioService = {
  getStations: () => api.get<Station[]>('/stations'),
  getStationBySlug: (slug: string) => api.get<Station>(`/stations/${slug}`),
  getNowPlaying: (slug: string) => api.get<NowPlaying>(`/stations/${slug}/now-playing`),
  getTracks: (stationId?: number) => api.get<Track[]>('/tracks', stationId !== undefined ? { station_id: stationId } : undefined),
};

/** URLs de mídia relativas (ex: /backgrounds/x.gif) são servidas pelo backend. */
export const mediaUrl = (url?: string | null) => (!url ? null : /^https?:\/\//.test(url) ? url : `${BACKEND_URL}/${url.replace(/^\//, '')}`);
