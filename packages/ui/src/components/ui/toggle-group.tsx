"use client"

import * as React from "react"
import {
  Toggle as TogglePart,
  ToggleGroup as ToggleGroupPart,
} from "@ui-sdk/react/toggle"
import { type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { toggleVariants } from "@/components/ui/toggle"

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }
>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
})

// UI SDK parts own their `data-slot` (toggle-group, toggle) and the group's
// `data-orientation`.

function ToggleGroup<T extends string = string>({
  className,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ToggleGroupPart<T>>,
  "className" | "children"
> &
  VariantProps<typeof toggleVariants> & {
    className?: string
    children?: React.ReactNode
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }) {
  return (
    <ToggleGroupPart<T>
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      orientation={orientation}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-[var(--radius-control)] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        variant === "segmented" && "gap-0.5 rounded-[var(--radius-surface)] border bg-card p-[3px]",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, spacing, orientation }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPart>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: Omit<React.ComponentProps<typeof TogglePart>, "className"> & {
  className?: string
} & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)

  return (
    <TogglePart
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:first:rounded-l-[var(--radius-control)] group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:first:rounded-t-[var(--radius-control)] group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:last:rounded-r-[var(--radius-control)] group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:last:rounded-b-[var(--radius-control)] group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        className
      )}
      {...props}
    >
      {children}
    </TogglePart>
  )
}

export { ToggleGroup, ToggleGroupItem }
