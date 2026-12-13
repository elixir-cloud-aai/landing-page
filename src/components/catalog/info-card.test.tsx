import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InfoCard } from './info-card';

type Props = Parameters<typeof InfoCard>[0];

const base: Props = {
  id: 'example',
  name: 'Example',
  tagline: 'A tagline',
  blurb: 'A description.',
  features: ['One', 'Two', 'Three', 'Four'],
  action: <a href="https://example.org/">Main action</a>,
  docsUrl: null,
  repoUrl: null,
};

const card = () => screen.getByRole('article');

describe('InfoCard', () => {
  it('shows at most three points', () => {
    render(<InfoCard {...base} />);
    expect(within(card()).getAllByRole('listitem')).toHaveLength(3);
    expect(within(card()).queryByText('Four')).toBeNull();
  });

  it('leaves out the optional parts by default', () => {
    const { container } = render(<InfoCard {...base} />);
    expect(card()).not.toHaveClass('border-dashed');
    // No footer: only the bottom bar has a top border
    expect(container.querySelectorAll('.border-t')).toHaveLength(1);
    expect(within(card()).getAllByRole('link')).toHaveLength(1);
    expect(within(card()).getByRole('link')).toHaveTextContent('Main action');
  });

  it('shows the badge next to the name', () => {
    render(<InfoCard {...base} badge={<span>Badge</span>} />);
    const heading = within(card()).getByRole('heading', { level: 3 });
    expect(heading.parentElement).toHaveTextContent('ExampleBadge');
  });

  it('draws a dashed border when asked to', () => {
    render(<InfoCard {...base} dashed />);
    expect(card()).toHaveClass('border-dashed');
  });

  it('shows the related part after the points, and the footer below', () => {
    const { container } = render(
      <InfoCard
        {...base}
        footer={<p>Footer part</p>}
        related={<a href="/related">Related part</a>}
      />,
    );
    const related = within(card()).getByRole('link', { name: 'Related part' });
    const footer = within(card()).getByText('Footer part');
    const list = within(card()).getByRole('list');
    // In document order: points, related part, footer
    expect(
      list.compareDocumentPosition(related) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      related.compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // The footer sits in its own bordered part
    expect(footer.parentElement).toHaveClass('border-t');
    expect(container.querySelectorAll('.border-t')).toHaveLength(2);
  });
});
