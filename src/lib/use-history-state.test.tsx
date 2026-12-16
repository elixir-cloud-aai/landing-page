import { act, fireEvent, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useHistoryState } from './use-history-state';

// As the entries that Next.js makes
const ROUTER = { __NA: true };

beforeEach(() => {
  vi.useFakeTimers();
  window.history.pushState(ROUTER, '', '/');
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const renderState = (name: string, initial: string) =>
  renderHook(() => useHistoryState(name, initial)).result;
const wait = () => act(() => vi.runAllTimers());

describe('useHistoryState', () => {
  it('restores the value in the same history entry only', () => {
    const query = renderState('query', '');
    act(() => query.current[1]('tes'));
    expect(query.current[0]).toBe('tes');
    wait();
    expect(renderState('query', '').current[0]).toBe('tes');
    window.history.pushState(ROUTER, '', '/');
    expect(renderState('query', '').current[0]).toBe('');
  });

  it("keeps the router's and the other values", () => {
    const query = renderState('query', '');
    const view = renderState('view', 'grid');
    act(() => query.current[1]('tes'));
    act(() => view.current[1]('list'));
    wait();
    expect(window.history.state).toEqual({
      ...ROUTER,
      listing: { query: 'tes', view: 'list' },
    });
    act(() => query.current[1](''));
    wait();
    expect(renderState('query', '').current[0]).toBe('');
  });

  it('saves once after typing, and nothing for the initial value', () => {
    const save = vi.spyOn(window.history, 'replaceState');
    const query = renderState('query', '');
    wait();
    expect(save).not.toHaveBeenCalled();
    ['t', 'te', 'tes'].forEach((text) => act(() => query.current[1](text)));
    wait();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a link is followed', () => fireEvent.click(document.body)],
    ['the page is left', () => fireEvent(window, new Event('pagehide'))],
  ])('saves at once when %s', (_, leave) => {
    const query = renderState('query', '');
    act(() => query.current[1]('tes'));
    wait();
    // Next.js drops it when a link leads to the same page
    window.history.replaceState(ROUTER, '');
    leave();
    expect(window.history.state.listing).toEqual({ query: 'tes' });
  });

  it('saves nothing into the entry that the visitor goes back to', () => {
    const query = renderState('query', '');
    act(() => query.current[1]('tes'));
    fireEvent(window, new PopStateEvent('popstate'));
    wait();
    expect(window.history.state).toEqual(ROUTER);
  });

  it('saves again after a link that leads to the same page', () => {
    const query = renderState('query', '');
    act(() => query.current[1]('tes'));
    wait();
    fireEvent.click(document.body);
    window.history.replaceState(ROUTER, '');
    wait();
    expect(window.history.state.listing).toEqual({ query: 'tes' });
  });

  it.each([null, {}])('leaves an entry with the state %j alone', (state) => {
    window.history.replaceState(state, '');
    const query = renderState('query', '');
    act(() => query.current[1]('tes'));
    wait();
    expect(window.history.state).toEqual(state);
  });

  it('works on when the browser refuses to store the value', () => {
    vi.spyOn(window.history, 'replaceState').mockImplementation(() => {
      throw new DOMException('Too many calls', 'SecurityError');
    });
    const query = renderState('query', '');
    act(() => query.current[1]('tes'));
    wait();
    expect(query.current[0]).toBe('tes');
  });
});
