<!-- markdownlint-disable MD033 MD041 -- logo first; <picture> for dark mode -->
<a href="https://elixir-on.cloud/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logos/png/256/lockup-night-trimmed.png">
    <img src="public/brand/logos/png/256/lockup-day-trimmed.png" alt="ELIXIR On-Cloud" width="360">
  </picture>
</a>
<!-- markdownlint-enable MD033 MD041 -->

# ELIXIR On-Cloud website

[![License][badge-license]][badge-url-license]
[![Website][badge-website]][website]
[![Coverage][badge-coverage]][badge-url-coverage]
[![Build_status][badge-build-status]][badge-url-build-status]
[![Release][badge-release]][badge-url-release]

The source of the website of [ELIXIR On-Cloud][website]: a Toolkit of
standards-based products and architecture patterns for federated analytics in
biomedical research, healthcare and beyond, the Trust they build on (open
standards and trusted providers for identity, access, accounting and audit),
and a Testbed, a live federation across ELIXIR Nodes and partners to try them
on. ELIXIR On-Cloud is a [Driver Project][ga4gh-driver-project] of the Global
Alliance for Genomics and Health (GA4GH), governed by the ELIXIR Compute
Platform; the website presents its Toolkit, Trust and Testbed, projects,
contributors and funders.

The three pillars have one name each: **Toolkit** (the products, i.e.
services, clients and tools, page `/toolkit`), **Trust** (the AAAI standards
and providers, page `/trust`) and **Testbed** (the live federation, page
`/testbed`); single items of the Toolkit are still "products". The old pages
`/products`, `/demo`, `/services` and `/nodes` redirect to them. The old
anchor `/testbed#aaai` goes to `/trust#aaai`; browsers don't send the hash
to the server, so the Testbed page redirects in the browser
(`HashRedirect` in `src/components/catalog/hash-redirect.tsx`).

