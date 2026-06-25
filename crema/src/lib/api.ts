/**
 * Thin client for the Crema backend. The app is local-first (it works fully
 * offline), but when a Pro user has cloud sync configured we push/pull through
 * here and use the server-side coach as the source of truth.
 *
 * Set EXPO_PUBLIC_API_URL at bundle time, or Settings.apiUrl at runtime, to a
 * reachable backend (e.g. the included Express server).
 */
import Constants from 'expo-constants';
import type { Shot, Bean } from './types';
import type { CoachResult, ShotInput } from './coach';

const ENV_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra as any)?.apiUrl ||
  '';

function base(override?: string): string {
  return (override || ENV_URL || '').replace(/\/$/, '');
}

async function req<T>(path: string, init: RequestInit, override?: string, timeoutMs = 6000): Promise<T> {
  const url = base(override) + path;
  if (!base(override)) throw new Error('No API URL configured');
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

export const api = {
  configured: (override?: string) => !!base(override),

  health: (override?: string) => req<{ ok: boolean; version: string }>('/api/health', { method: 'GET' }, override),

  coach: (input: ShotInput, override?: string) =>
    req<CoachResult>('/api/coach', { method: 'POST', body: JSON.stringify(input) }, override),

  sync: (payload: { beans: Bean[]; shots: Shot[] }, override?: string) =>
    req<{ ok: boolean; counts: { beans: number; shots: number } }>(
      '/api/sync',
      { method: 'POST', body: JSON.stringify(payload) },
      override,
    ),
};

export const API_ENV_URL = ENV_URL;
