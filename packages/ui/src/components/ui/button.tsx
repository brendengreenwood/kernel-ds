import * as React from "react"
import {
  Button as ButtonPrimitive,
  type ButtonActionDetails,
} from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { BeamWrap, type BorderBeamProp } from "@/components/ui/border-beam"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        // An icon carries less visual weight than a text edge, so the side it
        // sits on gets tighter padding to look optically even. `data-lead-icon`
        // / `data-trail-icon` are set by the component (CSS can't tell a
        // leading icon from a trailing one — `:first-child`/`:last-child`
        // ignore text nodes, so an icon+label button matches both).
        // `data-icon` on the glyph stays as a manual escape hatch.
        default:
          "h-(--control-h) gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 data-lead-icon:pl-2.5 data-trail-icon:pr-2.5",
        xs: "h-6 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 data-lead-icon:pl-1.5 data-trail-icon:pr-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-(--control-h-sm) gap-1 px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 data-lead-icon:pl-1.5 data-trail-icon:pr-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-(--control-h-lg) gap-1.5 px-3.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 data-lead-icon:pl-2 data-trail-icon:pr-2",
        icon: "size-(--control-h)",
        "icon-xs":
          "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-(--control-h-sm)",
        "icon-lg": "size-(--control-h-lg)",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = Omit<
  React.ComponentProps<typeof ButtonPrimitive>,
  "onClick" | "children"
> &
  VariantProps<typeof buttonVariants> & {
    children?: React.ReactNode
    /**
     * Names the element for styling hooks. A part that renders through this
     * Button (`render={<Button />}`) passes its own slot here, and a caller
     * can name a specialised button (`pane-pill`). Defaults to `button`.
     */
    "data-slot"?: string
    /**
     * Runs when the button is pressed. Return a Promise to keep the button
     * pending (`data-pending`, `aria-busy`) until it settles.
     */
    onClick?: (
      event: React.MouseEvent<HTMLButtonElement>,
      details: ButtonActionDetails
    ) => unknown
    /**
     * @deprecated No-op: UI SDK's Button reads the element passed to `render`
     * itself, so there is nothing to declare.
     */
    nativeButton?: boolean
    borderBeam?: BorderBeamProp
  }

// UI SDK's Button owns `data-slot="button"`, `type`, `disabled` /
// `aria-disabled` and `data-disabled` / `data-pending`. Every other prop and
// the ref reach the DOM element, so `render={<Button … />}` works on any part.
function Button({
  className,
  variant = "default",
  size = "default",
  borderBeam,
  nativeButton: _nativeButton,
  onClick,
  render,
  "data-slot": slot,
  ...props
}: ButtonProps) {
  // Flag a leading/trailing glyph so the size variants can even out its
  // optical padding. Only meaningful alongside a label — an icon-only button
  // is square and has no horizontal padding to correct.
  const kids = React.Children.toArray(props.children)

  // UI SDK's Button writes `data-slot="button"` over any prop, but props on
  // the element handed to `render` win. Route a caller's slot through there
  // so Kernel slot names (dialog-trigger, pane-pill, …) survive composition.
  const rendered =
    slot === undefined || typeof render === "function"
      ? render
      : React.cloneElement(
          (render ?? <button />) as React.ReactElement<Record<string, unknown>>,
          { "data-slot": slot }
        )
  const hasLabel = kids.some((k) => typeof k === "string" || typeof k === "number")
  const leadIcon = hasLabel && React.isValidElement(kids[0])
  const trailIcon = hasLabel && React.isValidElement(kids[kids.length - 1])

  return (
    <BeamWrap
      beam={borderBeam}
      defaults={{ size: "sm", className: "inline-flex align-middle" }}
    >
      <ButtonPrimitive
        data-lead-icon={leadIcon ? "" : undefined}
        data-trail-icon={trailIcon ? "" : undefined}
        className={
          typeof className === "function"
            ? (state) => cn(buttonVariants({ variant, size }), className(state))
            : cn(buttonVariants({ variant, size, className }))
        }
        onClick={
          onClick as React.ComponentProps<typeof ButtonPrimitive>["onClick"]
        }
        render={rendered}
        {...props}
      />
    </BeamWrap>
  )
}

export { Button, buttonVariants }
