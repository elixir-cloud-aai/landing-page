'use client';

import { ComponentProps, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

export type { GlobeMarker } from './3d-globe';

const placeholder = (
  <div className="flex h-[500px] w-full items-center justify-center">
    <div className="h-64 w-64 shrink-0 animate-pulse rounded-full bg-muted" />
  </div>
);

// three.js is the heaviest dependency on the site. Load it in its own chunk,
// on the client only, so it doesn't block first paint.
const Globe3D = dynamic(() => import('./3d-globe'), {
  ssr: false,
  loading: () => placeholder,
});

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

// Without WebGL (disabled GPU, some older devices) three.js throws, so show a
// static fallback instead of a broken canvas.
export default function LazyGlobe3D(props: ComponentProps<typeof Globe3D>) {
  const [webgl, setWebgl] = useState<boolean | null>(null);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL is detected on the client only, after hydration
  useEffect(() => setWebgl(supportsWebGL()), []);

  if (webgl === null) {
    return placeholder;
  }
  if (!webgl) {
    return (
      <div className="flex h-[500px] w-full items-center justify-center">
        <div className="h-64 w-64 shrink-0 rounded-full bg-linear-to-br/srgb from-brand-teal/30 via-brand-orange/20 to-transparent" />
      </div>
    );
  }
  return <Globe3D {...props} />;
}
