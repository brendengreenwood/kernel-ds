"use client"

import * as React from "react"
import {
  Command as CommandRoot,
  CommandEmpty as CommandEmptyPart,
  CommandGroup as CommandGroupPart,
  CommandGroupLabel as CommandGroupLabelPart,
  CommandInput as CommandInputPart,
  CommandItem as CommandItemPart,
  CommandList as CommandListPart,
  CommandSeparator as CommandSeparatorPart,
  CommandShortcut as CommandShortcutPart,
} from "@ui-sdk/react/command"

import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  InputGroup,
  InputGroupAddon,
} from "@/components/ui/input-group"
import { SearchIcon, CheckIcon } from "@/components/ui/icon"

// UI SDK parts own their `data-slot` (command, command-input, command-list,
// command-empty, command-group, command-group-label, command-item,
// command-shortcut, command-separator).

/** Kernel wrappers merge class names with `cn`, so they take a string only. */
type WithClassName<Props> = Omit<Props, "className"> & { className?: string }

function Command({
  className,
  shouldFilter,
  filter,
  ...props
}: WithClassName<React.ComponentProps<typeof CommandRoot>> & {
  /** @deprecated cmdk prop. Use `filter={false}` to keep every command. */
  shouldFilter?: boolean
}) {
  return (
    <CommandRoot
      filter={shouldFilter === false ? false : filter}
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-xl! bg-popover p-1 text-popover-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          "top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0",
          className
        )}
        width="lg"
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Command className="**:data-[slot=command-input-wrapper]:p-2 **:data-[slot=command-input-wrapper]:pb-0">
          {children as React.ReactNode}
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof CommandInputPart>>) {
  return (
    <div data-slot="command-input-wrapper" className="p-1 pb-0">
      <InputGroup className="h-(--control-h-sm)! rounded-lg! border-input/30 bg-input/30 shadow-none! *:data-[slot=input-group-addon]:pl-2!">
        <CommandInputPart
          className={cn(
            "w-full text-base outline-hidden disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-4 shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function CommandList({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof CommandListPart>>) {
  return (
    <CommandListPart
      className={cn(
        "no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof CommandEmptyPart>>) {
  // The part stays in the page as a live region and only fills while no
  // command matches, so its padding applies only when it has content.
  return (
    <CommandEmptyPart
      className={cn("text-center text-sm not-empty:py-6", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  heading,
  children,
  ...props
}: Omit<
  WithClassName<React.ComponentProps<typeof CommandGroupPart>>,
  "children"
> & {
  children?: React.ReactNode
  /** The group's heading. Renders UI SDK's `CommandGroupLabel`. */
  heading?: React.ReactNode
}) {
  return (
    <CommandGroupPart
      className={cn("overflow-hidden p-1 text-foreground", className)}
      {...props}
    >
      {heading != null && heading !== false && (
        <CommandGroupLabelPart className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
          {heading}
        </CommandGroupLabelPart>
      )}
      {children}
    </CommandGroupPart>
  )
}

function CommandSeparator({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof CommandSeparatorPart>>) {
  return (
    <CommandSeparatorPart
      className={cn("-mx-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  children,
  value,
  keywords,
  onSelect,
  ref,
  ...props
}: Omit<
  WithClassName<React.ComponentProps<typeof CommandItemPart>>,
  "children" | "onSelect"
> & {
  children?: React.ReactNode
  /**
   * Runs when the command runs, with its `value` (as cmdk did), or its text
   * when it has no `value`. Return a Promise to mark the command pending.
   */
  onSelect?: (value: string) => unknown
}) {
  const element = React.useRef<HTMLDivElement | null>(null)
  const setElement = React.useCallback(
    (node: HTMLDivElement | null) => {
      element.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )

  return (
    <CommandItemPart
      ref={setElement}
      value={value}
      // cmdk searched a command's `value` as well as its text, and Kernel
      // consumers put extra search words there, so it stays searchable.
      keywords={value ? [value, ...(keywords ?? [])] : keywords}
      onSelect={
        onSelect &&
        (() =>
          onSelect(
            value ?? props.label ?? element.current?.textContent?.trim() ?? ""
          ))
      }
      className={cn(
        "group/command-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted data-highlighted:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-highlighted:*:[svg]:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </CommandItemPart>
  )
}

function CommandShortcut({
  className,
  ...props
}: WithClassName<React.ComponentProps<typeof CommandShortcutPart>>) {
  return (
    <CommandShortcutPart
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-data-highlighted/command-item:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
