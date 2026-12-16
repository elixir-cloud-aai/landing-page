import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_COLUMNS } from '@/lib/card-text';
import { observed, scrollToEnd, stubScrolling } from '@/test/scroll';
import productsData from '@/data/product.json';
import standardsData from '@/data/standards.json';
import { ProductCatalog } from './product-catalog';
import { StandardCatalog } from './standard-card';
import type { Product, Standard } from './types';
import { BATCH, inBatches, LoadOnScroll } from './load-on-scroll';

// As the history entries that Next.js makes
const ROUTER = { __NA: true };

beforeEach(stubScrolling);
beforeEach(() => {
  window.history.replaceState(ROUTER, '', '/');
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
// Following a link saves the state before the page goes away
const leave = ({ unmount }: { unmount: () => void }) => {
  fireEvent.click(document.body);
  unmount();
};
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

  it('reveals an entry once, in full rows', () => {
    const { rerender } = render(list(60));
    const reveal = { position: 30 };
    rerender(list(60, { reveal }));
    expect(shown()).toBe(48);
    // Another search, and back: from the first batch again
    rerender(list(50, { reveal, resetKey: 'tes' }));
    expect(shown()).toBe(24);
    rerender(list(60, { reveal }));
    expect(shown()).toBe(24);
    // The same entry again, together with the end of a search
    rerender(list(50, { reveal, resetKey: 'tes' }));
    rerender(list(60, { reveal: { position: 30 } }));
    expect(shown()).toBe(48);
  });

  it('starts again after a search without results', () => {
    const empty = <p>Nothing found</p>;
    const { rerender } = render(list(60, { empty }));
    expect(screen.queryByText('Nothing found')).toBeNull();
    scrollToEnd();
    fireEvent.click(document.body);
    rerender(list(0, { empty, resetKey: 'nope' }));
    expect(screen.getByText('Nothing found')).toBeInTheDocument();
    rerender(list(60, { empty }));
    expect(shown()).toBe(24);
  });

  it('restores what was loaded when the visitor comes back', () => {
    const first = render(list(60, { resetKey: 'tes' }));
    scrollToEnd();
    leave(first);
    const second = render(list(60, { resetKey: 'tes' }));
    expect(shown()).toBe(48);
    leave(second);
    // A new visit is another history entry
    window.history.pushState(ROUTER, '', '/');
    render(list(60, { resetKey: 'tes' }));
    expect(shown()).toBe(24);
  });

  it('waits for the search and filters to come back as well', () => {
    const first = render(list(60, { resetKey: 'tes' }));
    scrollToEnd();
    leave(first);
    // Prerendered pages start without them, and they may come one by one
    const { rerender } = render(list(60));
    expect(shown()).toBe(24);
    rerender(list(60, { resetKey: 'te' }));
    expect(shown()).toBe(24);
    rerender(list(60, { resetKey: 'tes' }));
    expect(shown()).toBe(48);
    // Only once: the same search later on starts again
    rerender(list(60));
    rerender(list(60, { resetKey: 'tes' }));
    expect(shown()).toBe(24);
  });

  it('saves nothing while the first batch is enough', () => {
    leave(render(list(60)));
    expect(window.history.state).toEqual(ROUTER);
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

  describe('with the window scrolled down', () => {
    beforeEach(() => {
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(2000);
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
        function (this: Element) {
          return { top: Number(this.textContent) <= 30 ? 0 : 5000 } as DOMRect;
        },
      );
    });

    it('keeps the entries scrolled to before the script ran', () => {
      const container = document.createElement('div');
      document.body.append(container);
      container.innerHTML = renderToString(list(60));
      render(list(60), { container, hydrate: true });
      expect(shown()).toBe(48);
      container.remove();
    });

    it('starts from the first batch on a page reached by a link', () => {
      // The window is still where the last page was
      render(list(60));
      expect(shown()).toBe(24);
    });
  });

  describe('following a link on the page', () => {
    const scrollIntoView = vi.fn();
    const follow = (hash: string) => {
      window.history.replaceState(ROUTER, '', `/${hash}`);
      fireEvent(window, new Event('hashchange'));
    };
    beforeEach(() => {
      scrollIntoView.mockClear();
      Element.prototype.scrollIntoView = scrollIntoView;
    });

    it('loads up to the entry it names and goes there', () => {
      render(list(80));
      follow('#card-30');
      expect(shown()).toBe(48);
      expect(scrollIntoView.mock.contexts).toEqual([
        document.getElementById('card-30'),
      ]);
    });

    it('loads nothing if it names no entry', () => {
      render(list(80));
      scrollToEnd();
      follow('#nope');
      expect(shown()).toBe(48);
      expect(scrollIntoView).not.toHaveBeenCalled();
      scrollToEnd();
      expect(shown()).toBe(72);
    });
  });
});

describe('catalogs', () => {
  const copies = <T extends { id: string; name: string }>(entry: T): T[] =>
    Array.from({ length: 60 }, (_, i) => ({
      ...entry,
      id: `copy-${i}`,
      name: `${entry.name} ${i}`,
    }));

  it.each([
    [
      'products',
      <ProductCatalog
        key="products"
        products={copies(productsData.products[0] as Product)}
      />,
    ],
    [
      'standards',
      <StandardCatalog
        key="standards"
        standards={copies(standardsData.standards[0] as Standard)}
      />,
    ],
  ])('load %s on scroll, and start again on a search', (_, catalog) => {
    render(catalog);
    expect(shown()).toBe(24);
    scrollToEnd();
    expect(shown()).toBe(48);
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'no such entry' } });
    expect(screen.queryAllByRole('article')).toEqual([]);
    fireEvent.change(search, { target: { value: '' } });
    expect(shown()).toBe(24);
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

  it('link to places on the page with Link, so that going back works', () => {
    const plain = sources(join(process.cwd(), 'src')).filter((path) =>
      /<a\s[^>]*href="#/.test(readFileSync(path, 'utf8')),
    );
    expect(plain).toEqual([]);
  });
});