The website is built with [Next.js](https://nextjs.org/) and
[React](https://react.dev/). Every page is rendered statically at build time;
there is no backend and no build-time secret.

## Content

Content lives in JSON files under [`src/data/`](src/data/):

| File               | Page                                                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| `product.json`     | [Toolkit](https://elixir-on.cloud/toolkit)                                                                      |
| `services.json`    | [Testbed](https://elixir-on.cloud/testbed): core services (those in `CORE_SERVICE_IDS` of `src/lib/site.ts`)    |
| `standards.json`   | [Trust](https://elixir-on.cloud/trust): AAAI standards (logos, where their terms allow, in `public/standards/`) |
| `aaai.json`        | [Trust](https://elixir-on.cloud/trust): AAAI providers, in the fields of a Node (logos in `public/aaai/`)       |
| `nodes.json`       | [Testbed](https://elixir-on.cloud/testbed): Nodes (flags in `public/flags/`, logos in `public/nodes/`)          |
| `project.json`     | [Projects](https://elixir-on.cloud/projects) (parked: online, not in the menu or the sitemap)                   |
| `contributor.json` | [Contributors][contributors]                                                                                    |
| `funding.json`     | [Funding](https://elixir-on.cloud/funding)                                                                      |

In `contributor.json`, `roles` holds a contributor's affiliation and their
roles. The affiliation is an ELIXIR Node (for example `ELIXIR Finland`, also
`ELIXIR Hub` and `EMBL-EBI`), `Academic contributor`, `Industry contributor`,
`Freelancing contributor`, `OSS contributor` or `External contributor` (in any
capitalisation); it is shown under the name, a Node with its flag, and sets
the ELIXIR, OSS and External filters (External: all but the Nodes and OSS). A
new Node needs its flag in `public/flags/` and an entry in `NODE_FLAGS` in
[`src/lib/contributors.ts`](src/lib/contributors.ts), which also lists the
leads (Lead filter and tag). Node names must match it exactly. All other
entries, for example `GSoC '21 Contributor`, are roles; those with `GSoC` set
the GSoC filter. `active: true` marks who contributes now (tag and filter
"Active"); leave it out for everyone else. The card's one tag list is
"Active", "Lead", then the roles; what doesn't fit two lines is behind the
button "More...". Contributors are listed by name. Each card links `email`,
`linkedin`, `github` and `orcid` as buttons, where set (`website` stays in the
data, unshown). `orcid` is the full URL, `https://orcid.org/<iD>`; the tests
check its format and check digit.

The button of an ORCID iD shows ORCID's icon for [unauthenticated
iDs][orcid-display], as our iDs come from a file and not from a sign-in with
ORCID. The card departs from these guidelines in two points, for lack of
space: the icon stands alone in a button, without the iD or a text, and
"(unauthenticated)", which should follow the link, is only in the tooltip and
the accessible name. ORCID's [brand guidelines][orcid-brand] apply, and the
terms shown on download in the library ("for the sole intended use of
advertising or promoting ORCID products only"). ORCID™, the ORCID logo, and iD
logo are trademarks of ORCID, Inc. and used herein with permission.

The logomarks on these buttons are the brands' own files, unmodified (a test
compares their checksums): black for light mode, white for dark mode. Never
change or recolour them, as each brand forbids it. They belong to their owners
and aren't covered by this repository's licence. The envelope, an icon of
Lucide, takes the same black and white, so that the four look like one set.

- LinkedIn (`public/linkedin/`, the "[in] Logo" ZIP of its
  [downloads][linkedin-downloads]): the logo may be [blue, black or
  white][linkedin-logo], also in a row of social media icons.
- GitHub (`public/github/`, the ZIP of its [logo page][github-logo]): the
  Invertocat should be [white or black][github-logo] and may be a social
  button that links to a profile.
- ORCID (`public/orcid/`, the [ORCID Brand Library][orcid-library]): green in
  most cases, [black or white where contrast requires it][orcid-display]; the
  green has less than 3:1 on paper.

In `nodes.json`, `code` is the Node's country code (its flag in
`public/flags/` and its anchor on the Testbed page, for example `#cz`). A Node
that isn't an ELIXIR Node, such as JAN DIGITRUST, has a code of its own and
the country code of its flag in the optional `flag`; the optional `location`
(for example a cloud region) replaces the name next to the flag. `liaison`
(required) is the Node's contact person; their `email`, where set, makes the
"Contact" button, and nothing stands in for it. The `nodes` of a service in
`services.json` name a Node by its `code` in `nodes.json`; their `name` and
`flag` must match that entry (the data tests check this). The `owners` of a
service name its service owner, who may be someone else than the `liaison` of
its Node: the card never falls back to the liaison.

To change content, edit the relevant file and open a pull request.

In `standards.json`, list only standards that the services use today, not
planned ones. `specUrl` is the specification ("Open standard"); `repoUrl` and
`docsUrl` add the Docs and Code buttons where a code repository or official
documentation exists. `tags` say what a standard does (`Authentication`,
`Authorisation` or `Tokens`, listed first among the filters) and who
publishes it. `contact` names the editor of our own standards; it is
`null` for the standards of others, whose cards say "External". Set `logo`
only for an official logo whose terms allow its use here, unchanged; the card
shows the initials otherwise. No standard
has such a logo yet: the folder `public/standards/` is created with the
first one, and the data test's check that the logo file exists applies from
then on.

In `funding.json`, `category` is the funding programme, `ELIXIR`, `Google
Summer of Code` or `Horizon Europe`: the filter, the card's logo and, without
a `title`, its heading. `title` is a short title of one line (for example
`2024-TECHNOLOGY-Compute`), `project` the official title, `funder` the grant
type (for example `ELIXIR Strategic Implementation Study`, starting with the
programme) and `grantNumber` the funder's number or code; the last three are
the card's details, and a missing number shows as a dash. Optional are
`description` (at most four lines), `links` (official pages, each with `label`
and `url`, https only) and `logo` (the project's own, for example
ELIXIR-STEERS). `recipients` are people or organisations; people on the
Contributors page get their photo from there. Dates are `YYYY-MM-DD`,
`formattedDuration` is the same period in words (the tests compare them);
grants are listed by end date (newest first), then start date (oldest first),
then `project`.

`acknowledgement` is what the funder asks to be said, in its own words
(`text`): take it from the funder's current rules or the grant agreement and
leave it out where there is no rule. `euEmblem` adds the EU emblem with
"Funded by the European Union" (`public/funding/eu-funded-en.png`), which
Horizon Europe grants need together with the disclaimer. The emblem never
serves as the card's logo.

Logos are in `public/funding/`, and the programmes' are listed in
[`src/lib/funding.ts`](src/lib/funding.ts). Use the official files unmodified:
never crop, stretch or recolour them. The card fits them into a square white
tile. They belong to their owners and aren't covered by this repository's
licence. A new programme needs its logo and an entry in `PROGRAMMES` there.

GSoC grants and `GSoC 'YY Contributor` roles must match: every recipient
of a GSoC grant has the role for the grant's start year, and every role
has its grant. The tests check this, so add or remove both together.

The listings (Toolkit, Trust's AAAI standards, Funding, Contributors) share
one filter behaviour ([`src/lib/filters.ts`](src/lib/filters.ts)): several
filters can be selected, and an item is listed if it matches any of them. The
selection is kept in the URL, so a link can open a listing with filters set,
for example `/toolkit?filter=ga4gh-tes,ga4gh-wes` or
`/trust?filter=authorisation`. A filter's id is its label in lower case, with
dashes for spaces and other characters.

In `product.json`, `partner` marks the products whose repository lives outside
the [elixir-cloud-aai](https://github.com/elixir-cloud-aai) GitHub
organisation. Where the repository lives decides, not who maintains it: these
products list no `owner`, and their cards say "External"; all products in the
organisation name their maintainer as `owner` (the data tests check this).
`cloudNative` marks the products that run natively on Kubernetes. Besides the
GA4GH standards, the Toolkit page filters by both, and by "ELIXIR On-Cloud
products" (all that aren't partner products). Each stat in its header opens
the listing with its filters set.

The home page's texts are those of the promotion materials (the wording
sheet of the [brand kit][brand-kit]): the positioning line, the mission as
the headline, "Federating" with the animated words Trust, Discovery,
Orchestration and Governance, the vision as the subtitle, and the four
commitments with their qualifiers. Change them there first, then here
(`src/components/home/index.tsx`). The site claims nothing about FAIR.

### Cards

The cards of the Toolkit, Testbed, Trust, Funding and Contributors pages
share one system,
[`src/components/catalog/card.tsx`](src/components/catalog/card.tsx): each card
is a stack of sections, and every card of a layout has the same sections in the
same order. A card spans as many rows of its grid (`CardGrid`, two or three
columns) as it has sections and passes them on with CSS subgrid, so that the
descriptions, value propositions, tags, contacts and buttons of the cards in a
row start at the same height. A card leaves a section empty rather than
skipping it.

| Layout       | Sections, top to bottom                                                                                                                                   | Used by                                                    |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Resource     | header (logo, title, subtitle), description, three value propositions, tags or operator, contact, buttons                                                 | Toolkit products, AAAI standards, core services (operator) |
| Organisation | logo, heading (name, flag with location, status), contact, buttons                                                                                        | Nodes, AAAI providers                                      |
| Funding      | header (square logo, short title, period), three details (project, grant type, grant number), description, acknowledgement, contact (recipients), buttons | Funding grants                                             |
| Person       | header (photo, name, affiliation with flag), tags, buttons (Email, LinkedIn, GitHub, ORCID)                                                               | Contributors                                               |

Every card ends with the buttons: links on the left, then "Contact", and the
main action on the right. They have an icon and a text, except on
contributors' cards, where four with text don't fit on one line: there they
are black or white logomarks of 44 px, with the text on hover and keyboard
focus (touch screens show the logomarks alone). Every card but a contributor's
has a contact section before them: people under a role label (Maintainer,
Editor, Service owner, Node liaison, Provider liaison, Recipient), or
"External" where the data names nobody (products outside our GitHub
organisation, standards of others). "Contact" writes to the person of the
contact section; without an `email` in the data, there is no such button, and
recipients of grants never have one. Tags (with a search box and filters) are
only for listings that can grow long: Toolkit products, AAAI standards and
contributors; grants have filters but no tags, which would repeat the details.
The operator of a core service is the Node it names in `nodes` (exactly one),
shown as on the Node cards.

Where the grid has several columns, all cards of people have the same height,
whatever their tags and buttons, so that nothing moves while more of them
load: the rows have room for one line of name and affiliation, two lines of
tags and the buttons (`EQUAL_HEIGHT` in `card.tsx`). The tags that don't fit
are behind the button "More..." (`visibleTagCount` in
[`src/lib/card-text.ts`](src/lib/card-text.ts)); opening it makes the cards of
that row taller. The list view shows and hides the same tags. On phones, with
one column, each card is as high as its content.

The texts of Resource cards must fit their sections at common laptop widths
(1366 and 1440 px, the same card widths as any window from about 1300 px; on
tablets, cards are narrower and texts may take more lines):
the subtitle (`tagline`) one line, the description (`blurb`) at most four
lines, exactly three value propositions (`features`) of at most two lines
each. As a rough guide, that is about 36 characters for a tagline on the
Toolkit (three columns) and 60 on two-column cards. The data tests
(`src/data/card-limits.test.ts`) check the real widths: they add up the glyph
widths of Lato ([`src/lib/lato-widths.json`](src/lib/lato-widths.json), written
by [`scripts/lato-widths.py`](scripts/lato-widths.py) from the site's font
file) against the layout in [`src/lib/card-text.ts`](src/lib/card-text.ts).
When the font, its size or the card layout changes, update the constants there
(and the widths, for a new font file).

Every page lists its cards through `LoadOnScroll`
([`src/components/catalog/load-on-scroll.tsx`](src/components/catalog/load-on-scroll.tsx)),
never through `CardGrid` directly (a test checks this):

- Cards come in batches of 24 (`BATCH`), which one, two and three columns
  divide: while more entries follow, the last row is full at every width. A
  grid with another number of columns needs a batch size it divides (a test
  checks `CARD_COLUMNS`).
- The next batch loads when the end of the list comes near; there is no "Load
  more" button. Screen readers hear how many entries are shown, and the focus
  stays where it is.
- The text for "nothing found" goes into the `empty` prop, so that the list
  stays mounted.
- Search and filters work on all entries; a change (`resetKey`) starts again
  from the first batch.
- Going back to a page, or reloading it, restores the loaded cards, the
  search, the Contributors page's grid or list view, and the place in the
  list: they are kept in the history entry
  ([`src/lib/use-history-state.ts`](src/lib/use-history-state.ts),
  [`src/lib/use-list-place.ts`](src/lib/use-list-place.ts)). Filters
  are in the URL. When something is saved: see the comments there. Link to
  places on the same page with `Link` as well, not with `<a href="#…">`:
  otherwise going back doesn't work (a test checks this).
- The prerendered page holds all entries, so they stay reachable without
  JavaScript or `IntersectionObserver`, and a link to a card
  (`/contributors#contributor-…`) works for cards further down.

A new card type picks a layout and composes its sections, and its page's
columns go into `CARD_COLUMNS` (`src/lib/card-text.ts`); a new layout gets its
number of sections in `CARD_ROWS` and the matching `row-span-<n>` class in
`ROW_SPAN` (a test checks that they agree).

Every page sets its own title and description for search engines and link
previews: in the `metadata` export of its `page.tsx`, or of the route's
`layout.tsx` for pages that are client components (`'use client'`). Titles
appear as `<title> | ELIXIR On-Cloud` (the template in
[`src/seo/base-seo.ts`](src/seo/base-seo.ts)), except on the home page,
which sets its full title. `src/app/metadata.test.ts` checks that every
route has a title and description of its own; add new routes to its list.

## Brand

The site follows the [ELIXIR On-Cloud brand kit, release v1.1.0][brand-kit]
(brand guide and logo files of
[elixir-cloud-aai/brand](https://github.com/elixir-cloud-aai/brand)), which
builds on the [ELIXIR Brand Guidelines (2025)][elixir-brand].
`src/test/brand.test.ts` checks the colours, their contrast, the font and the
logos.

**Font:** Lato, the brand kit's font for the web and the ELIXIR font for
websites (guidelines pp. 15-17): regular and bold, with italics, and black.
The font files are in the repository ([`src/fonts/lato/`](src/fonts/lato/),
from Fontsource, under the SIL Open Font License 1.1 in `OFL.txt`), so builds
need no network and visitors' browsers don't contact Google. Tailwind's
in-between weights map to the loaded ones: `font-medium` is regular,
`font-semibold` bold and `font-extrabold` black (`--font-weight-*` in
[`src/styles/globals.css`](src/styles/globals.css)).

**Type scale:** Lato's lower-case letters are shorter than those of many
system fonts at the same size (its x-height is only 0.51 em), so small text
in Tailwind's sizes looks too small. The four small sizes are therefore about
7 % larger (`--text-*` in [`src/styles/globals.css`](src/styles/globals.css));
headings from `text-xl` on keep Tailwind's sizes:

| Class       | Used for                                          | Size / line height | Tailwind's default |
| ----------- | ------------------------------------------------- | ------------------ | ------------------ |
| `text-xs`   | captions, filter chips, footer notes              | 13 / 18 px         | 12 / 16 px         |
| `text-sm`   | header and footer links, card texts, buttons      | 15 / 22 px         | 14 / 20 px         |
| `text-base` | body text, mobile menu, cookie dialog (base size) | 17 / 26 px         | 16 / 24 px         |
| `text-lg`   | lead paragraphs, card titles                      | 19 / 28 px         | 18 / 28 px         |

Use these classes rather than sizes of your own. The few exceptions (12 px
for tags, status badges and small labels, 11 px for the counts in filter
chips, 0.85 rem for small buttons) are listed in `src/test/brand.test.ts`,
which also pins the scale.

**Code font:** Noto Sans Mono, the brand kit's font for code, commands and
identifiers, regular and bold, Latin only, served from the repository like
Lato ([`src/fonts/noto-sans-mono/`](src/fonts/noto-sans-mono/), from
Fontsource, SIL Open Font License 1.1). It is Tailwind's `font-mono`, so
inline code, `pre` blocks and the terminal use it.

**Colours:** only the brand colours, defined in
[`src/lib/brand.ts`](src/lib/brand.ts) and, for Tailwind, as `--color-brand-*`
in [`src/styles/globals.css`](src/styles/globals.css) (a test checks that they
agree). Tailwind's own palette is switched off (`--color-*: initial`): use the
theme tokens (`bg-primary`, `text-muted-foreground`, ...) or the brand colours
(`bg-brand-royal`, `text-brand-teal`, ...), with any opacity. The tokens, in
the same file, are RGB channels of brand colours, of their 75, 50 and 25 %
tints (guidelines p. 14), or white. The tests check that no other colour is
used and that the token pairs used together reach the WCAG contrast for text
(4.5:1).

| Colour     | Hex       | Brand kit role                                 | On the site (light mode / dark mode)                                          |
| ---------- | --------- | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| Royal blue | `#023452` | headings, dark areas, Trust category           | headings, text, primary buttons, links, focus ring / cards                    |
| Royal deep | `#012538` | gradient end on dark areas                     | code blocks / page background                                                 |
| Grey       | `#4D4848` | body text                                      | body text (`text-muted-foreground`) / –                                       |
| Orange     | `#F47D20` | action, highlights, figures; never small text  | underline of headline highlights, warnings / highlight text, warnings         |
| Teal       | `#2AABBF` | federation, Compute category, links and arrows | "live" and success marks / primary buttons, links, focus ring, highlight text |
| Olive      | `#BEBF32` | sparingly (ELIXIR accent)                      | sparingly / one of the animated words on the home page                        |
| Paper      | `#FAF9F6` | light content areas                            | page background / –                                                           |
| Tint       | `#EEF2F4` | cards on paper                                 | cards and popovers / –                                                        |
| Muted      | `#8A9BA6` | captions on paper                              | decorative lines and marks, terminal comments                                 |
| Muted dark | `#9FB6C6` | captions on royal blue                         | captions in the footer                                                        |

Where the site differs from the kit's roles, contrast on screens is the
reason:

- Orange, teal and olive have less than 3:1 on light backgrounds, so they are
  text colours only on dark backgrounds. In light mode, links, primary
  buttons and the focus ring are royal blue, the animated words on the home
  page are royal blue, and highlighted headline words (`.headline-highlight`)
  are royal blue with an orange underline.
- Muted (`#8A9BA6`) has 2.8:1 on paper, too little for captions; captions on
  paper are grey.
- Muted areas, chips, placeholders and hover states are the 25 % tint of
  royal blue in light mode, so that they show on paper and on tint cards
  (at least 1.4:1, which the tests check). Borders and inputs are the 50 %
  tint, so that outlined chips and the cookie banner's buttons keep their
  outline. In dark mode muted areas are the 75 % tint of royal blue, with
  muted text in the 25 % tint of teal (4.7:1).
- The terminal on the home page, always royal deep, colours small code
  tokens orange (strings, operators; 5.9:1) and Muted (comments; 5.5:1). The
  kit keeps orange from small text and uses Muted dark (`#9FB6C6`) on dark
  areas.
- Dark mode, which the kit doesn't cover, uses royal deep pages with royal
  blue cards ("dark for attention"). The footer and the top banner are royal
  blue in both modes.

The theme token `muted` (`bg-muted`, `text-muted-foreground`) is a role of
the site, not the brand colour Muted (`brand-muted`, `#8A9BA6`).

**Logos:** only files of the brand kit's release ZIP
(`elixir-on-cloud-brand-kit.zip` of [v1.1.0][brand-kit]), unchanged and at
their paths in the ZIP, in [`public/brand/`](public/brand/), with their
licence (the logos are trademarks of ELIXIR, `LicenseRef-ELIXIR-Trademark.txt`):

- the ELIXIR | On-Cloud lockup, day version on light backgrounds (header, this
  README, project cover on `/projects`, on paper) and night version on dark
  ones (header in dark mode, footer);
- the lockup with its clear space in link previews;
- the logomark as the favicon (ICO, 16 to 256 px, also served as
  `/favicon.ico`) and, night version, as the home screen icon.

Never recolour, stretch or convert the logo files; take other variants or
sizes from the release ZIP.

**Icons:** the commitments on the home page use icons of the brand kit
([v1.1.0][brand-kit]: the commitment icons `open`, `standards` and `vendor`,
and the tag icon `agent`; CC BY 4.0, © ELIXIR On-Cloud), with the same paths,
drawn in `currentColor` so that they take the palette colour of the theme:
royal blue in light mode, teal in dark mode, both colours the kit ships the
icons in
([`src/components/home/commitment-icons.tsx`](src/components/home/commitment-icons.tsx)).

**Web exception, lockup size:** the kit's minimum width for the lockup is
300 px. The site shows it smaller: about 159 px wide (44 px high) in the
header on desktop, 130 px on phones and 145 px in the footer (decision of
13 Dec). A 300 px lockup would need an 83 px high header and wouldn't fit
next to the menu on phones.

## Styling

The site uses [Tailwind CSS](https://tailwindcss.com/) 4, as a PostCSS plugin
([`postcss.config.js`](postcss.config.js)). There is no JavaScript
configuration: the theme (`@theme`), the variants and the base styles are in
[`src/styles/globals.css`](src/styles/globals.css). Tailwind looks for class
names in `src/` only.

Some settings keep what Tailwind 4 would change: breakpoints are in px, hover
styles also apply on touch screens, and buttons have the pointer cursor.
Gradients name their colour space (`bg-linear-to-t/srgb`), as Tailwind 4 mixes
colours in Oklab otherwise.

**Browsers:** Tailwind 4 needs at least Safari 16.4, Chrome 111 or Firefox 128
(see its [upgrade guide][tailwind-browsers]); in older browsers, parts of the
site may look wrong.

## Development

With [Node.js](https://nodejs.org/) 22 and npm installed, install the
dependencies and start the development server:

```bash
npm install
cp .env.example .env.local   # optional; all values have defaults
npm run dev
```

Useful commands:

- `npm run build`: production build (also generates the sitemap)
- `npx tsc --noEmit`: type-check
- `npm run lint`: lint the JavaScript and TypeScript sources with
  [ESLint](https://eslint.org/) (Next.js's recommended config with
  typescript-eslint, see [`eslint.config.js`](eslint.config.js)); fails on
  warnings too. `npm run lint-fix` fixes what can be fixed automatically.
  Images use `Image` from `next/image`, which sizes and optimizes them; the
  lint rejects plain `<img>` tags. Images from other hosts need an entry in
  `images.remotePatterns` in [`next.config.js`](next.config.js)
- `npm test`: run the tests ([Vitest](https://vitest.dev/) with Testing
  Library); `npm run test:watch` reruns them on changes
- `npm run test:coverage`: run the tests and write coverage to
  `coverage/lcov.info` (for Codecov)
- `npm run check-links`: check the outbound links in `src/` (test files,
  `*.test.json`/`*.spec.json` fixtures and `src/test/` excluded; sites that
  block automated requests, such as LinkedIn, are listed as "skip" for a manual
  check). A link is dead on 404/410, a TLS error, a DNS error that persists
  after one retry, a malformed URL, or an address outside the public internet
  (loopback, private, link-local, cloud metadata, IPv6 translation and 6to4,
  and other reserved ranges).
  The check follows redirects itself and checks every target the same way
  before requesting it. This is a pre-check: the request resolves the name
  again, so a host whose DNS answer changes in between isn't caught. Results
  need public DNS: resolvers that answer with private or synthetic addresses
  (some proxies, split-horizon DNS) make links look dead. Server errors (5xx)
  and other network errors are retried once after a short delay and, if they
  persist, reported as unverified, like other 4xx responses, redirects to other
  schemes and chains of more than 10 redirects. The command exits with 2 on
  dead links, with 0 otherwise. The [Link check](.github/workflows/links.yml)
  workflow runs it every Monday (one run at a time), shows the summary (with
  unverified links) in the run's job summary, or a failure note if the check
  broke, and opens or updates an issue for dead links.

Tests live next to the code they test (`*.test.ts(x)`). The data tests in
`src/data/data.test.ts` check the JSON files: unique ids, references between
services, products and Nodes, and that every referenced image exists.

### Checks

[CI](.github/workflows/ci.yml) runs these jobs on every pull request and push:

- `PR title`: the title follows Conventional Commits and has at most 50
  characters (see [Contributing](#contributing)).
- `Lint`: lints all JavaScript and TypeScript sources with ESLint
  (`npm run lint`); errors and warnings fail it. Also checks the format of the
  [release notes](#releases) in `docs/releases/`.
- `Test`: runs the tests with coverage and reports it to
  [Codecov][badge-url-coverage]. [`codecov.yml`](codecov.yml) states the target
  of this repo (70%, working up from about 38%); the status only reports for
  now, it doesn't fail. The upload uses the organization's secret
  `CODECOV_TOKEN`. Its errors fail the job only on pushes to this repository,
  as forks and Dependabot get no access to the token.
- `Build`: checks the formatting and types of `src/`, then builds the site.
- `Audit`: fails on high and critical advisories in the production dependencies.
  To run it locally: `npm audit --omit=dev --audit-level=high`. Development
  tools are not audited, as they don't reach the site; this includes tools that
  only run during the build, such as `next-sitemap`, so they belong in
  `devDependencies` (a test checks this). The job checks npm's
  advisory database as it is when the job runs, so a newly published advisory
  fails every new run, without a change to the code, and also holds back
  releases of commits without a green run. Fix it by updating the package
  (`npm update <package>` within its version range, otherwise
  `npm install <package>@<fixed version>`, or the dependency that pulls it in).
  There is no list of accepted advisories: if no fix exists yet, a maintainer
  decides, in a pull request, whether to change the job for the time being.
- `Build image`: builds the production image from the `Dockerfile`.
- `Scan build`: scans that image with [Trivy](https://trivy.dev/), uploads the
  findings that have a fix to code scanning, and fails on critical and high ones
  that have a fix. Accepted findings go into
  [`.trivyignore.yaml`](.trivyignore.yaml), with a reason and an expiry date.
- `CI passed`: the only check that the rules for `dev` require. It passes if all
  other jobs passed; only `PR title` may be skipped.

## Deployment

The live site, [elixir-on.cloud][website], runs on a virtual machine of a
host operator. It is deployed from the `main` branch: a scheduled job on the
host checks `main` for new commits, builds the image from it on the host and
restarts the site. There is no other automation: nothing pushes to the host,
and no update agent (such as Pubgrade or Watchtower) pulls images for the live
site. The host deploys whatever `main` points to, and the rules for `main`
don't check CI: fast-forward it only to commits whose CI run passed. This is
not full continuous deployment, but it is enough for the site for now.

### How a change goes live

1. Open a pull request against `dev`, the default branch, and merge it once
   CI passed (see [Checks](#checks)). `dev` is not deployed; Vercel builds a
   preview of it (below).
2. When `dev` should go live, a maintainer [releases](#releases) it: this
   fast-forwards `main` to a commit of `dev` that passed CI and tags the
   commit. Only the maintainers that the rules for `main` allow to update it
   can do this; `main` only ever moves forward (no merge commits, no force
   pushes), and no workflow can change it.

3. The host's scheduled job picks up the new commit of `main` on its next
   run, builds the image and restarts the site.

To check that a change is live, wait for the next run of the host's job,
then reload the changed page on the site. Pages are revalidated on every
request (see [Caching](#caching)), so they show the new version at once;
changed files of `public/` (e.g. images) can take up to a day, and a cache
may serve the old file once more within the following week (give a file a
new name to replace it at once). If a changed page doesn't show after a few
hours, ask the maintainers, who contact the host operator.

To undo a bad deployment, merge a revert of the change to `dev` like any
other change and release that: `main` can't be reset to an older commit, and
re-running an old release changes nothing on the site. This also deploys every
commit of `dev` before the revert; if some of them shouldn't go live yet,
revert them in the same pull request as well, and reapply them later. In an
emergency, `main` may be fast-forwarded without a release
(`git push origin <commit of dev that passed CI>:main`); the next release then
includes the change.

### Releases

Releases have calendar versions, `YYYY.M.MICRO` (tag `vYYYY.M.MICRO`): the
year, the month without a leading zero, and a number that starts at 0 each
month. The first release of December 2026 is `v2026.12.0`, the second
`v2026.12.1`, and the first of January 2027 `v2027.1.0`. The version says when
a release was made, nothing about the size of the change. Numbers are never
skipped or used twice, also if a release failed.

1. **Prepare:** open a pull request against `dev` that sets the version and
   adds the release notes, and merge it once CI passed:

   - `npm version --no-git-tag-version 2026.12.0` updates `package.json` and
     `package-lock.json`. The footer of the site shows this version.
   - `docs/releases/2026.12.0.md` holds the curated notes. One sentence that
     says what is new is enough, as GitHub's list of the merged pull requests
     is added below it. Sections are optional; their format is that of the
     [`publish-release` action][publish-release].

2. **Release:** wait until [CI][badge-url-build-status] passed for the merged
   commit on `dev`, then run this in a clone without local changes (Bash, Zsh
   or Fish; needs [`gh`](https://cli.github.com/), Node.js and a signing key
   that GitHub knows), with the version in place of `2026.12.0`. It stops at
   the first error, before anything is pushed:

   ```bash
   git fetch origin &&
   git switch --detach origin/dev &&
   node scripts/check-release-version.mjs v2026.12.0 &&
   test -s docs/releases/2026.12.0.md &&
   test "$(gh run list --repo elixir-cloud-aai/landing-page --workflow ci.yml --branch dev --event push --status success --commit "$(git rev-parse HEAD)" --json databaseId --jq length)" -gt 0 &&
   git tag -s v2026.12.0 -m v2026.12.0 &&
   git push --atomic origin HEAD:refs/heads/main refs/tags/v2026.12.0
   ```

   `--atomic` updates `main` and the tag together or, if GitHub refuses one of
   them, neither (delete the local tag then: `git tag -d v2026.12.0`). From
   here on, the host deploys the commit on its own.

3. **Approve** the job `Release image` of the
   [Release workflow](.github/workflows/release.yml) in the `release`
   environment. The workflow checks the tag and the commit, builds, scans and
   signs the image, and creates the GitHub release. If two releases wait, finish
   the older one first, so that the image tag `latest` ends at the newer one.

If a run fails, the live site is updated all the same: the host doesn't wait
for the workflow. Nobody needs to undo anything; what to do depends on the
job:

- The cause is gone or was outside the repository (for example an outage, or
  a missing setting): re-run the failed jobs. "Re-run all jobs" works only
  until the image is tagged.
- The cause is in the tagged commit (for example a vulnerability in the image,
  or a wrong version): fix it in a pull request and release the next version.
  Release tags can't be moved or deleted.

To check the image of a release:

```bash
gh attestation verify oci://ghcr.io/elixir-cloud-aai/landing-page:2026.12.0 --repo elixir-cloud-aai/landing-page
```

#### Repository settings

The Release workflow relies on these settings:

- an environment `release` with a required reviewer, for tags `v*` only
  (`Prepare release` fails without a reviewer);
- rules for tags: only version tags `v*.*.*`, created by administrators only,
  never moved or deleted;
- immutable releases.

#### Dry runs

To test a change to the workflow, release in a fork: the workflow takes the
registry from the repository's owner, so it pushes to
`ghcr.io/<your account>/landing-page` and creates the release in the fork (an
account name with upper-case letters doesn't work, as image names have none).
In the fork, enable Actions, create the environment `release` with yourself as
reviewer, push the commit to test to the fork's `dev`, with version and
notes set as for a release, wait for CI, and run the commands above with the
fork as `origin` and `--repo`. Afterwards, delete the fork's release, tag and
package.

### Images and other ways to run the site

Every [release](#releases) also publishes the image to the GitHub Container
Registry, `ghcr.io/elixir-cloud-aai/landing-page`, tagged with the version
(for example `2026.12.0`) and, for the newest version, `latest`. The live site
doesn't use these images; they are there for anyone who wants to run the site
from an image. The [Scan workflow](.github/workflows/scan.yml) scans the image
of the latest release every week. Images from before the first release are
tagged `sha-<commit>`.

[`docker-compose.yaml`](docker-compose.yaml) is an example for running the
site from that image, together with
[Watchtower](https://containrrr.dev/watchtower/), which pulls new images every
5 minutes and restarts the site:

```bash
git clone https://github.com/elixir-cloud-aai/landing-page.git
cd landing-page
docker compose up -d
```

The site listens on port 80 (change it in `docker-compose.yaml`). TLS is
expected to be terminated by a reverse proxy in front of it. To build locally
instead of pulling, run `docker compose up -d --build`; to run an older
version, pin the `site` image to its version tag and run
`docker compose up -d`.

Vercel builds preview deployments for pull requests and `dev`, which has a
stable preview URL: `vercel.json` turns off deployments of `main`, as the
production site is served from the host above.

The site used to be a PWA. `public/sw.js` is written by hand and only removes
the old service worker from the browsers of past visitors. Keep it until at
least November 2027.

### Slack invitation

<https://elixir-on.cloud/slack> redirects to the current invitation to our
Slack workspace. Always link to this address, here and in other repositories,
never to an invitation: invitations expire (by default
[after 30 days or 400 people][slack-invite-links]) and then have to be
replaced. To replace the invitation, change `SLACK_INVITATION_URL` in
[`next.config.js`](next.config.js), the only place that holds it, and bring
the change live as described above.

The weekly link check doesn't cover the invitation, because Slack rejects
automated requests: open the address in a browser to check it.

### Caching

The site sets its own `Cache-Control` headers, in the `headers` of
[`next.config.js`](next.config.js), so they are the same in the Docker image
and on Vercel:

| Paths                                                   | `Cache-Control`                                        |
| ------------------------------------------------------- | ------------------------------------------------------ |
| `/_next/static/` (JavaScript, CSS, fonts; hashed names) | `public, max-age=31536000, immutable` (set by Next.js) |
| `/_next/image` (optimized images)                       | source's max-age, at least 4 hours (Next.js default)   |
| Pages                                                   | `public, max-age=0, must-revalidate`                   |
| Other files of `public/` (images, logos, flags)         | `public, max-age=86400, stale-while-revalidate=604800` |
| `robots.txt`, `sitemap.xml`, `sitemap-<n>.xml`          | `public, max-age=3600`                                 |
| `sw.js` (removes the old PWA's worker, see above)       | `no-cache, no-store, must-revalidate`                  |

Caches revalidate pages on every request (a cheap `304 Not Modified` if a
page hasn't changed), so a deploy shows at once, and no cache serves a page
that points at `/_next/static/` files of an older image. Files of `public/`
have no hash in their names, so a changed image can take up to a day to
show, and a cache may serve the old one once more on a visit within the
following week (`stale-while-revalidate`); to replace one at once, give it a
new file name. 404s for unknown paths are not cached. A reverse proxy in front of the site should pass these
headers on and needs no cache rules of its own.
[`src/test/cache-policy.test.ts`](src/test/cache-policy.test.ts) checks
which rule applies to which path, and that every file in `public/` gets the
policy meant for it.

## Licence

This repository is licensed under [Apache 2.0](LICENSE), except:

- the ELIXIR On-Cloud logos in [`public/brand/`](public/brand/): trademarks
  of ELIXIR, from the brand kit, not under Apache 2.0
  ([`LicenseRef-ELIXIR-Trademark.txt`](public/brand/LicenseRef-ELIXIR-Trademark.txt));
  they may be used unchanged to refer to ELIXIR On-Cloud;
- the brand kit's icons in
  [`src/components/home/commitment-icons.tsx`](src/components/home/commitment-icons.tsx):
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), © ELIXIR
  On-Cloud, from the [brand kit][brand-kit];
- the fonts in [`src/fonts/`](src/fonts/): SIL Open Font License 1.1, with
  the licence next to each font (`OFL.txt`);
- third-party logos and images in [`public/`](public/) (for example
  `funding/`, `nodes/`, `aaai/`, `flags/`) and the contributor photos in
  `public/contributors/`: the rights stay with their owners.

## Contributing

Contributions are welcome! Report problems with the website or suggest
changes in the [issue tracker](../../issues), or open a pull request against
`dev`. For anything else, write to
[cloud-service@elixir-europe.org](mailto:cloud-service@elixir-europe.org).

Pull request titles become the commit messages on `dev`: they follow
[Conventional Commits](https://www.conventionalcommits.org/) and have at most
50 characters (see the [contributing guide of ELIXIR On-Cloud](https://github.com/elixir-cloud-aai/.github/blob/main/CONTRIBUTING.md)).
CI checks the title (job `PR title`) and rechecks it when you edit it.

[badge-build-status]: https://github.com/elixir-cloud-aai/landing-page/actions/workflows/ci.yml/badge.svg?branch=dev
[badge-coverage]: https://codecov.io/gh/elixir-cloud-aai/landing-page/branch/dev/graph/badge.svg?branch=dev
[badge-license]: https://img.shields.io/badge/license-Apache%202.0-blue.svg
[badge-release]: https://img.shields.io/github/v/release/elixir-cloud-aai/landing-page
[badge-url-build-status]: https://github.com/elixir-cloud-aai/landing-page/actions/workflows/ci.yml?query=branch%3Adev
[badge-url-coverage]: https://codecov.io/gh/elixir-cloud-aai/landing-page?branch=dev
[badge-url-license]: https://www.apache.org/licenses/LICENSE-2.0
[badge-url-release]: https://github.com/elixir-cloud-aai/landing-page/releases
[badge-website]: https://img.shields.io/website?url=https%3A%2F%2Felixir-on.cloud%2F
[brand-kit]: https://github.com/elixir-cloud-aai/brand/releases/tag/v1.1.0
[contributors]: https://elixir-on.cloud/contributors
[elixir-brand]: https://elixir-europe.org/sites/default/files/documents/elixir-brand-guidelines-2025.pdf
[ga4gh-driver-project]: https://www.ga4gh.org/driver_project/elixir-cloud-and-aai/
[github-logo]: https://brand.github.com/foundations/logo
[linkedin-downloads]: https://brand.linkedin.com/downloads
[linkedin-logo]: https://brand.linkedin.com/in-logo
[orcid-brand]: https://info.orcid.org/brand-guidelines/
[orcid-display]: https://info.orcid.org/documentation/integration-guide/orcid-id-display-guidelines/
[orcid-library]: https://orcid.filecamp.com/s/o/LdPTOOrMoSrjElD5/OJjCdaqbG7Jdu0ga
[publish-release]: https://github.com/elixir-cloud-aai/.github/blob/main/actions/publish-release/README.md
[slack-invite-links]: https://slack.com/help/articles/201330256-Invite-new-members-to-your-workspace
[tailwind-browsers]: https://tailwindcss.com/docs/upgrade-guide#browser-requirements
[website]: https://elixir-on.cloud/
