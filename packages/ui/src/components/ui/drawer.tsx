"use client"

import * as React from "react"
import {
  Drawer as DrawerRoot,
  DrawerBackdrop as DrawerBackdropPart,
  DrawerClose as DrawerClosePart,
  DrawerContent as DrawerContentPart,
  DrawerDescription as DrawerDescriptionPart,
  DrawerTitle as DrawerTitlePart,
  DrawerTrigger as DrawerTriggerPart,
  type DrawerProps as DrawerRootProps,
} from "@ui-sdk/react/drawer"

import { cn } from "@/lib/utils"

// UI SDK parts own their `data-slot` (drawer-trigger, drawer-backdrop,
// drawer-viewport, drawer-content, drawer-title, drawer-description,
// drawer-close) and render in the browser's top layer, so there is no Portal
// part. The drawer positions and translates the content, manages the
// backdrop's opacity, traps focus and respects reduced motion itself.

type DrawerProps = DrawerRootProps & {
  /** The edge the drawer comes from. Alias of `side`, kept from the vaul API. */
  direction?: "top" | "right" | "bottom" | "left"
  /** @deprecated No effect: UI SDK Drawer does not scale the page behind it (see `DrawerOutlet` keyframes). */
  shouldScaleBackground?: boolean
}

function Drawer({
  direction,
  shouldScaleBackground: _shouldScaleBackground,
  side,
  ...props
}: DrawerProps) {
  return <DrawerRoot side={side ?? direction} {...props} />
}

/**
 * `asChild` is kept from the vaul API: the single child element becomes the
 * part's element, the same as passing it to `render`.
 */
function asChildProps<Props extends { children?: unknown; render?: unknown }>(
  asChild: boolean | undefined,
  props: Props
): Props {
  const child = props.children
  if (!asChild || !React.isValidElement<{ children?: React.ReactNode }>(child)) {
    return props
  }
  return { ...props, render: child, children: child.props.children }
}

function DrawerTrigger({
  asChild,
  ...props
}: React.ComponentProps<typeof DrawerTriggerPart> & {
  /** Renders the single child element as the trigger. Same as `render`. */
  asChild?: boolean
}) {
  return <DrawerTriggerPart {...asChildProps(asChild, props)} />
}

/**
 * Kept for source compatibility: UI SDK popups render in the top layer, so a
 * portal has nothing to do. Renders its children in place.
 */
function DrawerPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function DrawerClose({
  asChild,
  ...props
}: React.ComponentProps<typeof DrawerClosePart> & {
  /** Renders the single child element as the close button. Same as `render`. */
  asChild?: boolean
}) {
  return <DrawerClosePart {...asChildProps(asChild, props)} />
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerBackdropPart>) {
  return (
    <DrawerBackdropPart
      className={cn(
        "fixed inset-0 bg-black/10 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  )
}

function DrawerContent({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof DrawerContentPart>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <>
      <DrawerOverlay />
      <DrawerContentPart
        className={cn(
          "group/drawer-content flex h-auto flex-col bg-popover text-sm text-popover-foreground outline-none data-[side=bottom]:max-h-[80vh] data-[side=bottom]:rounded-t-xl data-[side=bottom]:border-t data-[side=left]:w-3/4 data-[side=left]:rounded-r-xl data-[side=left]:border-r data-[side=right]:w-3/4 data-[side=right]:rounded-l-xl data-[side=right]:border-l data-[side=top]:max-h-[80vh] data-[side=top]:rounded-b-xl data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
          className
        )}
        {...props}
      >
        <div className="mx-auto mt-4 hidden h-1 w-[100px] shrink-0 rounded-full bg-muted group-data-[side=bottom]/drawer-content:block" />
        {children}
      </DrawerContentPart>
    </>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-0.5 p-4 group-data-[side=bottom]/drawer-content:text-center group-data-[side=top]/drawer-content:text-center md:gap-0.5 md:text-left",
        className
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerTitlePart>) {
  return (
    <DrawerTitlePart
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerDescriptionPart>) {
  return (
    <DrawerDescriptionPart
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}
