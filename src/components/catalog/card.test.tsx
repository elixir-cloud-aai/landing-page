import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import nodesData from '@/data/nodes.json';
import productsData from '@/data/product.json';
import servicesData from '@/data/services.json';
import standardsData from '@/data/standards.json';
import aaaiData from '@/data/aaai.json';
import { contributors } from '@/lib/contributors';
import { grants } from '@/lib/funding';
import { operatorOf } from '@/lib/nodes';
import {
  ButtonBar,
  Card,
  CARD_ROWS,
  CardDetails,
  CardGrid,
  ContactSection,
  EXTERNAL_NOTE,
  OrganisationHeading,
  ResourceHeader,
  ROW_SPAN,
  ValuePoints,
} from './card';
import { ContributorCard } from './contributor-card';
import { FundingCard } from './funding-card';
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
  funding: [
    'header',
    'detail',
    'detail',
    'detail',
    'description',
    'acknowledgement',
    'contact',
    'buttons',
  ],
  person: ['header', 'tags', 'buttons'],
};

const sectionsOf = (card: HTMLElement) =>
  Array.from(card.children)
    // A list of details (`display: contents`) passes its own rows on
    .flatMap((child) =>
      child.classList.contains('contents') ? Array.from(child.children) : child,
    )
    .map((child) => child.getAttribute('data-section'));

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

  it('is highlighted on request', () => {
    render(
      <Card highlighted id="x" layout="person">
        <div />
      </Card>,
    );
    expect(screen.getByRole('article')).toHaveClass('ring-2');
  });
});

// jsdom has no layout: the classes that give every collapsed card the same
// height, where the grid has several columns
describe('cards of people', () => {
  const reserved = [
    'md:[&>[data-section=buttons]]:min-h-[77px]',
    'md:[&>[data-section=tags]]:min-h-[100px]',
  ];

  it('have the same room for tags and buttons, whoever it is', () => {
    render(<ContributorCard person={{ name: 'Jane Doe' }} />);
    expect(screen.getByRole('article')).toHaveClass(...reserved);
  });

  it('are the only ones with it', () => {
    render(
      <Card id="x" layout="funding">
        <div />
      </Card>,
    );
    reserved.forEach((name) =>
      expect(screen.getByRole('article')).not.toHaveClass(name),
    );
  });
});

describe('ResourceHeader', () => {
  it('shows a logo on a square white tile, with the default alt text', () => {
    render(<ResourceHeader logo="/x.png" name="FOCA" subtitle="Framework" />);
    const logo = screen.getByRole('img');
    expect(logo).toHaveAttribute('alt', 'FOCA logo');
    expect(logo.closest('[data-logo]')).toHaveAttribute('data-logo', 'tile');
  });

  it('shows a logo with lettering on a larger square tile', () => {
    render(
      <ResourceHeader
        logo="/x.png"
        logoAlt="The X logo"
        logoKind="large"
        name="X"
        subtitle="2024"
      />,
    );
    const tile = screen.getByAltText('The X logo').closest('[data-logo]');
    expect(tile).toHaveAttribute('data-logo', 'large');
    expect(tile).toHaveClass('h-16', 'w-16');
  });

  it('shows a photo as a round, decorative image, else initials', () => {
    const { rerender } = render(
      <ResourceHeader
        logo="/contributors/ada.jpg"
        logoKind="photo"
        name="Ada Lovelace"
        subtitle="ELIXIR Hub"
      />,
    );
    const photo = document.querySelector('img')!;
    // Decorative: the name is the title
    expect(photo).toHaveAttribute('alt', '');
    expect(photo.closest('[data-logo]')).toHaveAttribute('data-logo', 'photo');
    rerender(
      <ResourceHeader
        logo={null}
        logoKind="photo"
        name="Ada Lovelace"
        subtitle="ELIXIR Hub"
      />,
    );
    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  it('takes a subtitle with markup, e.g. a flag', () => {
    render(
      <ResourceHeader
        name="Ada Lovelace"
        subtitle={<span data-testid="sub">ELIXIR Hub</span>}
      />,
    );
    expect(screen.getByTestId('sub')).toHaveTextContent('ELIXIR Hub');
  });
});

describe('CardDetails', () => {
  it('shows each fact as a section, with a dash where there is none', () => {
    const { container } = render(
      <CardDetails details={[{ label: 'A', value: '1' }, { label: 'B' }]} />,
    );
    const rows = container.querySelectorAll('[data-section="detail"]');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent('A1');
    expect(within(rows[1] as HTMLElement).getByText('Not listed')).toBeTruthy();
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

  it('lists several people under one label', () => {
    render(
      <ContactSection
        person={[
          { name: 'ELIXIR Compute Platform', email: null, image: null },
          { name: 'ELIXIR Tools Platform', email: null, image: null },
        ]}
        role="Recipients"
      />,
    );
    expect(screen.getByText('Recipients')).toBeInTheDocument();
    expect(screen.getByText('ELIXIR Compute Platform')).toBeInTheDocument();
    expect(screen.getByText('ELIXIR Tools Platform')).toBeInTheDocument();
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

describe('CardTags', () => {
  it('keeps its distance from the buttons as the last section', () => {
    const { container } = render(<ContributorCard person={contributors[0]} />);
    expect(container.querySelector('[data-section="tags"]')).toHaveClass(
      'pb-6',
    );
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

  it('are the same for every grant', () => {
    grants.forEach((grant) => {
      const { unmount } = render(<FundingCard grant={grant} />);
      expect(sectionsOf(screen.getByRole('article')), grant.id).toEqual(
        SECTIONS.funding,
      );
      unmount();
    });
  });

  it('name the project in the links of a grant', () => {
    const grant = {
      ...grants[0],
      project: 'My project',
      links: [{ label: 'Archive', url: 'https://example.org/' }],
    };
    render(<FundingCard grant={grant} />);
    expect(
      screen.getByRole('link', { name: 'Archive: My project' }),
    ).toHaveAttribute('href', 'https://example.org/');
  });

  it('are the same for every contributor', () => {
    contributors.forEach((person) => {
      const { unmount } = render(<ContributorCard person={person} />);
      expect(sectionsOf(screen.getByRole('article')), person.name).toEqual(
        SECTIONS.person,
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
