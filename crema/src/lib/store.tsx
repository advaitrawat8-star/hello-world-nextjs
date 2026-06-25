import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Bean, DEFAULT_SETTINGS, Settings, Shot } from './types';
import { uid } from './format';
import { coach } from './coach';

const STORAGE_KEY = 'crema.state.v1';

type Action =
  | { type: 'hydrate'; state: AppState }
  | { type: 'addBean'; bean: Bean }
  | { type: 'updateBean'; id: string; patch: Partial<Bean> }
  | { type: 'archiveBean'; id: string }
  | { type: 'addShot'; shot: Shot }
  | { type: 'deleteShot'; id: string }
  | { type: 'setCurrentBean'; id?: string }
  | { type: 'updateSettings'; patch: Partial<Settings> }
  | { type: 'reset' };

function withScore(shot: Shot): Shot {
  const res = coach({
    doseIn: shot.doseIn,
    yieldOut: shot.yieldOut,
    timeSec: shot.timeSec,
    targetRatio: shot.targetRatio,
    taste: shot.taste,
  });
  return { ...shot, score: res.score };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'hydrate':
      return action.state;
    case 'addBean':
      return {
        ...state,
        beans: [action.bean, ...state.beans],
        currentBeanId: state.currentBeanId ?? action.bean.id,
      };
    case 'updateBean':
      return {
        ...state,
        beans: state.beans.map((b) => (b.id === action.id ? { ...b, ...action.patch } : b)),
      };
    case 'archiveBean': {
      const beans = state.beans.map((b) => (b.id === action.id ? { ...b, archived: true } : b));
      const nextCurrent =
        state.currentBeanId === action.id ? beans.find((b) => !b.archived)?.id : state.currentBeanId;
      return { ...state, beans, currentBeanId: nextCurrent };
    }
    case 'addShot':
      return { ...state, shots: [withScore(action.shot), ...state.shots] };
    case 'deleteShot':
      return { ...state, shots: state.shots.filter((s) => s.id !== action.id) };
    case 'setCurrentBean':
      return { ...state, currentBeanId: action.id };
    case 'updateSettings':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'reset':
      return seed();
    default:
      return state;
  }
}

/** First-run demo content so the app feels alive on opening. */
function seed(): AppState {
  const beanA: Bean = {
    id: uid('b_'),
    name: 'Kilimanjaro Peaberry',
    roaster: 'Ember & Oak',
    origin: 'Tanzania',
    process: 'Washed',
    roastLevel: 'medium-light',
    roastDate: new Date(Date.now() - 9 * 86400000).toISOString(),
    notes: 'Black cherry, cocoa nib, juicy finish.',
    createdAt: Date.now() - 9 * 86400000,
  };
  const beanB: Bean = {
    id: uid('b_'),
    name: 'Decaf Sol',
    roaster: 'Ember & Oak',
    origin: 'Colombia',
    process: 'Sugarcane EA',
    roastLevel: 'medium',
    roastDate: new Date(Date.now() - 16 * 86400000).toISOString(),
    notes: 'Caramel, red apple. Great after dinner.',
    createdAt: Date.now() - 16 * 86400000,
  };

  const mk = (over: Partial<Shot>, ageHrs: number): Shot =>
    withScore({
      id: uid('s_'),
      beanId: beanA.id,
      doseIn: 18,
      yieldOut: 36,
      timeSec: 28,
      grind: '2.4',
      tempC: 93,
      targetRatio: 2,
      createdAt: Date.now() - ageHrs * 3600000,
      ...over,
    });

  const shots: Shot[] = [
    mk({ yieldOut: 30, timeSec: 19, taste: 'sour', grind: '2.8', rating: 2 }, 72),
    mk({ yieldOut: 34, timeSec: 23, taste: 'slightlySour', grind: '2.6', rating: 3 }, 48),
    mk({ yieldOut: 36, timeSec: 27, taste: 'balanced', grind: '2.4', rating: 4 }, 26),
    mk({ yieldOut: 41, timeSec: 38, taste: 'bitter', grind: '2.1', rating: 2 }, 20),
    mk({ yieldOut: 37, timeSec: 29, taste: 'balanced', grind: '2.4', rating: 5, notes: 'Syrupy. The one.' }, 3),
  ];

  return {
    beans: [beanA, beanB],
    shots,
    settings: { ...DEFAULT_SETTINGS },
    currentBeanId: beanA.id,
  };
}

interface StoreContextValue {
  state: AppState;
  ready: boolean;
  addBean: (b: Omit<Bean, 'id' | 'createdAt'>) => Bean;
  updateBean: (id: string, patch: Partial<Bean>) => void;
  archiveBean: (id: string) => void;
  addShot: (s: Omit<Shot, 'id' | 'createdAt'>) => Shot;
  deleteShot: (id: string) => void;
  setCurrentBean: (id?: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined as unknown as AppState, seed);
  const readyRef = useRef(false);
  const [ready, setReady] = React.useState(false);

  // Hydrate from disk once.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && alive) {
          const parsed = JSON.parse(raw) as AppState;
          // merge settings defaults forward-compat
          parsed.settings = { ...DEFAULT_SETTINGS, ...parsed.settings };
          dispatch({ type: 'hydrate', state: parsed });
        }
      } catch {
        // fall back to seed already in state
      } finally {
        readyRef.current = true;
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Persist on change (after hydration).
  useEffect(() => {
    if (!readyRef.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      ready,
      addBean: (b) => {
        const bean: Bean = { ...b, id: uid('b_'), createdAt: Date.now() };
        dispatch({ type: 'addBean', bean });
        return bean;
      },
      updateBean: (id, patch) => dispatch({ type: 'updateBean', id, patch }),
      archiveBean: (id) => dispatch({ type: 'archiveBean', id }),
      addShot: (s) => {
        const shot: Shot = { ...s, id: uid('s_'), createdAt: Date.now() };
        dispatch({ type: 'addShot', shot });
        return shot;
      },
      deleteShot: (id) => dispatch({ type: 'deleteShot', id }),
      setCurrentBean: (id) => dispatch({ type: 'setCurrentBean', id }),
      updateSettings: (patch) => dispatch({ type: 'updateSettings', patch }),
      resetAll: () => dispatch({ type: 'reset' }),
    }),
    [state, ready],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

// ---- derived selectors ----------------------------------------------------

export function useBeans(includeArchived = false): Bean[] {
  const { state } = useStore();
  return state.beans.filter((b) => includeArchived || !b.archived);
}

export function useCurrentBean(): Bean | undefined {
  const { state } = useStore();
  return state.beans.find((b) => b.id === state.currentBeanId) ?? state.beans.find((b) => !b.archived);
}

export function useShotsForBean(beanId?: string): Shot[] {
  const { state } = useStore();
  if (!beanId) return state.shots;
  return state.shots.filter((s) => s.beanId === beanId);
}
