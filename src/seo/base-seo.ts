import { Metadata } from 'next';

// A file of the official logo pack in public/, as a URL path
export const logo = (file: string) =>
  encodeURI(`/ELIXIR On-Cloud Logo Pack/${file}`);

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
    // The ELIXIR | On-Cloud lockup of the official logo pack
    images: [
      {
        url: logo('On-Cloud_LockUp.png'),
        width: 4036,
        height: 1135,
        alt: 'ELIXIR On-Cloud',
      },
    ],
  },
  twitter: {
    siteId: '@ELIXIRcloud_aai',
  },
  // The logomark of the official logo pack: in colour as the favicon, the
  // negative (white) version for home screens, which put it on a dark
  // background. The pack has no square or SVG version of the colour mark,
  // and the logo files are never converted by hand
  icons: [
    {
      rel: 'icon',
      url: logo('On-Cloud_logomark_FULL COLOUR RGB.png'),
      type: 'image/png',
    },
    {
      rel: 'apple-touch-icon',
      url: logo('On-Cloud_logomark_MONO.png'),
    },
  ],
};

export default baseSeo;
