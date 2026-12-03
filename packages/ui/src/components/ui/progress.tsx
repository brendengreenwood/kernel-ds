import * as React from "react"
import {
  Progress as ProgressPart,
  ProgressIndicator as ProgressIndicatorPart,
  ProgressLabel as ProgressLabelPart,
  ProgressTrack as ProgressTrackPart,
  ProgressValue as ProgressValuePart,
} from "@ui-sdk/react/progress"

import { cn } from "@/lib/utils"

// UI SDK parts own their `data-slot` (progress, progress-track,
// progress-indicator, progress-label, progress-value).

type WithClassName<Part extends React.ElementType> = Omit<
  React.ComponentProps<Part>,
  "className"
> & { className?: string }

function Progress({
  className,
  children,
  ...props
}: Omit<WithClassName<typeof ProgressPart>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <ProgressPart className={cn("flex flex-wrap gap-3", className)} {...props}>
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPart>
  )
}

function ProgressTrack({
  className,
  ...props
}: WithClassName<typeof ProgressTrackPart>) {
  return (
    <ProgressTrackPart
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted",
        className
      )}
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: WithClassName<typeof ProgressIndicatorPart>) {
  return (
    <ProgressIndicatorPart
      className={cn("h-full bg-primary transition-all", className)}
      {...props}
    />
  )
}

function ProgressLabel({
  className,
  ...props
}: WithClassName<typeof ProgressLabelPart>) {
  return (
    <ProgressLabelPart
      className={cn("text-sm font-medium", className)}
      {...props}
    />
  )
}

function ProgressValue({
  className,
  ...props
}: WithClassName<typeof ProgressValuePart>) {
  return (
    <ProgressValuePart
      className={cn(
        "ml-auto text-sm text-muted-foreground tabular-nums",
        className
      )}
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
