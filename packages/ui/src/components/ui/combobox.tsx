"use client"

import * as React from "react"
import {
  Combobox as ComboboxRoot,
  ComboboxChip as ComboboxChipPart,
  ComboboxChipRemove as ComboboxChipRemovePart,
  ComboboxChips as ComboboxChipsPart,
  ComboboxClear as ComboboxClearPart,
  ComboboxContent as ComboboxContentPart,
  ComboboxEmpty as ComboboxEmptyPart,
  ComboboxGroup as ComboboxGroupPart,
  ComboboxGroupLabel as ComboboxGroupLabelPart,
  ComboboxInput as ComboboxInputPart,
  ComboboxItem as ComboboxItemPart,
  ComboboxItemIndicator as ComboboxItemIndicatorPart,
  ComboboxList as ComboboxListPart,
  ComboboxSeparator as ComboboxSeparatorPart,
  ComboboxTrigger as ComboboxTriggerPart,
  ComboboxValue as ComboboxValuePart,
  type ComboboxContentState,
  type ComboboxValueProps,
  type ListData,
} from "@ui-sdk/react/combobox"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import { CheckIcon, ChevronDownIcon, XIcon } from "@/components/ui/icon"

// UI SDK parts own their `data-slot` (combobox-input, combobox-trigger,
// combobox-clear, combobox-content, combobox-list, combobox-item,
// combobox-group, combobox-group-label, combobox-empty, combobox-separator,
// combobox-chips, combobox-chip, combobox-chip-remove). The content renders in
// the browser's top layer, so there is no Portal or Positioner part.

/** Kernel wrappers merge class names with `cn`, so they take a string only. */
type WithClassName<Props> = Omit<Props, "className"> & { className?: string }

/** The visible (filtered) items of the nearest `<ComboboxList>`. */
const ComboboxItemsContext = React.createContext<ListData<unknown>>([])

/** The value of the chip being rendered by `<ComboboxValue>`. */
const ComboboxChipValueContext = React.createContext<{ value: unknown } | null>(
  null
)

const Combobox = ComboboxRoot

/**
 * The selected value. A function child receives the value itself (a list with
 * `multiple`), as it did on Base UI; each element it returns for a list is
 * paired with the value at the same position, so `<ComboboxChip>` can omit
 * `value`.
 */
function ComboboxValue({
  children,
  ...props
}: ComboboxValueProps & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children?: React.ReactNode | ((value: any) => React.ReactNode)
}) {
  if (typeof children !== "function") {
    return <ComboboxValuePart {...props}>{children}</ComboboxValuePart>
  }
  return (
    <ComboboxValuePart {...props}>
      {(state) => {
        const rendered = children(state.value)
        if (!Array.isArray(state.value)) return rendered
        const values = state.value as unknown[]
        const nodes = React.Children.toArray(rendered)
        if (nodes.length !== values.length) return rendered
        return nodes.map((node, index) => (
          <ComboboxChipValueContext.Provider
            key={React.isValidElement(node) ? node.key : index}
            value={{ value: values[index] }}
          >
            {node}
          </ComboboxChipValueContext.Provider>
        ))
      }}
    </ComboboxValuePart>
  )
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: Omit<
  WithClassName<React.ComponentProps<typeof ComboboxTriggerPart>>,
  "children"
> & {
  children?: React.ReactNode
}) {
  return (
    <ComboboxTriggerPart
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </ComboboxTriggerPart>
  )
}

