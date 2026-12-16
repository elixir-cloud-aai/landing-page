import { act } from '@testing-library/react';
import { vi } from 'vitest';

// Scrolling for tests: jsdom has no layout, so tests say what comes into view
class FakeObserver {
  static active = new Set<FakeObserver>();
  constructor(private callback: IntersectionObserverCallback) {}
  notify(isIntersecting: boolean) {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
  observe() {
    FakeObserver.active.add(this);
  }
  disconnect() {
    FakeObserver.active.delete(this);
  }
}

/** Replaces IntersectionObserver; pass it to `beforeEach`, which undoes it */
export function stubScrolling() {
  const original = window.IntersectionObserver;
  FakeObserver.active.clear();
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  return () => {
    vi.stubGlobal('IntersectionObserver', original);
  };
}

/** What the page observes has come into view, or (false) has not */
export const scrollToEnd = (reached = true) =>
  act(() =>
    [...FakeObserver.active].forEach((observer) => observer.notify(reached)),
  );

/** How many elements the page observes */
export const observed = () => FakeObserver.active.size;
