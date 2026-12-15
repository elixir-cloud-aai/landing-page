import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import nodesData from '@/data/nodes.json';
import productsData from '@/data/product.json';
import servicesData from '@/data/services.json';
import standardsData from '@/data/standards.json';
import aaaiData from '@/data/aaai.json';
import { operatorOf } from '@/lib/nodes';
import {
  ButtonBar,
  Card,
  CARD_ROWS,
  CardGrid,
  ContactSection,
  EXTERNAL_NOTE,
  OrganisationHeading,
  ROW_SPAN,
  ValuePoints,
} from './card';
import { NodeCard } from './node-card';
import { ProductCatalog } from './product-catalog';
import { ServiceCard } from './service-catalog';
import { StandardCard } from './standard-card';
import type { CardLayout } from './card';
import type { ElixirNode, Product, Service, Standard } from './types';

const nodes = nodesData.nodes as ElixirNode[];
const services = servicesData.services as Service[];

// The sections of each layout, in order: the same for every card of a
// layout, so that they line up across a row
const SECTIONS: Record<CardLayout, string[]> = {
  resource: ['header', 'description', 'points', 'tags', 'contact', 'buttons'],
  organisation: ['logo', 'organisation', 'contact', 'buttons'],
};

const sectionsOf = (card: HTMLElement) =>
  Array.from(card.children).map((child) => child.getAttribute('data-section'));

describe('Card', () => {
  it.each(Object.entries(CARD_ROWS))(
    'spans %s rows of its grid and passes them on',
    (layout, rows) => {
      render(
        <Card id="x" layout={layout as CardLayout}>
          <div />
        </Card>,
      );
      const card = screen.getByRole('article');
      expect(card).toHaveClass('grid', 'grid-rows-subgrid', `row-span-${rows}`);
      expect(card).toHaveAttribute('data-card-layout', layout);
      expect(SECTIONS[layout as CardLayout]).toHaveLength(rows);
      // The literal class, so that Tailwind generates it
      expect(ROW_SPAN[layout as CardLayout]).toBe(`row-span-${rows}`);
    },
  );

  it('has a dashed border on request', () => {
    render(
      <Card dashed id="x" layout="resource">
        <div />
      </Card>,
    );
    expect(screen.getByRole('article')).toHaveClass('border-dashed');
  });
});

describe('CardGrid', () => {
  it('has two or three columns', () => {
    const { container, rerender } = render(
      <CardGrid columns={2}>
        <div />
      </CardGrid>,
    );
    const grid = () => container.firstElementChild!;
    expect(grid()).toHaveClass('md:grid-cols-2');
    expect(grid()).not.toHaveClass('xl:grid-cols-3');
    rerender(
      <CardGrid columns={3}>
        <div />
      </CardGrid>,
    );
    expect(grid()).toHaveClass('md:grid-cols-2', 'xl:grid-cols-3');
  });
});

