import * as React from "react"
import {
  Popover as PopoverRoot,
  PopoverContent as PopoverContentPart,
  PopoverDescription as PopoverDescriptionPart,
  PopoverTitle as PopoverTitlePart,
  PopoverTrigger as PopoverTriggerPart,
  type PopoverProps,
} from "@ui-sdk/react/popover"

import { cn } from "@/lib/utils"

// UI SDK parts own their `data-slot` (popover-trigger, popover-content,
// popover-title, popover-description) and render in the browser's top layer,
// so there is no Portal or Positioner part: placement goes on the content.

type PopoverContentPartProps = React.ComponentProps<typeof PopoverContentPart>

/** UI SDK's sides, plus the logical names Base UI used for `start` and `end`. */
type PopoverSide =
  | NonNullable<PopoverContentPartProps["side"]>
  | "inline-start"
  | "inline-end"

function Popover(props: PopoverProps) {
  return <PopoverRoot {...props} />
}

function PopoverTrigger(
  props: React.ComponentProps<typeof PopoverTriggerPart>
) {
  return <PopoverTriggerPart {...props} />
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  ...props
}: Omit<PopoverContentPartProps, "side"> & { side?: PopoverSide }) {
  return (
    <PopoverContentPart
      align={align}
      alignOffset={alignOffset}
      side={
        side === "inline-start" ? "start" : side === "inline-end" ? "end" : side
      }
      sideOffset={sideOffset}
      className={cn(
        "flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden transition-[opacity,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({
  className,
  ...props
}: React.ComponentProps<typeof PopoverTitlePart>) {
  return (
    <PopoverTitlePart className={cn("font-medium", className)} {...props} />
  )
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<typeof PopoverDescriptionPart>) {
  return (
    <PopoverDescriptionPart
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
