import { useEffect, useLayoutEffect, useState } from 'react';

// Our part of `history.state`, next to what Next.js keeps there
const KEY = 'listing';

/**
 * Save only after a pause (ms) in typing or scrolling: Safari limits how often
 * a page may call replaceState, and Next.js needs it, too.
 */
export const SAVE_DELAY: number = 300;

/** What the current history entry holds under `name`, if anything */
export function readHistoryState<T>(name: string): T | undefined {
  return window.history.state?.[KEY]?.[name] as T | undefined;
}

/** Keeps a (serializable) value under `name` in the current history entry */
export function writeHistoryState(name: string, value: unknown): void {
  const state = window.history.state;
  // Entries without Next.js's mark (e.g. of a hash typed into the address bar)
  // aren't its own: it reloads the page when it comes back to one with a
  // foreign state
  if (
    !state?.__NA ||
    JSON.stringify(value) === JSON.stringify(readHistoryState(name))
  ) {
    return;
  }
  try {
    window.history.replaceState(
      { ...state, [KEY]: { ...state[KEY], [name]: value } },
      '',
    );
  } catch {
    // The browser's limit was hit; only going back suffers
  }
}

/**
 * Keeps a (serializable) value in the current history entry.
 * @param value `undefined` for the default, which needs no saving
 */
export function useSaveInHistory(name: string, value: unknown): void {
  useEffect(() => {
    const save = () => writeHistoryState(name, value);
    let timer = window.setTimeout(save, SAVE_DELAY);
    const cancel = () => window.clearTimeout(timer);
    // Before a link is followed, and again a little later if this page is
    // still there: for a link to the same page, Next.js drops what was saved
    const onClick = () => {
      save();
      cancel();
      timer = window.setTimeout(save, SAVE_DELAY);
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('pagehide', save);
    // By then, the current entry is another one
    window.addEventListener('popstate', cancel);
    return () => {
      cancel();
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('pagehide', save);
      window.removeEventListener('popstate', cancel);
    };
  }, [name, value]);
}

/**
 * Like `useState`, but the value is also kept in the history entry of the
 * page: going back to it, or reloading it, restores the value, while a link
 * to the page starts afresh.
 */
export function useHistoryState<T>(
  name: string,
  initial: T,
): [T, (next: T) => void] {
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
  useSaveInHistory(name, value === initial ? undefined : value);
  return [value, setValue];
}
