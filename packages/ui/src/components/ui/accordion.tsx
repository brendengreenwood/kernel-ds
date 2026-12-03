import * as React from "react"
import {
  Accordion as AccordionRoot,
  AccordionHeader as AccordionHeaderPart,
  AccordionItem as AccordionItemPart,
  AccordionPanel as AccordionPanelPart,
  AccordionTrigger as AccordionTriggerPart,
} from "@ui-sdk/react/accordion"

import { cn } from "@/lib/utils"
import { ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icon"

// UI SDK parts own their `data-slot` (accordion, accordion-item,
// accordion-header, accordion-trigger, accordion-panel) and expose state as
// `data-open` / `data-closed` / `data-disabled`.

function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionRoot>) {
  return (
    <AccordionRoot
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionItemPart>) {
  return (
    <AccordionItemPart
      className={cn("not-last:border-b", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof AccordionTriggerPart>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <AccordionHeaderPart className="flex">
      <AccordionTriggerPart
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring data-disabled:pointer-events-none data-disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon data-slot="accordion-trigger-icon" className="pointer-events-none shrink-0 group-data-open/accordion-trigger:hidden" />
        <ChevronUpIcon data-slot="accordion-trigger-icon" className="pointer-events-none hidden shrink-0 group-data-open/accordion-trigger:inline" />
      </AccordionTriggerPart>
    </AccordionHeaderPart>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof AccordionPanelPart>,
  "children" | "className"
> & {
  children?: React.ReactNode
  /** Applied to the inner padding wrapper, as before. */
  className?: string
}) {
  return (
    <AccordionPanelPart
      // Height runs between 0 and the measured --accordion-panel-height.
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-[var(--duration-base)] ease-[var(--ease-out)] data-starting-style:h-0 data-ending-style:h-0"
      {...props}
    >
      <div
        className={cn(
          "pt-0 pb-2.5 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
          className
        )}
      >
        {children}
      </div>
    </AccordionPanelPart>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
