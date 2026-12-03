import * as React from "react"
import {
  Select as SelectRoot,
  SelectContent as SelectContentPart,
  SelectGroup as SelectGroupPart,
  SelectGroupLabel as SelectGroupLabelPart,
  SelectItem as SelectItemPart,
  SelectItemIndicator as SelectItemIndicatorPart,
  SelectSeparator as SelectSeparatorPart,
  SelectTrigger as SelectTriggerPart,
  SelectValue as SelectValuePart,
  type ListData,
  type SelectProps as SelectRootProps,
} from "@ui-sdk/react/select"

import { cn } from "@/lib/utils"
import { ChevronDownIcon, CheckIcon } from "@/components/ui/icon"

// UI SDK parts own their `data-slot` (select-trigger, select-value,
// select-content, select-group, select-group-label, select-item,
// select-item-indicator, select-separator). The content renders in the
// browser's top layer, so there is no Portal or Positioner part and no z-index.

/** Kernel wrappers merge class names with `cn`, so they take a string only. */
type WithClassName<Props> = Omit<Props, "className"> & { className?: string }

type DistributiveOmit<Props, Key extends PropertyKey> = Props extends unknown
  ? Omit<Props, Key>
  : never

type SelectExtras = {
  /**
   * @deprecated Ignored: the select root renders no element. Name the control
   * with `aria-label` on `<SelectTrigger>` (or a field label).
   */
  "aria-label"?: string
}

/** The Base UI shorthand Kernel consumers use: `{ value: "Label" }`. */
type SelectItemsRecord = Record<string, string>

function Select<T = string, Multiple extends boolean | undefined = false>(
  props: SelectRootProps<T, Multiple> & SelectExtras
): React.JSX.Element
function Select<Multiple extends boolean | undefined = false>(
  props: DistributiveOmit<SelectRootProps<string, Multiple>, "items"> &
    SelectExtras & { items: SelectItemsRecord }
): React.JSX.Element
function Select({
  items,
  "aria-label": _ariaLabel,
  ...props
}: SelectExtras & {
  items?: ListData<unknown> | SelectItemsRecord
  [option: string]: unknown
}) {
  // UI SDK takes items as an array. A `{ value: label }` record is converted,
  // keyed by its content so an inline object literal stays stable.
  const record = items && !Array.isArray(items) ? items : undefined
  const recordKey = record ? JSON.stringify(record) : undefined
  const data = React.useMemo(
    () =>
      record
        ? Object.entries(record).map(([value, label]) => ({ value, label }))
        : (items as ListData<unknown> | undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [recordKey ?? items]
  )

  return (
    <SelectRoot
      {...(props as SelectRootProps<unknown>)}
      items={data}
    />
  )
}

function SelectGroup({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof SelectGroupPart>>) {
  return (
    <SelectGroupPart className={cn("scroll-my-1", className)} {...props} />
  )
}

function SelectValue({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof SelectValuePart>>) {
  return (
    <SelectValuePart
      className={cn("flex flex-1 text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: Omit<
  WithClassName<React.ComponentProps<typeof SelectTriggerPart>>,
  "children"
> & {
  children?: React.ReactNode
  size?: "sm" | "default"
}) {
  return (
    <SelectTriggerPart
      data-size={size}
      className={cn(
        "flex w-full items-center justify-between gap-1.5 rounded-[var(--radius-control)] border border-input bg-transparent pt-[7px] pb-[9px] pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-(--control-h) data-[size=sm]:h-(--control-h-sm) *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </SelectTriggerPart>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  alignItemWithTrigger = false,
  ...props
}: WithClassName<React.ComponentProps<typeof SelectContentPart>>) {
  return (
    <SelectContentPart
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      alignItemWithTrigger={alignItemWithTrigger}
      data-align-trigger={alignItemWithTrigger}
      // Select content keeps the browser's native popover border, padding and
      // background, so each is set explicitly here.
      className={cn(
        "max-h-(--available-height) min-w-[max(var(--anchor-width),9rem)] origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--radius-floating)] border-0 bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none transition-[opacity,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-[align-trigger=true]:transition-none",
        className
      )}
      {...props}
    >
      {children}
    </SelectContentPart>
  )
}

/** A group's heading. Renders UI SDK's `SelectGroupLabel`. */
function SelectLabel({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof SelectGroupLabelPart>>) {
  return (
    <SelectGroupLabelPart
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem<T = string>({
  className,
  children,
  ...props
}: Omit<
  WithClassName<React.ComponentProps<typeof SelectItemPart<T>>>,
  "children"
> & {
  children?: React.ReactNode
}) {
  return (
    <SelectItemPart<T>
      className={cn(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <span className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </span>
      <SelectItemIndicatorPart className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <CheckIcon className="pointer-events-none" />
      </SelectItemIndicatorPart>
    </SelectItemPart>
  )
}

function SelectSeparator({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof SelectSeparatorPart>>) {
  return (
    <SelectSeparatorPart
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

/**
 * @deprecated UI SDK Select has no scroll-arrow parts: the content scrolls
 * natively inside `--available-height`. Kept for source compatibility; renders
 * nothing.
 */
function SelectScrollUpButton(_props: React.ComponentProps<"div">) {
  return null
}

/**
 * @deprecated UI SDK Select has no scroll-arrow parts: the content scrolls
 * natively inside `--available-height`. Kept for source compatibility; renders
 * nothing.
 */
function SelectScrollDownButton(_props: React.ComponentProps<"div">) {
  return null
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
