import type * as React from "react"
import {
  NavigationMenu as NavigationMenuRoot,
  NavigationMenuContent as NavigationMenuContentPart,
  NavigationMenuIndicator as NavigationMenuIndicatorPart,
  NavigationMenuItem as NavigationMenuItemPart,
  NavigationMenuLink as NavigationMenuLinkPart,
  NavigationMenuList as NavigationMenuListPart,
  NavigationMenuTrigger as NavigationMenuTriggerPart,
  NavigationMenuViewport as NavigationMenuViewportPart,
} from "@ui-sdk/react/navigation-menu"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { ChevronDownIcon } from "@/components/ui/icon"

// UI SDK parts own their `data-slot` (navigation-menu, navigation-menu-list,
// navigation-menu-item, navigation-menu-trigger, navigation-menu-content,
// navigation-menu-link, navigation-menu-viewport, navigation-menu-indicator).
// One viewport popup, rendered in the top layer, holds whichever content is
// open — there is no Portal, Positioner or Popup part.

type ViewportProps = Omit<
  React.ComponentProps<typeof NavigationMenuViewportPart>,
  "className"
> & { className?: string }

function NavigationMenu({
  align = "start",
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof NavigationMenuRoot>,
  "className" | "children"
> & {
  className?: string
  children?: React.ReactNode
  align?: ViewportProps["align"]
}) {
  return (
    <NavigationMenuRoot
      className={cn(
        "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
        className
      )}
      {...props}
    >
      {children}
      <NavigationMenuPositioner align={align} />
    </NavigationMenuRoot>
  )
}

function NavigationMenuList({
  className,
  ...props
}: Omit<React.ComponentProps<typeof NavigationMenuListPart>, "className"> & {
  className?: string
}) {
  return (
    <NavigationMenuListPart
      className={cn(
        "group flex flex-1 list-none items-center justify-center gap-0",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuItem({
  className,
  ...props
}: Omit<React.ComponentProps<typeof NavigationMenuItemPart>, "className"> & {
  className?: string
}) {
  return (
    <NavigationMenuItemPart className={cn("relative", className)} {...props} />
  )
}

const navigationMenuTriggerStyle = cva(
  "group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all outline-none hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-open:bg-muted/50 data-open:hover:bg-muted data-open:focus:bg-muted"
)

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof NavigationMenuTriggerPart>,
  "className" | "children"
> & {
  className?: string
  children?: React.ReactNode
}) {
  return (
    <NavigationMenuTriggerPart
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      {...props}
    >
      {children}{" "}
      <ChevronDownIcon
        className="relative top-px ml-1 size-3 transition duration-[var(--duration-slow)] ease-[var(--ease-out)] group-data-open/navigation-menu-trigger:rotate-180"
        aria-hidden="true"
      />
    </NavigationMenuTriggerPart>
  )
}

/**
 * A panel. While open it renders inside the viewport, pinned to its corner
 * with its own width, so the viewport can take its size. Panels slide past
 * each other (`data-motion`) when another item takes over.
 */
function NavigationMenuContent({
  className,
  ...props
}: Omit<React.ComponentProps<typeof NavigationMenuContentPart>, "className"> & {
  className?: string
}) {
  return (
    <NavigationMenuContentPart
      className={cn(
        "absolute top-0 left-0 w-max p-1 transition-[opacity,translate] duration-[var(--duration-slow)] ease-[var(--ease-out)] data-starting-style:opacity-0 data-ending-style:opacity-0 data-[motion=from-end]:data-starting-style:translate-x-[50%] data-[motion=from-start]:data-starting-style:translate-x-[-50%] data-[motion=to-end]:data-ending-style:translate-x-[50%] data-[motion=to-start]:data-ending-style:translate-x-[-50%] **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none",
        className
      )}
      {...props}
    />
  )
}

/**
 * Kept under its Base UI name for source compatibility: this is UI SDK's
 * `NavigationMenuViewport`, the single popup every content renders into.
 * `NavigationMenu` renders one for you.
 */
function NavigationMenuPositioner({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  ...props
}: ViewportProps) {
  return (
    <NavigationMenuViewportPart
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      className={cn(
        "h-(--viewport-height) w-(--viewport-width) max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow ring-1 ring-foreground/10 outline-none transition-[opacity,scale,width,height,left,top] duration-[var(--duration-slow)] ease-[var(--ease-out)] data-starting-style:scale-90 data-starting-style:opacity-0 data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-[var(--duration-fast)]",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuLink({
  className,
  active,
  current = active,
  ...props
}: Omit<React.ComponentProps<typeof NavigationMenuLinkPart>, "className"> & {
  className?: string
  /** @deprecated Base UI name; use `current`. */
  active?: boolean
}) {
  return (
    <NavigationMenuLinkPart
      current={current}
      className={cn(
        "flex items-center gap-2 rounded-lg p-2 text-sm transition-all outline-none hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 in-data-[slot=navigation-menu-content]:rounded-md data-current:bg-muted/50 data-current:hover:bg-muted data-current:focus:bg-muted [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

/**
 * A small arrow under the open trigger. Place it inside `NavigationMenu`,
 * which is its positioned ancestor.
 */
function NavigationMenuIndicator({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof NavigationMenuIndicatorPart>,
  "className" | "children"
> & {
  className?: string
}) {
  return (
    <NavigationMenuIndicatorPart
      className={cn(
        "absolute top-full left-(--active-item-left) z-1 flex h-1.5 w-(--active-item-width) items-end justify-center overflow-hidden opacity-0 transition-opacity duration-[var(--duration-base)] ease-[var(--ease-out)] data-open:opacity-100",
        className
      )}
      {...props}
    >
      <div className="relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-border shadow-md" />
    </NavigationMenuIndicatorPart>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuPositioner,
}
