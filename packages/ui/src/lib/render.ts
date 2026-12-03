import type * as React from "react"
import {
  mergeProps as mergePropsBase,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"

/**
 * `render`-prop plumbing for plain (non-primitive) Kernel elements, built on
 * UI SDK's `renderElement` / `mergeProps`. UI SDK has no hook-shaped helper
 * and does not turn a state object into `data-*` attributes, so this keeps the
 * `useRender({ defaultTagName, props, render, state })` call shape the Kernel
 * wrappers were written against.
 */

type Tag = keyof React.JSX.IntrinsicElements

/**
 * Merges prop objects left to right. Later props win, except where they
 * combine: class names join, styles merge, refs compose, and event handlers
 * chain — the later (caller's) handler runs first and can call
 * `event.preventDefault()` to skip the earlier one. `undefined` never
 * replaces a value.
 */
function mergeProps<T extends Tag>(
  ...sources: (React.ComponentProps<T> | Record<string, unknown> | undefined)[]
): React.ComponentProps<T> {
  return mergePropsBase(
    ...sources.filter((source) => source !== undefined)
  ) as React.ComponentProps<T>
}

/** `{ slot: "badge", active: true, size: "sm" }` → `data-slot="badge" data-active="" data-size="sm"`; falsy values are omitted. */
function stateAttributes(state: Record<string, unknown>) {
  const attributes: Record<string, string> = {}
  for (const key in state) {
    const value = state[key]
    if (value === true) {
      attributes[`data-${key.toLowerCase()}`] = ""
    } else if (value) {
      attributes[`data-${key.toLowerCase()}`] = String(value)
    }
  }
  return attributes
}

/**
 * Renders `defaultTagName`, or the element / function passed as `render`,
 * with `props` (and `ref`) forwarded to it. Each `state` entry is also emitted
 * as a `data-*` attribute, which explicit props can override. Uses no hooks —
 * the name is kept for call-site compatibility — so it is safe to call
 * conditionally and in Server Components.
 */
function useRender<
  State extends Record<string, unknown> = Record<string, unknown>,
>({
  defaultTagName = "div",
  render,
  props = {},
  state,
  ref,
}: {
  defaultTagName?: Tag
  render?: RenderProp<State>
  props?: Record<string, any>
  state?: State
  ref?: React.Ref<any>
}): React.ReactElement {
  const merged = mergePropsBase(
    state ? stateAttributes(state) : {},
    props,
    ref ? { ref } : {}
  )
  return renderElement(defaultTagName, merged, render, state ?? ({} as State))
}

// eslint-disable-next-line @typescript-eslint/no-namespace
namespace useRender {
  /** An element's props plus `render`: an element that receives them, or a function of the props and state. */
  export type ComponentProps<
    T extends Tag,
    State = Record<string, unknown>,
  > = React.ComponentProps<T> & { render?: RenderProp<State> }
  export type RenderProp<State = Record<string, unknown>> =
    import("@ui-sdk/react/primitive").RenderProp<State>
}

export { mergeProps, useRender }
