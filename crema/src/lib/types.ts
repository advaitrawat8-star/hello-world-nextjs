import type { TasteBalance } from './coach';

export type RoastLevel = 'light' | 'medium-light' | 'medium' | 'medium-dark' | 'dark';

export interface Bean {
  id: string;
  name: string;
  roaster: string;
  origin?: string;
  process?: string;
  roastLevel: RoastLevel;
  roastDate?: string; // ISO date
  notes?: string;
  createdAt: number;
  archived?: boolean;
}

export interface Shot {
  id: string;
  beanId?: string;
  doseIn: number;
  yieldOut: number;
  timeSec: number;
  grind?: string; // grinder setting, free text e.g. "2.4"
  tempC?: number;
  targetRatio: number;
  taste?: TasteBalance;
  rating?: number; // 1-5
  notes?: string;
  createdAt: number;
  score?: number; // cached coach score
}

export interface Settings {
  defaultTargetRatio: number;
  defaultDose: number;
  targetTimeLo: number;
  targetTimeHi: number;
  isPro: boolean;
  proPlan?: 'monthly' | 'yearly' | 'lifetime';
  apiUrl?: string;
  onboarded: boolean;
}

export interface AppState {
  beans: Bean[];
  shots: Shot[];
  settings: Settings;
  currentBeanId?: string;
}

export const DEFAULT_SETTINGS: Settings = {
  defaultTargetRatio: 2,
  defaultDose: 18,
  targetTimeLo: 25,
  targetTimeHi: 32,
  isPro: false,
  onboarded: false,
};

export const FREE_SHOT_LIMIT = 15;
export const FREE_BEAN_LIMIT = 2;
