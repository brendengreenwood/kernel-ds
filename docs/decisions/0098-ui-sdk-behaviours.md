# 0098 — `@kernel/ui` runs on UI SDK behaviours

Status: accepted
Date: 2026-12-03
Supersedes: 0005 (Base UI as the primitive layer)

## Decision

Every interactive wrapper in `packages/ui` is built on Vercel's UI SDK (`@ui-sdk/react` + `@ui-sdk/core`, 0.1.0-beta.23). `@base-ui/react`, `cmdk` and `vaul` are removed from `@kernel/ui` and from the portal.

The rewrite keeps the Kernel surface: every exported name, the public props consumers use, the class strings and the tokens. The portal, `kernel-app` and both prototypes compile against it without edits beyond one dialog prop.

## What changes for people writing components

- **Docs ship in the package.** `node_modules/@ui-sdk/react/docs/llms.txt` is the entry; read the component page before changing a wrapper. The API postdates most model training data, so do not write it from memory.
- **Parts own `data-slot`, roles, ids and ARIA.** A wrapper no longer writes the slot literal. `Button` is the one exception: it routes a caller's `data-slot` through the rendered element, so a part composed as `render={<Button />}` keeps its own slot and a specialised button (`pane-pill`, `sidebar-trigger`) keeps its name.
- **Popups render in the top layer.** No Portal, Positioner or z-index. The `*Portal` exports stay as pass-throughs for source compatibility.
- **Motion is transitions, not keyframes.** Open and close animate from `data-starting-style` / `data-ending-style` on the motion tokens (decision 0018). The tw-animate classes are gone from these components.
- **`@/lib/render`** replaces Base UI's `useRender` / `mergeProps`: a thin adapter over `renderElement` and `mergeProps` from `@ui-sdk/react/primitive` that also maps `state` to `data-*` attributes.
- **The `ui-sdk` cascade layer** is declared first in `00-prelude.css`, so every Kernel style wins over the CSS UI SDK injects.

## Slot renames

| Was | Is |
|---|---|
| `tabs-trigger`, `tabs-content` | `tabs-tab`, `tabs-panel` |
| `accordion-content`, `collapsible-content` | `accordion-panel`, `collapsible-panel` |
| `toggle-group-item` | `toggle` |
| `radio-group-item`, `radio-group-indicator` | `radio`, `radio-indicator` |
| `slider-range` | `slider-indicator` |
| `*-overlay` | `*-backdrop` |
| `alert-dialog-cancel` | `alert-dialog-close` |
| `dropdown-menu-*`, `context-menu-*`, `menubar-*` menu parts | `menu-*` (shared) |
| `sheet-trigger/close/overlay/content/title/description` | `dialog-*` (Sheet is a Dialog) |
| `select-label`, `combobox-label` | `select-group-label`, `combobox-group-label` |

Selected tabs carry `data-selected` (was `data-active`); menu, select and command items highlight with `data-highlighted`. The touch stylesheet, `kernel-app/src/v2-layer.css` and the doc-entity anatomy lists follow these names. `check-component-docs.mjs` now derives slots from UI SDK part imports as well as literals.

## Behaviour that differs from the Base UI build

- Accordion triggers do not move with arrow keys, Home or End; Tab does.
- Context menus open at the pointer; Shift+F10 needs `tabIndex={0}` on the trigger.
- Submenus use UI SDK's default placement, not the forced right-side offset.
- `DirectionProvider` / `useDirection` are a local context only. UI SDK reads `dir` from the DOM.
- A `Button` `onClick` that returns a Promise holds the button pending (`data-pending`, `aria-busy`).
- Command search uses UI SDK's filter, not cmdk's scoring.
- Drawer drag uses UI SDK's physics; vaul-only props (`shouldScaleBackground`, snap-point setters) are no-ops or gone.
- Popover, hover card, tooltip, select and combobox popups scale in from their origin; the per-side slide is gone.
- A dialog that focuses a filled text field selects its text.

## Why

UI SDK ships behaviours as one framework-neutral core with an agent bridge (`createAgent`: snapshot, act, query on component state), which is the direction Kernel Studio's design agent needs. Running one behaviour library instead of three also removes the cmdk and vaul special cases.

## Risk accepted

UI SDK is a public beta. Its README says APIs and behaviour may change before general availability. The version is pinned by the lockfile; upgrades go through the visual comparison used for this rewrite (baseline worktree against the branch, every portal page, resting and open states).

## Not done

- The Figma component evidence (`docs/figma/component-evidence.json`) was recorded against the Base UI contracts. `component-contracts.json` is regenerated, so `ds:check` reports the evidence as stale until the components are re-verified in Figma.
- The agent bridge is not wired into Kernel Studio.
- The Install page still describes the shadcn CLI path, which yields Base UI components.