function ComboboxClear({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxClearPart>>) {
  return (
    <ComboboxClearPart
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxClearPart>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxInputPart>> & {
  children?: React.ReactNode
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <InputGroup
      className={cn(
        "w-auto has-[[data-slot=combobox-input]:focus-visible]:border-ring has-[[data-slot=combobox-input]:focus-visible]:ring-3 has-[[data-slot=combobox-input]:focus-visible]:ring-ring/50",
        className
      )}
    >
      {/* The part is the input itself (it owns `data-slot="combobox-input"`),
          styled like Kernel's <InputGroupInput>. */}
      <ComboboxInputPart
        disabled={disabled || undefined}
        className="h-(--control-h) w-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-2.5 pt-[3px] pb-[5px] text-base shadow-none ring-0 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <ComboboxTrigger
            render={<InputGroupButton size="icon-xs" variant="ghost" />}
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-open:bg-transparent"
            disabled={disabled || undefined}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled || undefined} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

type ComboboxContentPartProps = React.ComponentProps<typeof ComboboxContentPart>

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: Omit<WithClassName<ComboboxContentPartProps>, "anchor"> & {
  /** An element, selector, point or rect — or a ref from `useComboboxAnchor()`. */
  anchor?: ComboboxContentPartProps["anchor"] | React.RefObject<Element | null>
}) {
  // UI SDK positions against an element or a rect, not a ref. A ref becomes a
  // virtual anchor that is read on every placement check.
  const resolvedAnchor = React.useMemo(() => {
    if (anchor && typeof anchor === "object" && "current" in anchor) {
      return {
        getBoundingClientRect: () =>
          anchor.current?.getBoundingClientRect() ?? new DOMRect(),
      }
    }
    return anchor
  }, [anchor])

  return (
    <ComboboxContentPart
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      anchor={resolvedAnchor}
      data-chips={!!anchor}
      // Combobox content keeps the browser's native popover border, padding
      // and background, so each is set explicitly here. `--available-height`
      // does not inherit, so it is copied to `--list-height` for the list.
      className={cn(
        "group/combobox-content max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) overflow-hidden rounded-lg border-0 bg-popover p-0 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none transition-[opacity,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] [--list-height:var(--available-height)] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-[chips=true]:min-w-(--anchor-width) *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

function ComboboxList({
  className,
  children,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxListPart>>) {
  return (
    <ComboboxListPart
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--list-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 empty:p-0",
        className
      )}
      {...props}
    >
      {children === undefined
        ? undefined
        : (state: ComboboxContentState) => (
            <ComboboxItemsContext.Provider value={state.items}>
              {typeof children === "function" ? children(state) : children}
            </ComboboxItemsContext.Provider>
          )}
    </ComboboxListPart>
  )
}

function ComboboxItem<T = string>({
  className,
  children,
  ...props
}: Omit<
  WithClassName<React.ComponentProps<typeof ComboboxItemPart<T>>>,
  "children"
> & {
  children?: React.ReactNode
}) {
  return (
    <ComboboxItemPart<T>
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxItemIndicatorPart className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <CheckIcon className="pointer-events-none" />
      </ComboboxItemIndicatorPart>
    </ComboboxItemPart>
  )
}

function ComboboxGroup({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxGroupPart>>) {
  return <ComboboxGroupPart className={cn(className)} {...props} />
}

/** A group's heading. Renders UI SDK's `ComboboxGroupLabel`. */
function ComboboxLabel({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxGroupLabelPart>>) {
  return (
    <ComboboxGroupLabelPart
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

/**
 * Renders one child per visible item of the combobox's `items`, as Base UI's
 * Collection did. UI SDK has no Collection part: this reads the filtered items
 * the surrounding `<ComboboxList>` exposes, looking inside data groups. Must
 * be rendered inside `<ComboboxList>`.
 */
function ComboboxCollection({
  children,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  children: (item: any, index: number) => React.ReactNode
}) {
  const items = React.useContext(ComboboxItemsContext)
  const flat: unknown[] = []
  for (const entry of items) {
    if (typeof entry === "object" && entry !== null && "type" in entry) {
      if (entry.type === "group") flat.push(...entry.items)
    } else {
      flat.push(entry)
    }
  }
  return <>{flat.map((item, index) => children(item, index))}</>
}

function ComboboxEmpty({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxEmptyPart>>) {
  // The part stays in the page as a live region and only fills while no
  // item matches, so its layout applies only when it has content.
  return (
    <ComboboxEmptyPart
      className={cn(
        "w-full justify-center text-center text-sm text-muted-foreground not-empty:flex not-empty:py-2",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxSeparatorPart>>) {
  return (
    <ComboboxSeparatorPart
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxChipsPart>>) {
  return (
    <ComboboxChipsPart
      className={cn(
        "flex min-h-8 flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent bg-clip-padding px-2.5 py-1 text-base transition-colors focus-within:border-ring md:text-sm focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1 dark:bg-input/30 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip<T = string>({
  className,
  children,
  showRemove = true,
  value,
  ...props
}: Omit<
  WithClassName<React.ComponentProps<typeof ComboboxChipPart<T>>>,
  "children" | "value"
> & {
  children?: React.ReactNode
  /**
   * The selected value this chip shows. Optional inside `<ComboboxValue>`'s
   * function child, which pairs each chip with its value by position; a plain
   * text child is the last fallback.
   */
  value?: T
  showRemove?: boolean
}) {
  const paired = React.useContext(ComboboxChipValueContext)
  const chipValue = (
    value !== undefined
      ? value
      : paired
        ? paired.value
        : typeof children === "string"
          ? children
          : undefined
  ) as T

  return (
    <ComboboxChipPart<T>
      value={chipValue}
      className={cn(
        "flex h-[calc(--spacing(5.25))] w-fit items-center justify-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxChipRemovePart
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ml-1 opacity-50 hover:opacity-100"
          aria-label="Remove"
        >
          <XIcon className="pointer-events-none" />
        </ComboboxChipRemovePart>
      )}
    </ComboboxChipPart>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof ComboboxInputPart>>) {
  return (
    <ComboboxInputPart
      className={cn("min-w-16 flex-1 outline-none", className)}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}
