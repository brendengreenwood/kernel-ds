import * as React from "react"
import {
  Checkbox as CheckboxPart,
  CheckboxIndicator as CheckboxIndicatorPart,
} from "@ui-sdk/react/checkbox"

import { cn } from "@/lib/utils"
import { CheckIcon } from "@/components/ui/icon"

type CheckboxPartProps = React.ComponentProps<typeof CheckboxPart>
type CheckboxChangeDetails = Parameters<
  NonNullable<CheckboxPartProps["onCheckedChange"]>
>[1]

// UI SDK parts own their `data-slot` (checkbox, checkbox-indicator).

function Checkbox({
  className,
  checked,
  indeterminate,
  onCheckedChange,
  ...props
}: Omit<
  CheckboxPartProps,
  "className" | "children" | "checked" | "defaultChecked" | "onCheckedChange"
> & {
  className?: string
  checked?: boolean
  defaultChecked?: boolean
  /** Shows the mixed state (`aria-checked="mixed"`) for as long as it is set. */
  indeterminate?: boolean
  onCheckedChange?: (checked: boolean, details: CheckboxChangeDetails) => void
}) {
  return (
    <CheckboxPart
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none group-has-disabled/field:opacity-50 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary",
        className
      )}
      checked={indeterminate ? "indeterminate" : checked}
      onCheckedChange={
        onCheckedChange &&
        ((next, details) => onCheckedChange(next === true, details))
      }
      {...props}
    >
      <CheckboxIndicatorPart className="grid place-content-center text-current transition-none [&>svg]:size-3.5">
        <CheckIcon
        />
      </CheckboxIndicatorPart>
    </CheckboxPart>
  )
}

export { Checkbox }
