"use client"

import * as React from "react"
import {
  Tooltip as TooltipRoot,
  TooltipArrow as TooltipArrowPart,
  TooltipContent as TooltipContentPart,
  TooltipTrigger as TooltipTriggerPart,
  type TooltipProps,
} from "@ui-sdk/react/tooltip"

import { cn } from "@/lib/utils"

// UI SDK parts own their `data-slot` (tooltip-trigger, tooltip-content,
// tooltip-arrow) and render in the browser's top layer, so there is no Portal
// or Positioner part: placement goes on the content. Tooltips group on their
// own, so UI SDK has no provider; ours only hands down default delays.

type TooltipDelays = { delay?: number; closeDelay?: number }

const TooltipDelayContext = React.createContext<TooltipDelays>({})

function TooltipProvider({
  delay = 0,
  closeDelay,
  children,
}: TooltipDelays & {
  children?: React.ReactNode
  /** @deprecated No effect: UI SDK tooltips group on their own, with their own timing. */
  timeout?: number
}) {
  const delays = React.useMemo(
    () => ({ delay, closeDelay }),
    [delay, closeDelay]
  )
  return (
    <TooltipDelayContext.Provider value={delays}>
      {children}
    </TooltipDelayContext.Provider>
  )
}

function Tooltip({ delay, closeDelay, ...props }: TooltipProps) {
  const defaults = React.useContext(TooltipDelayContext)
  return (
    <TooltipRoot
      delay={delay ?? defaults.delay}
      closeDelay={closeDelay ?? defaults.closeDelay}
      {...props}
    />
  )
}

function TooltipTrigger(
  props: React.ComponentProps<typeof TooltipTriggerPart>
) {
  return <TooltipTriggerPart {...props} />
}

type TooltipContentPartProps = React.ComponentProps<typeof TooltipContentPart>

/** UI SDK's sides, plus the logical names Base UI used for `start` and `end`. */
type TooltipSide =
  | NonNullable<TooltipContentPartProps["side"]>
  | "inline-start"
  | "inline-end"

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  hidden,
  children,
  ...props
}: Omit<TooltipContentPartProps, "side" | "children"> & {
  children?: React.ReactNode
  side?: TooltipSide
}) {
  // The part owns its `hidden` attribute, so a caller's `hidden` (the sidebar
  // hides its tooltips while expanded) leaves the content out instead.
  if (hidden) return null

  return (
    <TooltipContentPart
      align={align}
      alignOffset={alignOffset}
      side={
        side === "inline-start" ? "start" : side === "inline-end" ? "end" : side
      }
      sideOffset={sideOffset}
      className={cn(
        "inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background transition-[opacity,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-instant:transition-none",
        className
      )}
      {...props}
    >
      {children}
      <TooltipArrowPart className="size-2.5 rotate-45 rounded-[2px] bg-foreground data-[side=bottom]:-top-[3px] data-[side=left]:-right-1 data-[side=right]:-left-1 data-[side=top]:-bottom-[3px]" />
    </TooltipContentPart>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
