'use client';

import {
  Children,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { CardColumns } from '@/lib/card-text';
import { readHistoryState, useSaveInHistory } from '@/lib/use-history-state';
import { useListPlace } from '@/lib/use-list-place';
import { CardGrid } from './card';

/**
 * The entries per batch. Divisible by every number of columns a CardGrid can
 * have (1, 2 or 3), so the last row is full at every width while more follow.
 */
export const BATCH: number = 24;

// The next batch loads 1000 px before the visitor reaches the end. The top
// margin stands for "any distance": after a jump past the end (End key,
// scrollbar), the end of the list is above the window
const ROOT_MARGIN = '1000000px 0px 1000px 0px';

/** The number of entries in the batches that hold the first `entries` */
export const inBatches = (entries: number): number =>
  Math.max(1, Math.ceil(entries / BATCH)) * BATCH;

/** The element that the URL's hash names, if it is on the page */
function hashTarget(): Element | null {
  const hash = window.location.hash.slice(1);
  if (!hash) {
    return null;
  }
  try {
    // Ids may be percent-encoded themselves (contributors)
    return (
      document.getElementById(hash) ??
      document.getElementById(decodeURIComponent(hash))
    );
  } catch {
    return null;
  }
}

/** The entries up to the one that holds `target`; 0 if none does */
const entriesUpTo = (target: Element, list: Element): number =>
  Array.from(list.children).findIndex((entry) => entry.contains(target)) + 1;

/** The entries up to the last one that the visitor has scrolled to */
const entriesScrolledTo = (list: Element): number =>
  window.scrollY > 0
    ? Array.from(list.children).filter(
        (entry) => entry.getBoundingClientRect().top < window.innerHeight,
      ).length
    : 0;

const subscribeToNothing = () => () => {};

// The entries shown for one search and filter selection (`key`)
type Shown = { key: string; count: number };

/**
 * A list of cards that loads on scroll, in batches that fill their last row.
 * The prerendered page holds all entries, so that they are reachable without
 * JavaScript; the list is cut to the first batch once the script runs, if the
 * browser can observe scrolling. See "Cards" in the README.
 */
export function LoadOnScroll({
  noun,
  columns,
  resetKey = '',
  reveal,
  empty,
  children,
}: {
  // Names the entries, e.g. "contributors"; unique on its page
  noun: string;
  // The columns of the card grid; without it, one entry per row (list view)
  columns?: CardColumns;
  // The search and filters: a change starts again from the first batch
  resetKey?: string;
  // Load up to this position (from 1), once for each new object: keep it in
  // a state, don't create it while rendering
  reveal?: { position: number };
  // Shown instead of the list if there are no entries. Keep the list mounted:
  // a new one restores what the visitor had loaded before
  empty?: ReactNode;
  children: ReactNode;
}) {
  const entries = Children.toArray(children);
  const total = entries.length;

  // null: all entries, as prerendered, to find out how many are needed (or
  // for good, if scrolling can't be observed)
  const [shown, setShown] = useState<Shown | null>(null);
  // What to go back to, once the saved search and filters are back as well
  const [saved, setSaved] = useState<Shown | null>(null);
  const [revealed, setRevealed] = useState(reveal);
  // Whether to announce the number of entries: after loading more
  const [announced, setAnnounced] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  // While looking for a linked entry: how many entries were shown before
  const shownBefore = useRef(0);
  // Whether this is the prerendered page, not one reached within the site
  const hydrating = useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true,
  );
  const [prerendered] = useState(hydrating);

  if (shown) {
    let next = shown;
    if (shown.key !== resetKey) {
      next = { key: resetKey, count: BATCH };
      if (saved?.key === resetKey) {
        next = saved;
        setSaved(null);
      }
      setAnnounced(false);
    }
    if (reveal && reveal !== revealed) {
      const count = Math.max(next.count, inBatches(reveal.position));
      next = { key: resetKey, count };
      setRevealed(reveal);
    }
    if (next !== shown) {
      setShown(next);
    }
  }

  const count = shown?.count ?? total;
  const hasMore = count < total;

  // All entries are there: cut them to those needed, before the browser paints
  useLayoutEffect(() => {
    if (shown || !('IntersectionObserver' in window)) {
      return;
    }
    const list = container.current!.firstElementChild!;
    const target = hashTarget();
    const linked = target ? entriesUpTo(target, list) : 0;
    if (shownBefore.current) {
      const needed = Math.max(shownBefore.current, inBatches(linked));
      shownBefore.current = 0;
      setShown({ key: resetKey, count: needed });
      if (linked) {
        target!.scrollIntoView();
      }
      return;
    }
    // On a page reached by a link, the window is still where the last page was
    const scrolledTo = prerendered ? entriesScrolledTo(list) : 0;
    const needed = inBatches(Math.max(linked, scrolledTo));
    // Going back (or reloading): as many as before
    const before = readHistoryState<Shown>(noun);
    if (before?.key === resetKey) {
      setShown({ key: resetKey, count: Math.max(before.count, needed) });
    } else {
      setShown({ key: resetKey, count: needed });
      setSaved(before ?? null);
    }
  }, [shown, resetKey, noun, prerendered]);

  const worthSaving = !!shown && shown.count > BATCH;
  useSaveInHistory(noun, worthSaving ? shown : undefined);
  useListPlace(noun, resetKey, shown?.count, prerendered, container);

  // A new observer after every batch: it reports at once if the end is still
  // within reach
  useEffect(() => {
    if (!hasMore) {
      return;
    }
    const observer = new IntersectionObserver(
      (changes) => {
        if (changes.some((change) => change.isIntersecting)) {
          setShown({ key: resetKey, count: count + BATCH });
          setAnnounced(true);
        }
      },
      { rootMargin: ROOT_MARGIN },
    );
    observer.observe(sentinel.current!);
    return () => observer.disconnect();
  }, [hasMore, count, resetKey]);

  // A link to something that isn't on the page: maybe an entry further down
  useEffect(() => {
    if (!hasMore) {
      return;
    }
    const onHashChange = () => {
      if (window.location.hash && !hashTarget()) {
        shownBefore.current = count;
        setShown(null);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [hasMore, count]);

  const visible = entries.slice(0, count);
  return (
    <div ref={container}>
      {total === 0 ? (
        empty
      ) : columns ? (
        <CardGrid columns={columns}>{visible}</CardGrid>
      ) : (
        <div className="flex flex-col gap-3">{visible}</div>
      )}
      {hasMore && <div aria-hidden data-testid="load-more" ref={sentinel} />}
      <p className="sr-only" role="status">
        {announced && `Showing ${Math.min(count, total)} of ${total} ${noun}`}
      </p>
    </div>
  );
}
