# Kernel — shadcn/ui design system

A production-ready design-system portal for the **Kernel** theme, built on
[shadcn/ui](https://ui.shadcn.com) + Tailwind CSS v4 + Vite + React Router.

This is a **runnable app** — `npm install && npm run dev` renders the full
system at `/`: a two-layer color token set, a 12-step type scale, every
component in the registry, the form-element toolkit (states / sizes / affixes),
and the CRUD patterns — all themed with Kernel tokens in light + dark.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build to dist/
```

Two repeatable audits live in `scripts/` (see `docs/a11y/` and decision 0007):

```bash
node scripts/contrast-audit.mjs                 # WCAG ratios for every rendered token pair
node scripts/mobile-audit.mjs <url> [url...]    # 390px scan: overflow, clipped content,
                                                # sub-16px inputs, <44px effective hit areas
                                                # (needs playwright; PW_EXECUTABLE to point
                                                # at an existing chromium)
```

## Stack

- **Vite 8** + React 19 + TypeScript, `@/*` aliased to `src/*`
- **React Router** — one route per side-rail item (decision 0011):
  `src/main.tsx` mounts a `PortalLayout` (shared sidebar + header) with a
  child route per section (`/colors`, `/forms`, …), a `/components` index,
  and `/components/:slug` component pages. Old `#anchor` bookmarks redirect
  to their route on load
- **Tailwind CSS v4** via `@tailwindcss/vite`; all tokens live in `src/index.css`
- **shadcn-style** components from `@kernel/ui` (**UI SDK** behaviours,
  `@ui-sdk/react` — rewritten from Base UI 2026-12-03 per decision 0098;
  the earlier Radix → Base UI reports are in `.migration/`)
- `next-themes` drives light/dark via the `class` attribute (works outside Next)

## File map

```
index.html                     ← title + font-sans/antialiased on body
src/
  index.css                    ← Kernel theme tokens (scales, roles, statuses)
  main.tsx                     ← ThemeProvider + Router; one route per rail item (0011)
  pages/
    portal-layout.tsx          ← sidebar + header + <Outlet/> (shared chrome)
    components-index.tsx       ← /components — grouped index of component pages
    component-page.tsx         ← /components/:slug — one cluster + member pills + prev/next
    workspace.tsx              ← /workspace — four-zone shell experiment
  lib/utils.ts                 ← cn() helper
  lib/gallery-types.ts         ← GalleryCluster type
  lib/gallery-registry.ts      ← galleryClusters + slug/anchor maps (rail + pages read this)
  lib/routes.ts                ← sectionRoutes + routeForAnchor() (legacy #hash → route)
  lib/page-order.ts            ← linear reading order for the DocPager
  lib/type-styles.ts           ← named type roles (single source; decision 0014)
  lib/motion.ts                ← autoAnimateConfig (motion tokens; decision 0018)
  components/ui/icon.tsx        ← MDI icon shim: lucide-named glyphs on @mdi/js (decision 0019)
  components/
    theme-provider.tsx
    mode-toggle.tsx
    ui/
      alert.tsx                ← + success / warning / info variants (replaces stock)
      badge.tsx                ← + success / warning / info variants (replaces stock)
      status-badge.tsx         ← Kernel-only <StatusBadge> (lifecycle states)
      border-beam.tsx          ← BeamWrap: opt-in borderBeam prop (button/input/card)
      …                        ← the rest from `npx shadcn add` (button, input, …)
    portal/
      app-sidebar.tsx          ← rail: router links per section + per-component page list
      foundations.tsx          ← Colors · Typography · Spacing · Elevation
      layout-foundation.tsx    ← Layout: breakpoints · grid rules · measure (0033)
      motion-foundation.tsx    ← Motion: duration/easing tokens + polish primitives (0018)
      icons-foundation.tsx     ← Icons: searchable MDI-shim glyph grid (0019)
      a11y-foundation.tsx      ← Accessibility: touch · focus · contrast · zoom · motion contract
      gallery-forms.tsx        ← per-cluster demos + formsClusters (Button · Toggle · Inputs …)
      gallery-data.tsx         ← per-cluster demos + dataClusters (Card · Table · Progress …)
      gallery-overlays.tsx     ← per-cluster demos + overlaysClusters (Alert · Dialog · Sheet …)
      gallery-nav.tsx          ← per-cluster demos + navClusters (Tabs · Breadcrumb · Command …)
      gallery-misc.tsx         ← per-cluster demos + miscClusters (Accordion · Calendar · Carousel …)
      form-elements.tsx        ← Input states · sizes · affixes · file upload …
      tables.tsx               ← Table system: density · variants · sort · sticky · states
      charts.tsx               ← shadcn <ChartContainer> (recharts)
      app-shell.tsx            ← App shell + page-header pattern
      nav-patterns.tsx         ← Navigation: module switcher · grouped rail · record tabs
      dashboard.tsx            ← KPI cards · sparklines · activity feed
      filters.tsx              ← Filter bar · chips · popover · saved views
      filtering-advanced.tsx   ← Filter builder · column controls · date presets
      patterns.tsx             ← CRUD recipes: list view · form · detail · empty
      flows.tsx                ← Multi-step wizard · settings page
      origination.tsx          ← Origination: offer queue · counter composer · thread
      pricing.tsx              ← Pricing worksheet: bid worksheet · margin ladder · bid board
      modal-patterns.tsx       ← Modals: size ladder · footers · scrolling · dismissal
      contract-detail.tsx      ← Domain: contract header · terms · fills · activity
      settlement.tsx           ← Domain: settlement statement — loads · deductions · net payable
      section.tsx              ← shared <Section> / <Demo> layout helpers
```

> **Customized components:** `ui/alert.tsx` and `ui/badge.tsx` replace the
> stock shadcn versions — they add first-class `success` / `warning` / `info`
> variants wired to the notification scales (light + dark).
> `ui/status-badge.tsx` is Kernel-only — `<StatusBadge status="…" />` for the
> scenario (draft, published, archived), producer-bid (pending, accepted,
> rejected) and contract (booked, in_transit, delivered, settled, cancelled)
> lifecycles plus the shared expired, each on a distinct
> `--status-*` hue. Use it for *persistent state*; use `Badge`/`Alert`
> variants for *event outcomes*.
> `ui/tabs.tsx` extends the stock component (decision 0021): `TabsList` takes
> `variant` (**pill** — primary active, default · **underline** · **folder**)
> and `size` (**compact/default/comfortable**, on the control-height tokens),
> plus `<TabCount>` (trailing count badge) and `<TabDot>` (notification dot);
> tabs also take a leading MDI icon. Strips scroll in place on mobile.
> Arrow keys activate tabs automatically — UI SDK's default,
> matching shadcn/Radix (set `activation="manual"` on `Tabs` to opt out;
> decision 0023).
> `ui/command.tsx` diverges from stock in one class: the palette input is
> `text-base md:text-sm` so iOS Safari doesn't zoom on focus (decision 0007).
> `ui/dialog.tsx` diverges from stock: the header is its own bar (full-bleed,
> `border-b bg-muted/50`, the ✕ lives in it) mirroring the footer bar; the
> content takes `width` (`xs`–`xl`) and `height` (`auto` · `tall` ≈75dvh ·
> `full` ≈90dvh) props; and a `<DialogBody>` slot flexes + scrolls inside
> fixed-height modals — full-height flows run entirely in the modal.
> `ui/border-beam.tsx` is Kernel-only: `BeamWrap` powers an opt-in
> `borderBeam` prop on `Button` / `Input` / `Card` (`borderBeam` for the
> default beam, or `borderBeam={{ size, colorVariant, active, … }}`),
> wrapping the third-party [`border-beam`](https://github.com/Jakubantalik/border-beam)
> (MIT) only when set. Beam `theme` follows the app's light/dark.
> **Portal-only** (decision 0012) — no static-preview mirror, since the
> preview is zero-build and can't import a React package.
> `ui/select.tsx` diverges from stock in form ergonomics: the trigger is
> `w-full` (selects fill their form column like `Input`; size compact ones
> at the call site), the popup is `min-w-[max(var(--anchor-width),9rem)]`
> — never narrower than the trigger or its own content — the list carries
> `p-1` with roomier items (`py-1.5 pl-2`), and the menu drops *below* the
> field, left-aligned (`align` defaults `start`) rather than overlaying the trigger.

> **Control density (decision 0010):** interactive controls take their
> height from three tokens — `--control-h-sm` 32px · `--control-h` 38px ·
> `--control-h-lg` 44px — referenced as `h-(--control-h)` in button/input/
> select. One knob for the whole system's chunkiness; on coarse pointers
> the tokens grow to 40/44/48, which is how touch sizing now works.

> **Touch ergonomics (decisions 0007 + 0009):** `src/index.css` ends with
> a `@media (pointer: coarse)` block. Primary controls (button, input,
> input-group, select-trigger slots) visibly grow to 44px min-height
> (compact sizes 40px); compact controls that stay small (toggles,
> pagination, menubar triggers) get a ≥44px effective hit area via an
> invisible `::after`. Checkbox/radio/switch already ship base-nova's
> `after:-inset-*` extensions; `tabs-trigger` is excluded because its
> `::after` draws the active-line indicator.

## Fonts

No web fonts. `--font-sans` and `--font-mono` are native system stacks
(San Francisco / Segoe UI / Roboto for UI; the platform monospace for code),
defined in `src/index.css`. Zero network requests and instant first paint.

---

## Color system

The palette has two layers, both in `src/index.css`:

- **Scales** — absolute, mode-independent ink. `--brand-*` (green),
  `--lime-*` (the accent green) and
  `--neutral-*` ship full 50→950 ramps — `--lime-*` also carries the
  `-light`/base/`-dark` aliases at 200/500/700. Lime is the hue the role layer
  reaches for as `--accent`/`--primary`/`--ring`/`--chart-*`; it was a bare
  literal repeated across those roles until it was given a family, and steps
  300 and 500 are pinned to the two values already in use so the roles resolve
  unchanged. The four notification scales
  `--success-*` (emerald), `--warning-*` (wheat), `--error-*` (red),
  `--info-*` (blue) run 50→900. A separate categorical **data-viz** palette — eight hues
  (`--viz-crop`, `--viz-wheat`, `--viz-clay`, `--viz-sky`, `--viz-plum`,
  `--viz-teal`, `--viz-rust`, `--viz-slate`), **each a full 50→950 scale**, with
  `-light` / `-dark` aliases at steps 200 / 700 — keeps chart series from
  reading as a status. A parallel **commodity** family (decision 0013) —
  `--commodity-corn` (gold), `--commodity-canola` (yellow),
  `--commodity-soy` (green), `--commodity-wheat` (tan), **each a full
  50→950 scale** with the same `-light`/`-dark` aliases — colour-codes
  grain commodities so tags and chart series read at a glance. Unlike viz,
  it's *semantic*: the hue means the commodity.
- **Role tokens** — the full shadcn semantic layer, each remapping between
  light and dark (e.g. `--primary` = `brand-600` in light, `brand-300` in
  dark): the four interactive pairs (`--primary`, `--secondary`, `--accent`,
  `--destructive` + `-foreground`), the surface pairs (`--background`,
  `--card`, `--popover`, `--muted` + `-foreground`), the border/focus trio
  (`--border`, `--input`, `--ring`), the sidebar family (`--sidebar-*`, so the
  rail can diverge from the page surface), and the five `--chart-*` slots
  (a single-hue brand ramp backing shadcn chart defaults — multi-series
  charts use `--viz-*` instead). All of them are documented as live swatch
  cards in the Color foundation section.
- **Status tokens** — `--status-*` for the load/contract lifecycle (`draft`,
  `pending`, `booked`, `intransit`, `delivered`, `settled`, `onhold`,
  `rejected`, `cancelled`, `expired`). Each aliases a distinct hue's 500 step so
  a column of statuses stays scannable; the `<StatusBadge>` derives its soft
  fill from the same hue. Use these for *persistent state*, the notification
  scales for *event outcomes*, and the commodity scales for *which crop* —
  three distinct axes, never crossed. `<CommodityBadge commodity="corn" />`
  renders a commodity tag.

All scales are mapped through `@theme inline`, so Tailwind utilities work
directly: `bg-brand-500`, `text-success-700`, `border-warning-300`,
`fill-viz-sky`, `bg-status-settled`, `bg-commodity-corn-500`, …

---

## Type scale

Native system stacks — `--font-sans` for the interface, `--font-mono` for code
and tabular data. The size ramp is Tailwind's `text-xs`→`text-7xl` plus one
custom step, `text-2xs` (11px / 16px), defined in `src/index.css`.
`foundations.tsx` documents the full ramp, the named semantic styles (Display,
Page title, Card title, Body, Label, Caption, Overline, Numeric, Code), the
four weights, and tabular numerals.

---

## Layout

Fluid by doctrine (decision 0033) — **no fixed column grid**. Breakpoints are
Tailwind's defaults (sm 640 / md 768 / lg 1024 / xl 1280 / 2xl 1536; no
custom breakpoints). Grids that can sit beside the sidebar derive their
column count from available space via `repeat(auto-fit, minmax(Npx, 1fr))`;
responsive grids declare their mobile column explicitly; raw `1fr` in
arbitrary tracks is `minmax(0,1fr)`; atomic-width rows (tab strips, data
tables) scroll in place. Prose caps at `max-w-2xl` (~65–75ch) while data
surfaces take the full width. The `/layout` foundation page documents all of
it, with a live breakpoint indicator; `scripts/mobile-audit.mjs` enforces the
grid rules at 390px.

---

## Icons

Material Design Icons (decision 0019) behind a lucide-compatible shim —
`src/components/ui/icon.tsx` exports lucide-named components backed by
`@mdi/js` paths (filled, 24×24, `currentColor`; prefer `*Outline` variants).
Never import from `lucide-react`. Adding a glyph is one
`lucide name → mdi*` line in the shim. The `/icons` foundation page renders a
searchable click-to-copy grid enumerated from the shim's runtime exports, so
it can't drift.

## Accessibility

A stated, audited contract, documented on the `/accessibility` foundation
page: ≥44px effective touch targets on coarse pointers (visible growth via
`--control-h-*` or invisible hit extensions — decisions 0007/0009), a global
focus ring (`outline-ring/50` + 3px control ring), WCAG AA 4.5:1 on every
rendered pair (`scripts/contrast-audit.mjs`), the 16px phone input floor, and
a global `prefers-reduced-motion` guard. Per-component reviews: 68/68, in
`docs/a11y/`; `scripts/mobile-audit.mjs` enforces the ergonomic rules at
390px.

---

## Component coverage (50 / 50)

Accordion · Alert · Alert Dialog · Aspect Ratio · Avatar · Badge · Breadcrumb ·
Button · Calendar · Card · Carousel · Chart · Checkbox · Collapsible · Combobox ·
Command · Context Menu · Data Table · Date Picker · Dialog · Drawer ·
Dropdown Menu · Form · Hover Card · Input · Input OTP · Label · Menubar ·
Navigation Menu · Pagination · Popover · Progress · Radio Group · Resizable ·
Scroll Area · Select · Separator · Sheet · Sidebar · Skeleton · Slider · Sonner ·
Status Badge · Switch · Table · Tabs · Textarea · Toggle · Toggle Group · Tooltip

`combobox`, `data-table`, and `date-picker` are **compositions** (not single
registry items) — the portal builds them from `popover` + `command`,
`table` + `@tanstack/react-table`, and `popover` + `calendar` respectively.

## Porting notes (Next.js → Vite)

The original portal source targeted Next.js App Router. Changes made:

- `app/layout.tsx` → `index.html` + `src/main.tsx` (ThemeProvider, Toaster, router)
- `app/page.tsx` → `src/pages/portal.tsx`
- `app/globals.css` → `src/index.css` (plus `@import "shadcn/tailwind.css"` for
  the current-CLI component variants/utilities)
- Dropped an unused `next/image` import; no other Next APIs were in use
- Newer library APIs: Calendar `initialFocus` → `autoFocus` (react-day-picker v10),
  `ResizablePanelGroup direction` → `orientation` (react-resizable-panels v4),
  MDI has no `Kernel` icon → brand mark uses `Sprout` (`mdiSproutOutline`)
- `<StatusBadge>`'s `Status` type now derives from its cva variants so
  `status` props are checked against the real lifecycle union
- A standalone disabled `RadioGroupItem` demo now sits in its own `RadioGroup`
  (radio items throw when rendered outside a group)

## Component status (decision 0006)

Every component/element/pattern carries a lifecycle status —
`experimental` / `ready` / `deprecated` — owned by the canonical
`@kernel/catalog` package and projected into the portal through
`src/lib/component-meta.generated.ts`. The generated adapter renders
Primer-style side-rail entries (maturity pills on non-ready items) plus the
**Component status** section (`#status`). Add or update the catalog entity,
then run `npm run catalog:generate` from the repository root; never hand-edit
the generated adapter. Signing off an experimental delta means flipping its
catalog maturity to `ready` and rewriting the note to remove stale blocker
language. A11y review is a separate column;
the 2026-07 component-completeness pass closed the two remaining pending rows
(Drawer and Form elements) and resolved the experimental sweep: eight rows were
promoted to ready, while Contract detail and Settlement statement remain
experimental with a concrete four-page domain-lineup blocker.

## UI SDK notes (decision 0098)

- Every interactive wrapper in `@kernel/ui` runs on `@ui-sdk/react`; Base UI,
  `cmdk` and `vaul` are gone. Read `node_modules/@ui-sdk/react/docs/llms.txt`
  before changing one.
- Triggers compose via `render={<Button/>}`. `DrawerTrigger`/`DrawerClose`
  still accept `asChild` for source compatibility.
- UI SDK parts own `data-slot`. Renamed slots: `tabs-trigger` → `tabs-tab`,
  `tabs-content` → `tabs-panel`, `accordion-content` → `accordion-panel`,
  `collapsible-content` → `collapsible-panel`, `toggle-group-item` → `toggle`,
  `radio-group-item` → `radio`, `slider-range` → `slider-indicator`,
  `*-overlay` → `*-backdrop`; dropdown, context and menubar parts share
  `menu-*`; Sheet parts report `dialog-*`. `Button` keeps a caller's
  `data-slot`, so `render={<Button/>}` triggers keep their part's slot.
- Popups render in the browser top layer: no Portal, Positioner or z-index.
  The `*Portal` exports remain as pass-throughs.
- Open/close motion is `data-starting-style` / `data-ending-style`
  transitions on the motion tokens (tw-animate classes removed from these
  components).
- Accordion/ToggleGroup values are arrays; single-open is the default.
- Accordion arrow, Home and End keys move between triggers via a Kernel
  handler (decision 0099); UI SDK alone leaves focus in place.
- Behaviour deltas vs Base UI, not patched: context menus open at the pointer and
  need `tabIndex={0}` on the trigger for Shift+F10; submenus use UI SDK's
  default placement; `DirectionProvider` no longer drives behaviour (UI SDK
  reads `dir` from the DOM); Button `onClick` returning a Promise puts the
  button in a pending state; menu checkbox/radio items still stay open.
