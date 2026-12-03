import * as React from "react"
import {
  Menu as MenuRoot,
  MenuCheckboxItem as MenuCheckboxItemPart,
  MenuContent as MenuContentPart,
  MenuContextTrigger as MenuContextTriggerPart,
  MenuGroup as MenuGroupPart,
  MenuGroupLabel as MenuGroupLabelPart,
  MenuItem as MenuItemPart,
  MenuItemIndicator as MenuItemIndicatorPart,
  MenuRadioGroup as MenuRadioGroupPart,
  MenuRadioItem as MenuRadioItemPart,
  MenuSeparator as MenuSeparatorPart,
  MenuSub as MenuSubRoot,
  MenuSubContent as MenuSubContentPart,
  MenuSubTrigger as MenuSubTriggerPart,
  type MenuProps,
  type MenuSubProps,
} from "@ui-sdk/react/menu"

import { cn } from "@/lib/utils"
import { ChevronRightIcon, CheckIcon } from "@/components/ui/icon"

// UI SDK has no separate context-menu component: a context menu is a Menu
// opened from a `MenuContextTrigger` (right-click, long press, Shift+F10).
// Parts own their `data-slot` (menu-context-trigger, menu-content, menu-item,
// …) and render in the top layer, so there is no Portal or Positioner part.
// Items report the active row with `data-highlighted` rather than `:focus`.

type ContentPartProps = React.ComponentProps<typeof MenuContentPart>

/** Base UI's logical sides, still accepted and mapped to UI SDK's start/end. */
type MenuSide = NonNullable<ContentPartProps["side"]> | "inline-start" | "inline-end"

function resolveSide(side: MenuSide | undefined): ContentPartProps["side"] {
  if (side === "inline-start") return "start"
  if (side === "inline-end") return "end"
  return side
}

const menuContentClass =
  "max-h-(--available-height) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground ring-1 ring-foreground/10 outline-none transition-[opacity,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0"

function ContextMenu(props: MenuProps) {
  return <MenuRoot {...props} />
}

/**
 * Kept for source compatibility: UI SDK popups render in the top layer, so a
 * portal has nothing to do. Renders its children in place.
 */
function ContextMenuPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

/**
 * The area that opens the menu. Give it `tabIndex={0}` when the menu should
 * also open from the keyboard (Shift+F10 or the context-menu key).
 */
function ContextMenuTrigger({
  className,
  ...props
}: Omit<React.ComponentProps<typeof MenuContextTriggerPart>, "className"> & {
  className?: string
}) {
  return (
    <MenuContextTriggerPart
      className={cn("select-none", className)}
      {...props}
    />
  )
}

type ContextMenuContentProps = Omit<ContentPartProps, "side" | "className"> & {
  className?: string
  side?: MenuSide
}

/** Opens at the pointer; placement props are relative to that point. */
function ContextMenuContent({
  className,
  side,
  ...props
}: ContextMenuContentProps) {
  return (
    <MenuContentPart
      side={resolveSide(side)}
      className={cn(menuContentClass, "shadow-md", className)}
      {...props}
    />
  )
}

function ContextMenuGroup(props: React.ComponentProps<typeof MenuGroupPart>) {
  return <MenuGroupPart {...props} />
}