describe('ContactSection', () => {
  it('shows the role and a person, as plain text', () => {
    const { rerender } = render(
      <ContactSection
        person={{
          name: 'Ada Lovelace',
          email: 'ada@example.org',
          image: '/contributors/ada.jpg',
        }}
        role="Maintainer"
      />,
    );
    expect(screen.getByText('Maintainer')).toBeInTheDocument();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    // The button bar links the address ("Contact"), not the name
    expect(screen.queryByRole('link')).toBeNull();
    // The photo is decorative: the name follows
    expect(document.querySelector('img')).toHaveAttribute('alt', '');
    // No address as text, so that every card shows the same lines
    expect(screen.queryByText('ada@example.org')).toBeNull();

    rerender(
      <ContactSection
        person={{ name: 'Ada Lovelace', email: null, image: null }}
        role="Maintainer"
      />,
    );
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  it('shows the "External" placeholder without a person', () => {
    render(<ContactSection person={null} role="Maintainer" />);
    expect(screen.getByText('Maintainer')).toBeInTheDocument();
    expect(screen.getByText('External')).toBeInTheDocument();
    expect(screen.getByText(EXTERNAL_NOTE)).toBeInTheDocument();
  });
});

describe('ButtonBar', () => {
  it('puts the main action last, after the links', () => {
    render(
      <ButtonBar primary={<a href="#main">Main</a>}>
        <a href="#docs">Docs</a>
        <a href="#code">Code</a>
      </ButtonBar>,
    );
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(
      ['Docs', 'Code', 'Main'],
    );
  });
});

describe('ButtonBar with a contact', () => {
  const ada = { name: 'Ada Lovelace', email: 'ada@example.org', image: null };

  it('puts "Contact" after the links and before the main action', () => {
    render(
      <ButtonBar contact={ada} primary={<a href="#main">Main</a>}>
        <a href="#code">Code</a>
      </ButtonBar>,
    );
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(
      ['Code', 'Contact', 'Main'],
    );
    expect(
      screen.getByRole('link', { name: 'Contact Ada Lovelace' }),
    ).toHaveAttribute('href', 'mailto:ada@example.org');
  });

  it.each([
    ['a person without an email', { ...ada, email: null }],
    ['nobody', null],
  ])('has no "Contact" button for %s', (_, contact) => {
    render(<ButtonBar contact={contact} />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});

describe('OrganisationHeading', () => {
  it('links the location where asked, with a decorative flag', () => {
    render(
      <OrganisationHeading
        asTitle={false}
        flag={{ code: 'de', alt: 'Flag of Germany' }}
        location="ELIXIR Germany"
        locationHref="#de"
        name="Example Institute"
        status="live"
      />,
    );
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByText('Example Institute')).toBeInTheDocument();
    expect(screen.getByText('Live')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'ELIXIR Germany' });
    expect(link).toHaveAttribute('href', '#de');
    expect(link.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('is the title of Node cards, with the flag described', () => {
    render(
      <OrganisationHeading
        flag={{ code: 'fi', alt: 'Flag of Finland' }}
        location="ELIXIR Finland"
        name="Example Centre"
        status="onboarding"
      />,
    );
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(
      'Example Centre',
    );
    expect(screen.getByAltText('Flag of Finland')).toBeInTheDocument();
    expect(screen.getByText('Onboarding')).toBeInTheDocument();
  });
});

describe('ValuePoints', () => {
  it('shows at most three', () => {
    render(<ValuePoints points={['a', 'b', 'c', 'd']} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
});

// Every card of a layout has the same sections in the same order, also where
// one is empty, so that the sections line up across the cards of a row
describe('sections of the cards', () => {
  it('are the same for every Toolkit product', () => {
    render(<ProductCatalog products={productsData.products as Product[]} />);
    screen.getAllByRole('article').forEach((card) => {
      expect(sectionsOf(card), card.id).toEqual(SECTIONS.resource);
    });
  });

  it('are the same for every AAAI standard', () => {
    (standardsData.standards as Standard[]).forEach((standard) => {
      const { unmount } = render(<StandardCard standard={standard} />);
      expect(sectionsOf(screen.getByRole('article'))).toEqual(
        SECTIONS.resource,
      );
      unmount();
    });
  });

  it('put the operator of a core service in place of the tags', () => {
    services.forEach((service) => {
      const operator = operatorOf(service, nodes);
      const { unmount } = render(
        <ServiceCard operator={operator} service={service} />,
      );
      const expected = [...SECTIONS.resource];
      if (operator) {
        expected[3] = 'organisation';
      }
      expect(sectionsOf(screen.getByRole('article')), service.id).toEqual(
        expected,
      );
      unmount();
    });
  });

  it('are the same for every Node and AAAI provider', () => {
    [...nodes, ...(aaaiData.providers as ElixirNode[])].forEach((node) => {
      const { unmount } = render(<NodeCard node={node} />);
      expect(sectionsOf(screen.getByRole('article')), node.code).toEqual(
        SECTIONS.organisation,
      );
      unmount();
    });
  });

  it('end with the buttons', () => {
    render(<ProductCatalog products={productsData.products as Product[]} />);
    screen.getAllByRole('article').forEach((card) => {
      expect(card.lastElementChild).toHaveAttribute('data-section', 'buttons');
      // No links outside the bar
      within(card)
        .getAllByRole('link')
        .forEach((link) =>
          expect(link.closest('[data-section]')).toHaveAttribute(
            'data-section',
            'buttons',
          ),
        );
    });
  });
});
