# 0099 — Accordion keeps arrow-key navigation

Status: accepted
Date: 2026-12-03
Amends: 0098 (the "accordion triggers do not move with arrow keys" delta no longer applies)

## Decision

`Accordion` in `@kernel/ui` moves focus between its triggers with the keyboard: Down and Up go to the next and previous enabled trigger and wrap, Home and End jump to the first and last. Enter, Space and Tab stay UI SDK's.

The handler lives in the Kernel wrapper (`moveAccordionFocus` in `accordion.tsx`), on the root's `onKeyDown`. A caller's `onKeyDown` runs first and can call `preventDefault()` to opt out. Disabled triggers are skipped. A nested accordion handles its own triggers.

## Why

UI SDK leaves focus where it is on arrow keys, which WAI-ARIA allows. The Base UI build moved it, and Kernel's users had that. The rewrite (0098) is meant to change the foundation, not the keyboard model.

## Also in this change

The Install page describes the real path: install `@kernel/ui`, import `@kernel/ui/styles.css`, import components and icons from the package. It no longer tells people to add components with the shadcn CLI, which yields Base UI or Radix versions without Kernel's variants, slots or behaviour.
