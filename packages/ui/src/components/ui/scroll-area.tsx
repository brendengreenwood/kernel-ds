import * as React from "react"
import {
  ScrollArea as ScrollAreaRoot,
  ScrollAreaContent as ScrollAreaContentPart,
  ScrollAreaCorner as ScrollAreaCornerPart,
  ScrollAreaScrollbar as ScrollAreaScrollbarPart,
  ScrollAreaThumb as ScrollAreaThumbPart,
  ScrollAreaViewport as ScrollAreaViewportPart,
} from "@ui-sdk/react/scroll-area"

import { cn } from "@/lib/utils"

// UI SDK parts own their `data-slot` (scroll-area, scroll-area-viewport,
// scroll-area-content, scroll-area-scrollbar, scroll-area-thumb,
// scroll-area-corner). A scrollbar carries `data-visible` while it should show.

function ScrollArea({
  className,
  children,
  // Show the scrollbar whenever the content overflows, as before. UI SDK's own
  // default is "hover".
  type = "auto",
  ...props
}: Omit<React.ComponentProps<typeof ScrollAreaRoot>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <ScrollAreaRoot type={type} className={cn("relative", className)} {...props}>
      <ScrollAreaViewportPart className="size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1">
        <ScrollAreaContentPart>{children}</ScrollAreaContentPart>
      </ScrollAreaViewportPart>
      <ScrollBar />
      <ScrollAreaCornerPart />
    </ScrollAreaRoot>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaScrollbarPart>) {
  return (
    <ScrollAreaScrollbarPart
      orientation={orientation}
      className={cn(
        "flex touch-none p-px opacity-0 transition-[color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-out)] select-none data-visible:opacity-100 data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:w-2.5 data-vertical:border-l data-vertical:border-l-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaThumbPart className="relative flex-1 rounded-full bg-border" />
    </ScrollAreaScrollbarPart>
  )
}

export { ScrollArea, ScrollBar }
