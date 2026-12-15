import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_COLUMNS } from '@/lib/card-text';
import { observed, scrollToEnd, stubScrolling } from '@/test/scroll';
import { BATCH, inBatches, LoadOnScroll } from './load-on-scroll';

beforeEach(stubScrolling);
beforeEach(() => {
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  vi.restoreAllMocks();
});

const list = (
  total: number,
  props: Partial<Parameters<typeof LoadOnScroll>[0]> = {},
) => (
  <LoadOnScroll columns={3} noun="cards" {...props}>
    {Array.from({ length: total }, (_, i) => (
      <article id={`card-${i + 1}`} key={i}>
        {i + 1}
      </article>
    ))}
  </LoadOnScroll>
);
const shown = () => screen.getAllByRole('article').length;

describe('batches', () => {
  it.each(Object.entries(CARD_COLUMNS))(
    'fill the last row of %s at every width',
    (_, columns) => {
      // CardGrid has every number of columns from one up to this
      for (let perRow = 1; perRow <= columns; perRow += 1) {
        expect(BATCH % perRow).toBe(0);
      }
    },
  );

  it('are never cut', () => {
    expect([0, 1, 24, 25, 48, 49].map(inBatches)).toEqual([
      24, 24, 24, 48, 48, 72,
    ]);
  });
});

describe('LoadOnScroll', () => {
  it('shows one batch, then one more each time the end comes near', () => {
    render(list(60));
    expect(shown()).toBe(24);
    scrollToEnd(false);
    expect(shown()).toBe(24);
    scrollToEnd();
    expect(shown()).toBe(48);
    scrollToEnd();
    expect(shown()).toBe(60);
    expect(observed()).toBe(0);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows a short list at once', () => {
    render(list(BATCH));
    expect(shown()).toBe(BATCH);
    expect(observed()).toBe(0);
  });

  it('announces what was loaded, but not the first batch', () => {
    render(list(60));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    scrollToEnd();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing 48 of 60 cards',
    );
    scrollToEnd();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Showing 60 of 60 cards',
    );
  });

  it('keeps the focus when more load', () => {
    render(
      <LoadOnScroll columns={3} noun="cards">
        {Array.from({ length: 60 }, (_, i) => (
          <button key={i}>{`Card ${i + 1}`}</button>
        ))}
      </LoadOnScroll>,
    );
    const last = screen.getByRole('button', { name: 'Card 24' });
    last.focus();
    scrollToEnd();
    expect(last).toHaveFocus();
    expect(last.nextElementSibling).toHaveTextContent('Card 25');
  });

  it('starts again from the first batch when the search changes', () => {
    const { rerender } = render(list(60));
    scrollToEnd();
    rerender(list(50, { resetKey: 'tes' }));
    expect(shown()).toBe(24);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    scrollToEnd();
    expect(shown()).toBe(48);
  });

  it('keeps what is loaded when the view changes to one per row', () => {
    const { container, rerender } = render(list(60));
    scrollToEnd();
    rerender(list(60, { columns: undefined }));
    expect(shown()).toBe(48);
    expect(container.querySelector('[data-card-grid]')).toBeNull();
    scrollToEnd();
    expect(shown()).toBe(60);
  });

  it('shows at least the entries asked for, in full rows', () => {
    const { rerender } = render(list(60));
    rerender(list(60, { atLeast: 30 }));
    expect(shown()).toBe(48);
  });

  it('restores what was loaded when the visitor comes back', () => {
    const { unmount } = render(list(60, { resetKey: 'tes' }));
    scrollToEnd();
    unmount();
    const { unmount: leave } = render(list(60, { resetKey: 'tes' }));
    expect(shown()).toBe(48);
    leave();
    // A new visit is another history entry
    window.history.pushState(null, '', '/');
    render(list(60, { resetKey: 'tes' }));
    expect(shown()).toBe(24);
  });

  it('waits for the search and filters to come back as well', () => {
    const { unmount } = render(list(60, { resetKey: 'tes' }));
    scrollToEnd();
    unmount();
    // Prerendered pages start without them, and they may come one by one
    const { rerender } = render(list(60));
    expect(shown()).toBe(24);
    rerender(list(60, { resetKey: 'te' }));
    expect(shown()).toBe(24);
    rerender(list(60, { resetKey: 'tes' }));
    expect(shown()).toBe(48);
  });

  it('has all entries in the prerendered page', () => {
    const html = renderToString(list(60));
    expect(html.match(/<article/g)).toHaveLength(60);
  });

  it('shows all entries where scrolling cannot be observed', () => {
    Reflect.deleteProperty(window, 'IntersectionObserver');
    render(list(60));
    expect(shown()).toBe(60);
  });

  it('loads up to the entry that the URL names', () => {
    window.history.replaceState(null, '', '/#card-30');
    render(list(60));
    expect(shown()).toBe(48);
  });

  it('keeps the entries a visitor scrolled to before the script ran', () => {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(2000);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        return { top: Number(this.textContent) <= 30 ? 0 : 5000 } as DOMRect;
      },
    );
    render(list(60));
    expect(shown()).toBe(48);
  });

  it('loads all and goes there when a link names a later entry', async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(list(60));
    window.history.replaceState(null, '', '/#card-55');
    fireEvent(window, new Event('hashchange'));
    expect(shown()).toBe(60);
    await vi.waitFor(() =>
      expect(scrollIntoView.mock.contexts).toEqual([
        document.getElementById('card-55'),
      ]),
    );
  });
});

describe('card pages', () => {
  const sources = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        return sources(path);
      }
      return path.endsWith('.tsx') && !path.endsWith('.test.tsx') ? [path] : [];
    });

  it('all list their cards through LoadOnScroll', () => {
    const direct = sources(join(process.cwd(), 'src'))
      .filter((path) => readFileSync(path, 'utf8').includes('<CardGrid'))
      .map((path) => basename(path));
    expect(direct).toEqual(['load-on-scroll.tsx']);
  });
});
