import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';
import {
  readHistoryState,
  SAVE_DELAY,
  writeHistoryState,
} from './use-history-state';

// The entry in view (its index) and how far its top is from the window's, for
// one search and filter selection (`key`)
type Place = { key: string; index: number; top: number };

const topOf = (element: Element): number => element.getBoundingClientRect().top;

/** The place in the list; `undefined` above it, where nothing can shift */
function currentPlace(list: Element, key: string): Place | undefined {
  const entries = Array.from(list.children);
  if (!entries.length || topOf(entries[0]) > 0) {
    return undefined;
  }
  const inView = entries.findIndex(
    (entry) => entry.getBoundingClientRect().bottom > 0,
  );
  // Past the end: from the last entry
  const index = inView < 0 ? entries.length - 1 : inView;
  return { key, index, top: Math.round(topOf(entries[index])) };
}

/** Whether the visitor came by a link to a place on the page */
function followedHash(): boolean {
  const [navigation] = performance.getEntriesByType?.('navigation') ?? [];
  const type = (navigation as PerformanceNavigationTiming | undefined)?.type;
  return !!window.location.hash && type === 'navigate';
}

/**
 * Brings the visitor back to the entry they were at when the page is loaded
 * again. Browsers do so, too, but they look for it in the prerendered page,
 * which lists all entries: with a search or filter, it is elsewhere there.
 * @param key the search and filters
 * @param count the entries shown, once that is known
 * @param prerendered whether the page was loaded, not reached within the site
 *   (there, the browser gets it right)
 */
export function useListPlace(
  name: string,
  key: string,
  count: number | undefined,
  prerendered: boolean,
  container: RefObject<HTMLElement | null>,
): void {
  const toRestore = useRef<Place | undefined>(undefined);

  useLayoutEffect(() => {
    if (prerendered && !followedHash()) {
      toRestore.current = readHistoryState<Place>(`${name}-place`);
    }
  }, [prerendered, name]);

  // When the search, filters and entries are back
  useLayoutEffect(() => {
    const place = toRestore.current;
    if (!place || place.key !== key || !count || place.index >= count) {
      return;
    }
    toRestore.current = undefined;
    // After everything else that changes the page when the script starts
    window.requestAnimationFrame(() => {
      const entry = container.current?.firstElementChild?.children[place.index];
      if (entry) {
        window.scrollBy({ top: topOf(entry) - place.top, behavior: 'instant' });
      }
    });
  }, [key, count, container]);

  useEffect(() => {
    let timer: number;
    const cancel = () => window.clearTimeout(timer);
    const save = () => {
      const list = container.current?.firstElementChild;
      if (list) {
        writeHistoryState(`${name}-place`, currentPlace(list, key));
      }
    };
    const saveSoon = () => {
      cancel();
      timer = window.setTimeout(save, SAVE_DELAY);
    };
    saveSoon();
    window.addEventListener('scroll', saveSoon, { passive: true });
    // By then, the current entry is another one
    window.addEventListener('popstate', cancel);
    return () => {
      cancel();
      window.removeEventListener('scroll', saveSoon);
      window.removeEventListener('popstate', cancel);
    };
  }, [name, key, container]);
}
