import * as React from "react"
import {
  Radio as RadioPart,
  RadioGroup as RadioGroupPart,
  RadioIndicator as RadioIndicatorPart,
} from "@ui-sdk/react/radio"

import { cn } from "@/lib/utils"

// UI SDK parts own their `data-slot` (radio-group, radio, radio-indicator).

function RadioGroup<T extends string = string>({
  className,
  ...props
}: Omit<React.ComponentProps<typeof RadioGroupPart<T>>, "className"> & {
  className?: string
}) {
  return (
    <RadioGroupPart<T>
      className={cn("grid w-full gap-2", className)}
      {...props}
    />
  )
}

function RadioGroupItem({
  className,
  ...props
}: Omit<React.ComponentProps<typeof RadioPart>, "className" | "children"> & {
  className?: string
}) {
  return (
    <RadioPart
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-input outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <RadioIndicatorPart className="flex size-4 items-center justify-center">
        <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground" />
      </RadioIndicatorPart>
    </RadioPart>
  )
}

export { RadioGroup, RadioGroupItem }
