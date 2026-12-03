import * as React from "react"
import { Input as InputPart } from "@ui-sdk/react/input"

import { cn } from "@/lib/utils"
import { BeamWrap, type BorderBeamProp } from "@/components/ui/border-beam"

// The UI SDK part owns `data-slot="input"` and wires itself to a Field.

function Input({
  className,
  type,
  borderBeam,
  value,
  defaultValue,
  ...props
}: React.ComponentProps<"input"> & { borderBeam?: BorderBeamProp }) {
  return (
    <BeamWrap beam={borderBeam} defaults={{ size: "line", className: "block w-full" }}>
      <InputPart
        type={type}
        // UI SDK text values are strings; native inputs also take numbers.
        value={value == null ? undefined : String(value)}
        defaultValue={defaultValue == null ? undefined : String(defaultValue)}
        className={cn(
          "h-(--control-h) w-full min-w-0 rounded-[var(--radius-control)] border border-input bg-transparent px-2.5 pt-[3px] pb-[5px] text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
          className
        )}
        {...props}
      />
    </BeamWrap>
  )
}

export { Input }
