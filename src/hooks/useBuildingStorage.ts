import { useCallback, useEffect, useState } from 'react';
import { MAX_FLOOR, MIN_FLOOR, STORAGE_KEY } from '../data/building';
import type { BuildingState, ScreenMode } from '../types';

const DEFAULT_STATE: BuildingState = {
  floor: 19,
  sunTime: 0,
  savedFloors: [],
  plotMode: false,
  visited: {
    tower: true,
    plot: false,
    view: false,
    flat: false,
    bedroom: false,
  },
};

function clampFloor(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_STATE.floor;
  return Math.min(MAX_FLOOR, Math.max(MIN_FLOOR, Math.round(n)));
}

function clampSun(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_STATE.sunTime;
  return Math.min(100, Math.max(0, n));
}

function readInitialState(): BuildingState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<BuildingState>;

    const savedFloors = Array.isArray(parsed.savedFloors)
      ? Array.from(
          new Set(
            parsed.savedFloors
              .map(Number)
              .filter((f) => Number.isFinite(f) && f >= MIN_FLOOR && f <= MAX_FLOOR)
              .map((f) => Math.round(f)),
          ),
        ).sort((a, b) => b - a)
      : [];

    return {
      floor: clampFloor(parsed.floor),
      sunTime: clampSun(parsed.sunTime),
      savedFloors,
      plotMode: Boolean(parsed.plotMode),
      visited: {
        ...DEFAULT_STATE.visited,
        ...(parsed.visited ?? {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useBuildingStorage() {
  const [state, setState] = useState<BuildingState>(readInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }, [state]);

  const setFloor = useCallback((floor: number) => {
    setState((prev) => ({ ...prev, floor: clampFloor(floor) }));
  }, []);

  const setSunTime = useCallback((sunTime: number) => {
    setState((prev) => ({ ...prev, sunTime: clampSun(sunTime) }));
  }, []);

  const setPlotMode = useCallback((plotMode: boolean) => {
    setState((prev) => ({ ...prev, plotMode }));
  }, []);

  const markVisited = useCallback((mode: ScreenMode) => {
    setState((prev) => {
      if (prev.visited[mode]) return prev;
      return {
        ...prev,
        visited: { ...prev.visited, [mode]: true },
      };
    });
  }, []);

  const toggleSavedFloor = useCallback((floor: number): boolean => {
    const clean = clampFloor(floor);
    let added = false;
    setState((prev) => {
      const exists = prev.savedFloors.includes(clean);
      added = !exists;
      const savedFloors = exists
        ? prev.savedFloors.filter((f) => f !== clean)
        : [...prev.savedFloors, clean].sort((a, b) => b - a);
      return { ...prev, savedFloors };
    });
    return added;
  }, []);

  const removeSavedFloor = useCallback((floor: number) => {
    setState((prev) => ({
      ...prev,
      savedFloors: prev.savedFloors.filter((f) => f !== floor),
    }));
  }, []);

  const clearSavedFloors = useCallback(() => {
    setState((prev) => ({ ...prev, savedFloors: [] }));
  }, []);

  return {
    state,
    setFloor,
    setSunTime,
    setPlotMode,
    markVisited,
    toggleSavedFloor,
    removeSavedFloor,
    clearSavedFloors,
  };
}
