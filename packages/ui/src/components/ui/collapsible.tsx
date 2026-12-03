import * as React from "react"
import {
  Collapsible as CollapsibleRoot,
  CollapsiblePanel as CollapsiblePanelPart,
  CollapsibleTrigger as CollapsibleTriggerPart,
} from "@ui-sdk/react/collapsible"

import { cn } from "@/lib/utils"

// UI SDK parts own their `data-slot` (collapsible, collapsible-trigger,
// collapsible-panel) and expose state as `data-open` / `data-closed`.

function Collapsible(props: React.ComponentProps<typeof CollapsibleRoot>) {
  return <CollapsibleRoot {...props} />
}

function CollapsibleTrigger(
  props: React.ComponentProps<typeof CollapsibleTriggerPart>
) {
  return <CollapsibleTriggerPart {...props} />
}

function CollapsibleContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePanelPart>) {
  return (
    <CollapsiblePanelPart
      // Height runs between 0 and the measured --collapsible-panel-height.
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-[var(--duration-base)] ease-[var(--ease-out)] data-starting-style:h-0 data-ending-style:h-0",
        className
      )}
      {...props}
    />
  )
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
