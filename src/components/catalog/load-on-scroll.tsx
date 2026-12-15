'use client';

import {
  Children,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type { CardColumns } from '@/lib/card-text';
import { readHistoryState, writeHistoryState } from '@/lib/use-history-state';
import { CardGrid } from './card';

// Divisible by every number of columns a CardGrid can have (1, 2 or 3), so
// the last row is full at every width while more entries follow
export const BATCH = 24;

// The next batch loads this far before the visitor reaches the end. The huge
// margin at the top covers jumps past the end (End key, scrollbar)
const ROOT_MARGIN = '1000000px 0px 1000px 0px';

/** The number of entries in the batches that hold the first `entries` */
export const inBatches = (entries: number) =>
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

/**
 * How many entries the visitor already needs when the script starts: up to
 * the one the URL's hash names, and up to the last one scrolled to.
 */
function entriesInUse(list: Element): number {
  const entries = Array.from(list.children);
  const target = hashTarget();
  const linked = entries.findIndex(
    (entry) => !!target && entry.contains(target),
  );
  const scrolledTo =
    window.scrollY > 0
      ? entries.filter(
          (entry) => entry.getBoundingClientRect().top < window.innerHeight,
        ).length
      : 0;
  return Math.max(linked + 1, scrolledTo);
}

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
  atLeast = 0,
  children,
}: {
  // Names the entries, e.g. "contributors"; unique on its page
  noun: string;
  // The columns of the card grid; without it, one entry per row (list view)
  columns?: CardColumns;
  // The search and filters: a change starts again from the first batch
  resetKey?: string;
  // Show at least this many entries, e.g. to scroll to one of them
  atLeast?: number;
  children: ReactNode;
}) {
  const entries = Children.toArray(children);
  const total = entries.length;

  // null: all entries (prerendered, or scrolling can't be observed)
  const [shown, setShown] = useState<Shown | null>(null);
  // What to go back to, once the saved search and filters are back as well
  const [saved, setSaved] = useState<Shown | null>(null);
  // The number of entries to announce after loading more
  const [announced, setAnnounced] = useState<Shown | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  // Another search or filter selection: start again
  if (shown && shown.key !== resetKey) {
    setShown(saved?.key === resetKey ? saved : { key: resetKey, count: BATCH });
    setAnnounced(null);
  }

  const count = shown ? Math.max(shown.count, inBatches(atLeast)) : total;
  const hasMore = count < total;

  // Before the first paint of a page reached by a link within the site
  useLayoutEffect(() => {
    if (!('IntersectionObserver' in window)) {
      return;
    }
    const inUse = inBatches(
      entriesInUse(container.current!.firstElementChild!),
    );
    // Going back (or reloading): as many as before
    const before = readHistoryState<Shown>(noun);
    if (before?.key === resetKey) {
      setShown({ key: resetKey, count: Math.max(before.count, inUse) });
    } else {
      setShown({ key: resetKey, count: inUse });
      setSaved(before ?? null);
    }
    // Once, when the script starts
  }, []);

  useEffect(() => {
    if (shown) {
      writeHistoryState(noun, { key: resetKey, count });
    }
  }, [shown, noun, resetKey, count]);

  // A new observer after every batch: it reports at once if the end is still
  // within reach
  useEffect(() => {
    if (!hasMore) {
      return;
    }
    const observer = new IntersectionObserver(
      (changes) => {
        if (changes.some((change) => change.isIntersecting)) {
          const next = { key: resetKey, count: count + BATCH };
          setShown(next);
          setAnnounced(next);
        }
      },
      { rootMargin: ROOT_MARGIN },
    );
    observer.observe(sentinel.current!);
    return () => observer.disconnect();
  }, [hasMore, count, resetKey]);

  // A link to an entry that isn't loaded yet: load all, then go there
  useEffect(() => {
    if (!hasMore) {
      return;
    }
    const onHashChange = () => {
      if (window.location.hash && !hashTarget()) {
        setShown({ key: resetKey, count: inBatches(total) });
        window.requestAnimationFrame(() => hashTarget()?.scrollIntoView());
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [hasMore, resetKey, total]);

  const visible = entries.slice(0, count);
  return (
    <div ref={container}>
      {columns ? (
        <CardGrid columns={columns}>{visible}</CardGrid>
      ) : (
        <div className="flex flex-col gap-3">{visible}</div>
      )}
      {hasMore && <div aria-hidden data-testid="load-more" ref={sentinel} />}
      <p className="sr-only" role="status">
        {announced?.key === resetKey &&
          `Showing ${Math.min(count, total)} of ${total} ${noun}`}
      </p>
    </div>
  );
}
