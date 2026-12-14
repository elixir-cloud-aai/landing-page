'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Clock, ExternalLink, Globe, Package } from 'lucide-react';
import { flagCode } from '@/lib/nodes';
import { InfoCard } from './info-card';
import { linkButton, OwnerChip, primaryButton } from './shared';
import type { Service } from './types';

export function StatusBadge({ status }: { status: Service['status'] }) {
  if (status === 'Live') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-0.5 text-[11px] font-semibold text-green-700 dark:text-green-300">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
        </span>
        Live
      </span>
    );
  }
  if (status === 'Onboarding') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
        <Clock className="h-3 w-3" />
        Onboarding
      </span>
    );
  }
  return null;
}

export function ServiceCard({ service }: { service: Service }) {
  const hasFooter = service.owners.length > 0 || service.nodes.length > 0;

  return (
    <InfoCard
      action={
        service.deploymentUrl ? (
          <a
            className={primaryButton}
            href={service.deploymentUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Globe className="h-4 w-4" />
            Open service
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        ) : service.trackingUrl ? (
          <a
            className={linkButton}
            href={service.trackingUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <Clock className="h-4 w-4" />
            Track deployment
          </a>
        ) : (
          <span className="text-xs text-muted-foreground">
            Public endpoint coming soon
          </span>
        )
      }
      badge={<StatusBadge status={service.status} />}
      blurb={service.blurb}
      dashed={service.status === 'Onboarding'}
      docsUrl={service.docsUrl}
      features={service.features}
      footer={
        hasFooter && (
          <>
            {service.owners.length > 0 && (
              <>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Service owner
                </p>
                <div className="flex flex-wrap gap-4">
                  {service.owners.map((owner) => (
                    <OwnerChip key={owner.name} owner={owner} role={null} />
                  ))}
                </div>
              </>
            )}
            {/* The Nodes that run the service, linked to their cards below,
                also when it names no owner */}
            {service.nodes.map((node) => (
              <a
                className="mt-3 flex w-fit items-center gap-2 text-sm text-muted-foreground first:mt-0 hover:text-primary"
                href={`#${node.code.toLowerCase()}`}
                key={node.code}
              >
                {/* Decorative: the Node's name follows */}
                <Image
                  alt=""
                  className="h-4 w-6 shrink-0 rounded-[2px] object-cover ring-1 ring-border"
                  height={16}
                  src={`/flags/${flagCode(node)}.svg`}
                  width={24}
                />
                {node.name}
              </a>
            ))}
          </>
        )
      }
      id={service.id}
      name={service.name}
      related={
        service.relatedProductId && (
          <Link
            className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            href={`/toolkit#${service.relatedProductId}`}
          >
            <Package className="h-4 w-4" />
            About the software
          </Link>
        )
      }
      repoUrl={service.repoUrl}
      tagline={service.tagline}
    />
  );
}
