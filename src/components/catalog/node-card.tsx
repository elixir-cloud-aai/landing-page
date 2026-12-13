import Image from 'next/image';
import { ExternalLink, Mail } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site';
import { cn } from '@/lib/utils';
import { OwnerChip } from './shared';
import type { ElixirNode } from './types';

// Short link text, e.g. "csc.fi". Falls back to the raw value, so a malformed
// URL in nodes.json can't break the page.
const hostLabel = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

// The card of an ELIXIR Node (Testbed), also used for AAAI providers (Trust;
// same fields: the provider's name as `institute`, its infrastructure as
// `name`). Cards of this type have one height across the sections of a page
// (`SameHeight` with `NODE_CARDS`).
export const NODE_CARDS = 'node-card';

export function NodeCard({
  node,
  liaisonLabel = 'Node liaison',
}: {
  node: ElixirNode;
  liaisonLabel?: string;
}) {
  const contactEmail = node.contact?.email ?? null;
  const contactUrl = node.contact?.url ?? null;

  return (
    <article
      className={cn(
        'flex min-w-0 scroll-mt-28 flex-col rounded-2xl border bg-card text-card-foreground shadow-sm transition-[border-color,box-shadow] duration-200 [overflow-wrap:anywhere] hover:shadow-lg target:ring-2 target:ring-primary/30',
        node.status === 'onboarding'
          ? 'border-dashed hover:border-warning/50'
          : 'hover:border-primary/40',
      )}
      data-same-height={NODE_CARDS}
      id={node.code.toLowerCase()}
    >
      {/* Logos are made for white backgrounds, so they sit on a white panel
          in both themes. */}
      <div className="flex h-24 items-center justify-center rounded-t-2xl border-b bg-white px-6">
        {node.logo ? (
          <div className="relative h-12 w-full max-w-[220px]">
            <Image
              alt={`${node.institute ?? node.name} logo`}
              className="object-contain"
              fill
              sizes="220px"
              src={node.logo}
            />
          </div>
        ) : (
          <span className="text-center text-base font-semibold text-slate-800">
            {node.institute ?? node.name}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-semibold leading-snug tracking-tight">
          {node.institute ?? node.name}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Image
              alt={`Flag of ${node.country}`}
              className="h-4 w-6 shrink-0 rounded-[2px] object-cover ring-1 ring-border"
              height={16}
              src={`/flags/${node.code.toLowerCase()}.svg`}
              width={24}
            />
            {node.name}
          </p>
          <span
            className={cn(
              'shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
              node.status === 'live'
                ? 'bg-success/15 text-green-700 dark:text-green-300'
                : 'bg-warning/15 text-amber-700 dark:text-amber-300',
            )}
          >
            {node.status === 'live' ? 'Live' : 'Onboarding'}
          </span>
        </div>

        {/* The registry lists the services of each Node: no copy here, which
            would drift */}
        {/* Pushes the liaison down, in line across the cards of a row */}
        <div aria-hidden="true" className="min-h-5 flex-1" />
        {node.liaison && (
          <div className="border-t pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {liaisonLabel}
            </p>
            <OwnerChip owner={node.liaison} role={null} />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t px-6 py-4">
        {node.website && (
          <a
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
            href={node.website}
            rel="noopener noreferrer"
            target="_blank"
          >
            {hostLabel(node.website)}
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        )}
        {contactUrl && (
          <a
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
            href={contactUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Contact page
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        )}
        {/* Until a Node contact is listed, route questions to the central team. */}
        <a
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          href={`mailto:${contactEmail ?? CONTACT_EMAIL}`}
        >
          <Mail className="h-4 w-4" />
          Contact
        </a>
      </div>
    </article>
  );
}
