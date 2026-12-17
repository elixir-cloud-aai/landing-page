'use client';
import Image from 'next/image';
import Link from 'next/link';
import { FC } from 'react';
import { ExternalLink, Mail, MessageSquarePlus } from 'lucide-react';
import { FaGithub, FaSlack } from 'react-icons/fa6';
import * as CookieConsentApi from 'vanilla-cookieconsent';
import {
  BRAND_RELEASES_URL,
  CONTACT_EMAIL,
  DOCS_HUB_URL,
  FEEDBACK_URL,
  SLACK_URL,
  WEBSITE_RELEASE_URL,
  WEBSITE_REPO_URL,
  WEBSITE_VERSION,
} from '@/lib/site';

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Toolkit', href: '/toolkit' },
      { label: 'Trust', href: '/trust' },
      { label: 'Testbed', href: '/testbed' },
      { label: 'Documentation', href: DOCS_HUB_URL, external: true },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Contributors', href: '/contributors' },
      { label: 'Funding', href: '/funding' },
      {
        // Flyer, poster, slide deck and brand kit
        label: 'Promotion materials',
        href: BRAND_RELEASES_URL,
        external: true,
      },
    ],
  },
];

const linkClass = 'transition-colors hover:text-white';

const Footer: FC = () => {
  return (
    <footer className="border-t border-white/10 bg-brand-royal text-sm text-brand-muted-dark">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
        <div className="space-y-4">
          <Link
            aria-label="ELIXIR On-Cloud home"
            className="block w-fit"
            href="/"
          >
            <Image
              alt="ELIXIR On-Cloud"
              className="h-10 w-auto"
              height={40}
              src="/brand/logos/png/256/lockup-night-trimmed.png"
              width={145}
            />
          </Link>
          <p className="max-w-xs text-xs leading-5">
            Blueprints for standards-based compute federation in the life
            sciences.
          </p>
          <div className="flex items-center gap-1">
            <a
              aria-label="Email us"
              className={`${linkClass} p-1.5`}
              href={`mailto:${CONTACT_EMAIL}`}
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              aria-label="Join our Slack"
              className={`${linkClass} p-1.5`}
              href={SLACK_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <FaSlack className="h-4 w-4" />
            </a>
            <a
              aria-label="GitHub organization"
              className={`${linkClass} p-1.5`}
              href="https://github.com/elixir-cloud-aai/"
              rel="noopener noreferrer"
              target="_blank"
            >
              <FaGithub className="h-4 w-4" />
            </a>
          </div>
        </div>

        {columns.map((column) => (
          <nav aria-label={column.title} key={column.title}>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">
              {column.title}
            </h2>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    // With the external-link symbol of "Docs" in the header
                    <a
                      className={`${linkClass} inline-flex items-center gap-1`}
                      href={link.href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {link.label}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link className={linkClass} href={link.href}>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">
            Feedback
          </h2>
          <p className="mb-3 text-xs leading-5">
            Something missing or wrong? We would love to hear from you.
          </p>
          <a
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-medium text-white transition-colors hover:border-brand-teal hover:text-white"
            href={FEEDBACK_URL}
            rel="noopener noreferrer"
            target="_blank"
          >
            <MessageSquarePlus className="h-4 w-4" />
            Give feedback
          </a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-5 text-xs sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>
            © {new Date().getFullYear()} ELIXIR On-Cloud · Apache-2.0 ·{' '}
            <a
              className={linkClass}
              href={WEBSITE_RELEASE_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              v{WEBSITE_VERSION}
            </a>
          </span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link className={linkClass} href="/privacy">
              Privacy policy
            </Link>
            <button
              className={linkClass}
              onClick={() => CookieConsentApi.showPreferences()}
              type="button"
            >
              Cookie settings
            </button>
            <a
              className={`${linkClass} inline-flex items-center gap-1.5`}
              href={WEBSITE_REPO_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              <FaGithub className="h-3.5 w-3.5" />
              Website source
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
