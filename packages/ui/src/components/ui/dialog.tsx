import * as React from "react"
import {
  Dialog as DialogRoot,
  DialogBackdrop as DialogBackdropPart,
  DialogClose as DialogClosePart,
  DialogContent as DialogContentPart,
  DialogDescription as DialogDescriptionPart,
  DialogTitle as DialogTitlePart,
  DialogTrigger as DialogTriggerPart,
  type DialogProps,
} from "@ui-sdk/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "@/components/ui/icon"

// UI SDK parts own their `data-slot` (dialog-trigger, dialog-backdrop,
// dialog-content, dialog-title, dialog-description, dialog-close) and render
// in the browser's top layer, so there is no Portal or Positioner part.

function Dialog(props: DialogProps) {
  return <DialogRoot {...props} />
}

function DialogTrigger(props: React.ComponentProps<typeof DialogTriggerPart>) {
  return <DialogTriggerPart {...props} />
}

/**
 * Kept for source compatibility: UI SDK popups render in the top layer, so a
 * portal has nothing to do. Renders its children in place.
 */
function DialogPortal({ children }: { children?: React.ReactNode }) {
  return <>{children}</>
}

function DialogClose(props: React.ComponentProps<typeof DialogClosePart>) {
  return <DialogClosePart {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogBackdropPart>) {
  return (
    <DialogBackdropPart
      className={cn(
        "fixed inset-0 bg-black/10 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out)] supports-backdrop-filter:backdrop-blur-xs data-starting-style:opacity-0 data-ending-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

const dialogWidths = {
  xs: "sm:max-w-xs",
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
} as const

const dialogHeights = {
  auto: "",
  tall: "h-[min(75dvh,40rem)]",
  full: "h-[calc(100dvh-2rem)] sm:h-[min(90dvh,52rem)]",
} as const

function DialogContent({
  className,
  children,
  showCloseButton = true,
  width = "sm",
  height = "auto",
  ...props
}: Omit<React.ComponentProps<typeof DialogContentPart>, "children"> & {
  children?: React.ReactNode
  showCloseButton?: boolean
  /** Width ladder: xs confirms · sm messages · md forms · lg review · xl flows */
  width?: keyof typeof dialogWidths
  /** auto sizes to content · tall/full fix the height — pair with <DialogBody> */
  height?: keyof typeof dialogHeights
}) {
  return (
    <>
      <DialogOverlay />
      <DialogContentPart
        data-height={height}
        className={cn(
          "fixed inset-0 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] flex-col gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none transition-[opacity,scale] duration-[var(--duration-fast)] ease-[var(--ease-out)] data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
          dialogWidths[width],
          dialogHeights[height],
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogClosePart
            render={
              <Button
                variant="ghost"
                className="absolute top-2 right-2"
                size="icon-sm"
              />
            }
          >
            <XIcon
            />
            <span className="sr-only">Close</span>
          </DialogClosePart>
        )}
      </DialogContentPart>
    </>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "-mx-4 -mt-4 flex shrink-0 flex-col gap-1 rounded-t-xl border-b bg-muted/50 px-4 py-3.5 pr-12",
        className
      )}
      {...props}
    />
  )
}

function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("min-h-0 flex-1 overflow-y-auto", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex shrink-0 flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogClosePart render={<Button variant="outline" />}>
          Close
        </DialogClosePart>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogTitlePart>) {
  return (
    <DialogTitlePart
      className={cn(
        "text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescriptionPart>) {
  return (
    <DialogDescriptionPart
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogBody,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
