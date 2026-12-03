import * as React from "react"
import {
  HoverCard as HoverCardRoot,
  HoverCardContent as HoverCardContentPart,
  HoverCardTrigger as HoverCardTriggerPart,
  type HoverCardProps,
} from "@ui-sdk/react/hover-card"

import { cn } from "@/lib/utils"

// UI SDK parts own their `data-slot` (hover-card-trigger, hover-card-content)
// and render in the browser's top layer, so there is no Portal or Positioner
// part: placement goes on the content.

type HoverCardContentPartProps = React.ComponentProps<
  typeof HoverCardContentPart
>

/** UI SDK's sides, plus the logical names Base UI used for `start` and `end`. */
type HoverCardSide =
  | NonNullable<HoverCardContentPartProps["side"]>
  | "inline-start"
  | "inline-end"

function HoverCard(props: HoverCardProps) {
  return <HoverCardRoot {...props} />
}

function HoverCardTrigger(
  props: React.ComponentProps<typeof HoverCardTriggerPart>
) {
  return <HoverCardTriggerPart {...props} />
}

function HoverCardContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 4,
  ...props
}: Omit<HoverCardContentPartProps, "side"> & { side?: HoverCardSide }) {
  return (
    <HoverCardContentPart
      align={align}
      alignOffset={alignOffset}
      side={
        side === "inline-start" ? "start" : side === "inline-end" ? "end" : side
      }
      sideOffset={sideOffset}
      className={cn(
        "w-64 origin-(--transform-origin) rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden transition-[opacity,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
