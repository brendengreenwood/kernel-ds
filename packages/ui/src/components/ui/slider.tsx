import * as React from "react"
import {
  Slider as SliderPart,
  SliderControl as SliderControlPart,
  SliderIndicator as SliderIndicatorPart,
  SliderThumb as SliderThumbPart,
  SliderTrack as SliderTrackPart,
} from "@ui-sdk/react/slider"

import { cn } from "@/lib/utils"

type SliderPartProps = React.ComponentProps<typeof SliderPart>

// UI SDK parts own their `data-slot` (slider, slider-control, slider-track,
// slider-indicator, slider-thumb). Thumbs sit inside the track and are centred
// on their value, so the track is inset by half a thumb (1.5) and its rail and
// fill are drawn out to the edges with `before:` — the thumb never overhangs
// the slider's box.

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  onValueCommit,
  onValueCommitted,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: Omit<SliderPartProps, "className" | "children"> & {
  className?: string
  /** @deprecated Renamed by UI SDK: use `onValueCommit`. */
  onValueCommitted?: SliderPartProps["onValueCommit"]
}) {
  const current = value ?? defaultValue
  const thumbs = Array.isArray(current) ? current.length : 1

  return (
    <SliderPart
      className={cn(
        "data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full",
        className
      )}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      onValueCommit={onValueCommit ?? onValueCommitted}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      {...props}
    >
      <SliderControlPart className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=horizontal]:h-1 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-1 data-[orientation=vertical]:flex-col">
        <SliderTrackPart className="relative grow select-none before:absolute before:rounded-full before:bg-muted data-[orientation=horizontal]:mx-1.5 data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:before:-inset-x-1.5 data-[orientation=horizontal]:before:inset-y-0 data-[orientation=vertical]:my-1.5 data-[orientation=vertical]:w-1 data-[orientation=vertical]:before:inset-x-0 data-[orientation=vertical]:before:-inset-y-1.5">
          <SliderIndicatorPart className="bg-primary select-none before:absolute before:bg-primary data-[orientation=horizontal]:before:inset-y-0 data-[orientation=horizontal]:before:end-full data-[orientation=horizontal]:before:w-1.5 data-[orientation=horizontal]:before:rounded-s-full data-[orientation=vertical]:before:inset-x-0 data-[orientation=vertical]:before:top-full data-[orientation=vertical]:before:h-1.5 data-[orientation=vertical]:before:rounded-b-full" />
          {Array.from({ length: thumbs }, (_, index) => (
            <SliderThumbPart
              key={index}
              index={index}
              // The thumb's range input is what takes focus: a single thumb
              // takes the slider's own name.
              aria-label={thumbs === 1 ? ariaLabel : undefined}
              aria-labelledby={thumbs === 1 ? ariaLabelledBy : undefined}
              className="block size-3 shrink-0 rounded-full border border-ring bg-white ring-ring/50 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-3 has-[:focus-visible]:ring-3 has-[:focus-visible]:outline-hidden active:ring-3 data-dragging:ring-3 data-disabled:pointer-events-none"
            />
          ))}
        </SliderTrackPart>
      </SliderControlPart>
    </SliderPart>
  )
}

export { Slider }
