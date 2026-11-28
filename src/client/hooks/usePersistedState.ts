import { useCallback, useState } from 'react';

export function usePersistedState<T>(
  storageKey: string,
  defaultValue: T
): [T, (next: T | ((prev: T) => T)) => void, () => void] {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return defaultValue;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return defaultValue;
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(defaultValue)) {
        return { ...defaultValue, ...(parsed as Partial<T>) };
      }
      return parsed as T;
    } catch {
      return defaultValue;
    }
  });

  const setPersisted = useCallback(
    (next: T | ((prev: T) => T)) => {
      setState((prev) => {
        const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(resolved));
        } catch {
          // Ignore quota or storage restriction errors
        }
        return resolved;
      });
    },
    [storageKey]
  );

  const reset = useCallback(() => {
    setState(defaultValue);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
  }, [defaultValue, storageKey]);

  return [state, setPersisted, reset];
}
