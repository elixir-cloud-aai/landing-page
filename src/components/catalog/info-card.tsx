import { ReactNode } from 'react';
import Image from 'next/image';
import { BookOpen, Check, ExternalLink, FileText } from 'lucide-react';
import { FaGithub, FaGitlab } from 'react-icons/fa6';
import { cn } from '@/lib/utils';
import { isGitlabUrl, Monogram } from './shared';
import type { Standard } from './types';

export const linkButton =
  'inline-flex h-9 items-center gap-1.5 rounded-lg border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted';

export const primaryButton =
  'inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90';

interface InfoCardProps {
  id: string;
  name: string;
  tagline: string;
  blurb: string;
  // Up to three are shown, check-marked
  features: string[];
  // Shown on a white tile; the initials without one
  logo?: string | null;
  // Next to the name, e.g. a status badge
  badge?: ReactNode;
  // A dashed border, e.g. for services still onboarding
  dashed?: boolean;
  // Optional parts below the points: a link to the software, then, pushed
  // to the bottom, e.g. the service owner
  related?: ReactNode;
  footer?: ReactNode;
  // The main button, on the left of the bottom bar
  action: ReactNode;
  docsUrl: string | null;
  repoUrl: string | null;
}

/**
 * The card of the core services (Testbed) and the standards (Trust): name,
 * logo or initials, tagline, description, points and buttons, with optional
 * parts for what only some cards have.
 */
export function InfoCard({
  id,
  name,
  tagline,
  blurb,
  features,
  logo = null,
  badge,
  dashed = false,
  related,
  footer,
  action,
  docsUrl,
  repoUrl,
}: InfoCardProps) {
  return (
    <article
      className={cn(
        'flex min-w-0 scroll-mt-28 flex-col [overflow-wrap:anywhere] rounded-2xl border bg-card text-card-foreground shadow-sm transition-[border-color,box-shadow] duration-200 hover:shadow-lg target:ring-2 target:ring-primary/30',
        dashed
          ? 'border-dashed hover:border-warning/50'
          : 'hover:border-primary/40',
      )}
      id={id}
    >
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start gap-4">
          {logo ? (
            // Logos are made for white backgrounds, so they sit on a white
            // tile in both themes
            <div className="relative h-11 w-11 shrink-0 rounded-xl border bg-white p-1.5">
              <div className="relative h-full w-full">
                <Image
                  alt={`${name} logo`}
                  className="object-contain"
                  fill
                  sizes="44px"
                  src={logo}
                />
              </div>
            </div>
          ) : (
            <Monogram name={name} />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="text-lg font-semibold tracking-tight">{name}</h3>
              {badge}
            </div>
            <p className="mt-0.5 text-sm font-medium text-primary">{tagline}</p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-muted-foreground">{blurb}</p>

        {!!features.length && (
          <ul className="mt-5 space-y-2">
            {features.slice(0, 3).map((feature) => (
              <li className="flex items-start gap-2.5 text-sm" key={feature}>
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <span className="min-w-0 leading-5 text-foreground/80">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        )}

        {related}

        {/* Pushes the footer down, in line across the cards of a row */}
        <div aria-hidden="true" className="min-h-5 flex-1" />
        {footer && <div className="border-t pt-4">{footer}</div>}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t px-6 py-4">
        {action}
        <div className="ml-auto flex gap-2">
          {docsUrl && (
            <a
              aria-label={`${name} documentation`}
              className={linkButton}
              href={docsUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              <BookOpen className="h-4 w-4" />
              Docs
            </a>
          )}
          {repoUrl && (
            <a
              aria-label={`${name} source code`}
              className={linkButton}
              href={repoUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {isGitlabUrl(repoUrl) ? (
                <FaGitlab className="h-4 w-4" />
              ) : (
                <FaGithub className="h-4 w-4" />
              )}
              Code
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

// A standard of the Trust page: no status, owner or software link
export function StandardCard({ standard }: { standard: Standard }) {
  return (
    <InfoCard
      action={
        <a
          className={primaryButton}
          href={standard.specUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          <FileText className="h-4 w-4" />
          Open standard
          <ExternalLink className="h-3 w-3 opacity-70" />
        </a>
      }
      blurb={standard.blurb}
      docsUrl={standard.docsUrl}
      features={standard.features}
      id={standard.id}
      logo={standard.logo}
      name={standard.name}
      repoUrl={standard.repoUrl}
      tagline={standard.tagline}
    />
  );
}
