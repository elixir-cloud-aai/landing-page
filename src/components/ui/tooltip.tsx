'use client';

import type { ReactElement, ReactNode } from 'react';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';

/**
 * Shows a short text above its child on hover and keyboard focus; Escape
 * closes it. Touch screens and screen readers don't get it, so the child
 * needs an accessible name of its own.
 */
function Tooltip({
  text,
  children,
}: {
  text: ReactNode;
  // A single element that can have the focus, e.g. a link
  children: ReactElement;
}) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger delay={200} render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner className="z-50" sideOffset={6}>
          <TooltipPrimitive.Popup
            className="rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md"
            data-slot="tooltip"
          >
            {text}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export { Tooltip };
