import { ExternalLink, FileText } from 'lucide-react';
import { InfoCard } from './info-card';
import { primaryButton } from './shared';
import type { Standard } from './types';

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
