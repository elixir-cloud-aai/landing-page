import { act, fireEvent, render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useListPlace } from './use-list-place';

// As the entries that Next.js makes
const ROUTER = { __NA: true };
const HEIGHT = 100;

// Entries of 100 px each; jsdom has no layout
let scrolled = 0;
const scrollBy = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  scrolled = 0;
  scrollBy.mockClear();
  window.history.pushState(ROUTER, '', '/');
  vi.spyOn(window, 'scrollBy').mockImplementation(scrollBy);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const top = Number(this.textContent) * HEIGHT - scrolled;
      return { top, bottom: top + HEIGHT } as DOMRect;
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  Reflect.deleteProperty(performance, 'getEntriesByType');
});

type Props = { listKey?: string; count?: number; prerendered?: boolean };
function List({ listKey = '', count = 30, prerendered = false }: Props) {
  const container = useRef<HTMLDivElement>(null);
  useListPlace('cards', listKey, count, prerendered, container);
  return (
    <div ref={container}>
      <div>
        {Array.from({ length: count }, (_, i) => (
          <p key={i}>{i}</p>
        ))}
      </div>
    </div>
  );
}

const wait = () => act(() => vi.runAllTimers());
const leaveAt = (y: number, listKey?: string) => {
  const { unmount } = render(<List listKey={listKey} />);
  scrolled = y;
  fireEvent.scroll(window);
  wait();
  unmount();
};

describe('useListPlace', () => {
  it('goes back to the entry in view, wherever it is now', () => {
    leaveAt(1230);
    // The browser has put the window elsewhere: entry 12 was 30 px cut off
    scrolled = 500;
    render(<List prerendered />);
    wait();
    expect(scrollBy.mock.calls).toEqual([[{ top: 730, behavior: 'instant' }]]);
  });

  it('waits for the search and the entries to come back', () => {
    leaveAt(1230, 'tes');
    const { rerender } = render(<List count={12} prerendered />);
    rerender(<List count={12} listKey="tes" prerendered />);
    wait();
    expect(scrollBy).not.toHaveBeenCalled();
    rerender(<List count={24} listKey="tes" prerendered />);
    wait();
    expect(scrollBy).toHaveBeenCalledTimes(1);
    // Only once
    rerender(<List count={30} listKey="tes" prerendered />);
    wait();
    expect(scrollBy).toHaveBeenCalledTimes(1);
  });

  it('keeps the place past the end of the list', () => {
    leaveAt(3300);
    expect(window.history.state.listing['cards-place']).toEqual({
      key: '',
      index: 29,
      top: -400,
    });
  });

  it('leaves it to the browser within the site, and above the list', () => {
    leaveAt(1230);
    render(<List />).unmount();
    leaveAt(-50);
    render(<List prerendered />);
    wait();
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it.each([
    ['navigate', 0],
    ['reload', 1],
  ])('with a hash, on "%s", goes back %d times', (type, times) => {
    leaveAt(1230);
    window.history.replaceState(window.history.state, '', '/#card');
    Object.assign(performance, { getEntriesByType: () => [{ type }] });
    render(<List prerendered />);
    wait();
    expect(scrollBy).toHaveBeenCalledTimes(times);
  });
});
