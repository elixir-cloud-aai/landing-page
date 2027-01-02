import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config.js';
import { SLACK_URL } from '@/lib/site';

describe('redirects', () => {
  it('sends the old Demo, Services and Nodes pages to the Testbed page', async () => {
    const redirects = await nextConfig.redirects?.();
    expect(redirects).toEqual(
      expect.arrayContaining([
        { source: '/demo', destination: '/testbed', permanent: true },
        { source: '/services', destination: '/testbed', permanent: true },
        { source: '/nodes', destination: '/testbed', permanent: true },
      ]),
    );
  });

  it('sends the old Products page to the Toolkit page', async () => {
    const redirects = await nextConfig.redirects?.();
    expect(redirects).toEqual(
      expect.arrayContaining([
        { source: '/products', destination: '/toolkit', permanent: true },
      ]),
    );
  });

  it('sends /slack to the Slack invitation, temporarily', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    const slack = redirects.filter(({ source }) => source === SLACK_URL);
    expect(slack).toEqual([
      {
        source: '/slack',
        destination: expect.stringMatching(
          /^https:\/\/join\.slack\.com\/t\/elixir-cloud\/shared_invite\/[\w~-]+$/,
        ),
        // Invitations change: browsers must not remember the old one
        permanent: false,
      },
    ]);
  });

  it('only redirects to pages that exist', async () => {
    const pages = Object.keys(import.meta.glob('../app/**/page.tsx')).map(
      (file) =>
        file.replace(/^\.\.\/app/, '').replace(/\/?page\.tsx$/, '') || '/',
    );
    const redirects = (await nextConfig.redirects?.()) ?? [];
    redirects.forEach(({ source, destination }) => {
      expect(pages, source).not.toContain(source);
      if (source !== SLACK_URL) {
        expect(pages, source).toContain(destination);
      }
    });
  });
});
