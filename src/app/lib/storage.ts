"use client";

import { useCallback, useEffect, useState } from "react";
import { AppState, EMPTY_STATE } from "./types";

const STORAGE_KEY = "relentless.state.v1";

function load(): AppState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as AppState;
    return { ...EMPTY_STATE, ...parsed };
  } catch {
    return EMPTY_STATE;
  }
}

/**
 * App state backed by localStorage. `ready` is false until the first
 * client-side hydration completes so we never flash mismatched markup.
 */
export function useAppState() {
  const [state, setState] = useState<AppState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable (private mode); fail quietly */
    }
  }, [state, ready]);

  const reset = useCallback(() => setState(EMPTY_STATE), []);

  return { state, setState, ready, reset };
}
