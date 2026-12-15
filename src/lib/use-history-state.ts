import { useCallback, useLayoutEffect, useState } from 'react';

// Our part of `history.state`, next to what Next.js keeps there
const KEY = 'listing';

/** What the current history entry holds under `name`, if anything */
export function readHistoryState<T>(name: string): T | undefined {
  return window.history.state?.[KEY]?.[name] as T | undefined;
}

/** Stores a (serializable) value in the current history entry */
export function writeHistoryState(name: string, value: unknown) {
  const state = window.history.state;
  try {
    window.history.replaceState(
      { ...state, [KEY]: { ...state?.[KEY], [name]: value } },
      '',
    );
  } catch {
    // Safari limits how often a page may do this; only going back suffers
  }
}

/**
 * Like `useState`, but the value is also kept in the history entry of the
 * page: going back to it, or reloading it, restores the value, while a link
 * to the page starts afresh.
 */
export function useHistoryState<T>(name: string, initial: T) {
  // Prerendered pages start with `initial`; the saved value follows before
  // the browser paints
  const [value, setValue] = useState(initial);
  useLayoutEffect(() => {
    const saved = readHistoryState<T>(name);
    if (saved !== undefined) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the history is known only in the browser, after hydration
      setValue(saved);
    }
  }, [name]);

  const set = useCallback(
    (next: T) => {
      setValue(next);
      writeHistoryState(name, next);
    },
    [name],
  );
  return [value, set] as const;
}