/** Must sit inside a `ContextMenuGroup` or `ContextMenuRadioGroup`. */
function ContextMenuLabel({
  className,
  inset,
  ...props
}: Omit<React.ComponentProps<typeof MenuGroupLabelPart>, "className"> & {
  className?: string
  inset?: boolean
}) {
  return (
    <MenuGroupLabelPart
      data-inset={inset}
      className={cn(
        "px-1.5 py-1 text-xs font-medium text-muted-foreground data-inset:pl-7",
        className
      )}
      {...props}
    />
  )
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  closeOnClick,
  closeOnSelect = closeOnClick,
  onClick,
  onSelect,
  ...props
}: Omit<React.ComponentProps<typeof MenuItemPart>, "className"> & {
  className?: string
  inset?: boolean
  variant?: "default" | "destructive"
  /** @deprecated Base UI name; use `closeOnSelect`. */
  closeOnClick?: boolean
}) {
  // UI SDK runs `onSelect` for pointer and keyboard activation alike, but a
  // keyboard activation dispatches no click. Routing `onClick` through
  // `onSelect` keeps existing `onClick` handlers working from the keyboard.
  const handleSelect =
    onClick || onSelect
      ? (event: Event) => {
          onClick?.(event as unknown as React.MouseEvent<HTMLDivElement>)
          return onSelect?.(event)
        }
      : undefined

  return (
    <MenuItemPart
      data-inset={inset}
      data-variant={variant}
      closeOnSelect={closeOnSelect}
      onSelect={handleSelect}
      className={cn(
        "group/context-menu-item relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-inset:pl-7 data-[variant=destructive]:text-destructive data-[variant=destructive]:data-highlighted:bg-destructive/10 data-[variant=destructive]:data-highlighted:text-destructive dark:data-[variant=destructive]:data-highlighted:bg-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-highlighted:*:[svg]:text-accent-foreground data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function ContextMenuSub(props: MenuSubProps) {
  return <MenuSubRoot {...props} />
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuSubTriggerPart>,
  "className" | "children"
> & {
  className?: string
  children?: React.ReactNode
  inset?: boolean
}) {
  return (
    <MenuSubTriggerPart
      data-inset={inset}
      className={cn(
        "flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-inset:pl-7 data-open:bg-accent data-open:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto" aria-hidden="true" />
    </MenuSubTriggerPart>
  )
}

/**
 * Placement defaults to UI SDK's submenu behaviour: beside the trigger
 * (mirrored in right-to-left text), first item lined up with the trigger.
 */
function ContextMenuSubContent({
  className,
  side,
  ...props
}: ContextMenuContentProps) {
  return (
    <MenuSubContentPart
      side={resolveSide(side)}
      className={cn(menuContentClass, "shadow-lg", className)}
      {...props}
    />
  )
}

function ContextMenuCheckboxItem({
  className,
  children,
  inset,
  value,
  closeOnClick,
  closeOnSelect = closeOnClick,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuCheckboxItemPart>,
  "className" | "children" | "value"
> & {
  className?: string
  children?: React.ReactNode
  inset?: boolean
  /** Identifies the item in the menu's `onCheckedChange`. Generated when omitted. */
  value?: string
  /** @deprecated Base UI name; use `closeOnSelect`. */
  closeOnClick?: boolean
}) {
  const generatedValue = React.useId()

  return (
    <MenuCheckboxItemPart
      data-inset={inset}
      value={value ?? generatedValue}
      closeOnSelect={closeOnSelect}
      className={cn(
        "relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute right-2">
        <MenuItemIndicatorPart>
          <CheckIcon />
        </MenuItemIndicatorPart>
      </span>
      {children}
    </MenuCheckboxItemPart>
  )
}

function ContextMenuRadioGroup<T extends string = string>(
  props: React.ComponentProps<typeof MenuRadioGroupPart<T>>
) {
  return <MenuRadioGroupPart {...props} />
}

function ContextMenuRadioItem({
  className,
  children,
  inset,
  closeOnClick,
  closeOnSelect = closeOnClick,
  ...props
}: Omit<
  React.ComponentProps<typeof MenuRadioItemPart>,
  "className" | "children"
> & {
  className?: string
  children?: React.ReactNode
  inset?: boolean
  /** @deprecated Base UI name; use `closeOnSelect`. */
  closeOnClick?: boolean
}) {
  return (
    <MenuRadioItemPart
      data-inset={inset}
      closeOnSelect={closeOnSelect}
      className={cn(
        "relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute right-2">
        <MenuItemIndicatorPart>
          <CheckIcon />
        </MenuItemIndicatorPart>
      </span>
      {children}
    </MenuRadioItemPart>
  )
}

function ContextMenuSeparator({
  className,
  ...props
}: Omit<React.ComponentProps<typeof MenuSeparatorPart>, "className"> & {
  className?: string
}) {
  return (
    <MenuSeparatorPart
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-data-highlighted/context-menu-item:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
}
