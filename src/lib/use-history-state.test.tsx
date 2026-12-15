import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useHistoryState } from './use-history-state';

beforeEach(() => {
  window.history.pushState(null, '', '/');
});

describe('useHistoryState', () => {
  it('restores the value in the same history entry only', () => {
    const { result, unmount } = renderHook(() => useHistoryState('query', ''));
    act(() => result.current[1]('tes'));
    expect(result.current[0]).toBe('tes');
    unmount();
    expect(
      renderHook(() => useHistoryState('query', '')).result.current[0],
    ).toBe('tes');
    window.history.pushState(null, '', '/');
    expect(
      renderHook(() => useHistoryState('query', '')).result.current[0],
    ).toBe('');
  });

  it("keeps the router's and the other values", () => {
    window.history.replaceState({ __NA: true }, '');
    const query = renderHook(() => useHistoryState('query', ''));
    const view = renderHook(() => useHistoryState('view', 'grid'));
    act(() => query.result.current[1]('tes'));
    act(() => view.result.current[1]('list'));
    expect(window.history.state).toEqual({
      __NA: true,
      listing: { query: 'tes', view: 'list' },
    });
  });

  it('works on when the browser refuses to store the value', () => {
    const refuse = vi
      .spyOn(window.history, 'replaceState')
      .mockImplementation(() => {
        throw new DOMException('Too many calls', 'SecurityError');
      });
    const { result } = renderHook(() => useHistoryState('query', ''));
    act(() => result.current[1]('tes'));
    expect(result.current[0]).toBe('tes');
    refuse.mockRestore();
  });
});
