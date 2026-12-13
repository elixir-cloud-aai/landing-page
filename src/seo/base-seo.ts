import { Metadata } from 'next';

// A file of the ELIXIR On-Cloud brand kit (release v1.0.0) in public/brand/,
// at its path in the release ZIP, as a URL path
export const brandFile = (file: string) => encodeURI(`/brand/${file}`);

const baseSeo: Metadata = {
  metadataBase: new URL('https://elixir-on.cloud'),
  // Pages set their own title, e.g. "Nodes", shown as "Nodes | ELIXIR
  // On-Cloud"; pages without one show the site name alone
  title: {
    default: 'ELIXIR On-Cloud',
    template: '%s | ELIXIR On-Cloud',
  },
  description:
    'ELIXIR On-Cloud develops services towards establishing a federated cloud computing network that enables the analysis of population-scale genomic and phenotypic data across participating, international nodes.',
  // Without a title, description or URL of their own, link previews (Open
  // Graph, and Twitter from it) take each page's title and description
  openGraph: {
    type: 'website',
    // The ELIXIR | On-Cloud lockup of the brand kit, with its clear space
    images: [
      {
        url: brandFile('logos/png/1024/lockup-day-clearspace.png'),
        width: 2615,
        height: 1024,
        alt: 'ELIXIR On-Cloud',
      },
    ],
  },
  twitter: {
    siteId: '@ELIXIRcloud_aai',
  },
  // The logomark of the brand kit, which the kit names for favicons: its ICO
  // (16 to 256 px, also served as /favicon.ico, see next.config.js) and the
  // night version for home screens, which put it on a dark background. The
  // logo files are never converted by hand
  icons: [
    {
      rel: 'icon',
      url: brandFile('logos/ico/logomark-day-clearspace.ico'),
      sizes: '16x16 32x32 48x48 64x64 128x128 256x256',
    },
    {
      rel: 'apple-touch-icon',
      url: brandFile('logos/png/256/logomark-night-clearspace.png'),
    },
  ],
};

export default baseSeo;
