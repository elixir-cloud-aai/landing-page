import type { FC, ReactNode, SVGProps } from 'react';

// SPDX-FileCopyrightText: 2026 ELIXIR On-Cloud <cloud-service@elixir-europe.org>
// SPDX-License-Identifier: CC-BY-4.0
//
// Icons of the brand kit (https://github.com/elixir-cloud-aai/brand, v1.1.0,
// `icons/<colour>/<name>.svg`; CC BY 4.0,
// https://creativecommons.org/licenses/by/4.0/): the commitment icons
// `open`, `standards` and `vendor`, and the tag icon `agent`. The same paths,
// drawn in `currentColor` so that they follow the theme.
const BrandIcon: FC<SVGProps<SVGSVGElement> & { children: ReactNode }> = ({
  children,
  ...props
}) => (
  <svg
    aria-hidden="true"
    fill="none"
    focusable="false"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {children}
  </svg>
);

type IconProps = SVGProps<SVGSVGElement>;

export const OpenIcon: FC<IconProps> = (props) => (
  <BrandIcon {...props}>
    <rect height="10" rx="2" width="14" x="5" y="11" />
    <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
    <circle cx="12" cy="16" r="1.2" />
  </BrandIcon>
);

export const StandardsIcon: FC<IconProps> = (props) => (
  <BrandIcon {...props}>
    <path d="M9 3v5M15 3v5" />
    <path d="M6 8h12v3a6 6 0 0 1-12 0z" />
    <path d="M12 17v4" />
  </BrandIcon>
);

export const VendorIcon: FC<IconProps> = (props) => (
  <BrandIcon {...props}>
    <path d="M4 8h13l-3-3M20 16H7l3 3" />
  </BrandIcon>
);

export const AgentIcon: FC<IconProps> = (props) => (
  <BrandIcon {...props}>
    <rect height="11" rx="3" width="14" x="5" y="8" />
    <path d="M12 4v4M9 13h.01M15 13h.01" />
    <circle cx="12" cy="3.5" r="1" />
  </BrandIcon>
);
