# STATE — what is true right now

> Living document. Edited in place on every change. History lives in
> `worklog/`; rationale lives in `decisions/`; retired sections in `archive/`.
> Last touched: 2026-12-03

## What this project is

The **Kernel design system** for a grain-buying merchant platform — a
**merchant strategic pricing tool** (bids, basis, contracts) with an
**origination** experience (offers, producers) and a CRUD core throughout
(loads, farms, bushels, settlement). It ships as a **single surface**
(decision 0022; the hand-maintained static preview was retired 2026-07-10 —
see `archive/2026-07-10-static-preview.md`):

- **`kernel-portal/`** — a runnable Vite 8 + React 19 + TypeScript portal
  using shadcn-style components on UI SDK behaviours (`@ui-sdk/react` —
  see decision 0098, which supersedes 0005) +
  Tailwind CSS v4 + React Router. Tokens live in
  `packages/ui/src/styles.css`; public components in `packages/ui/src/components/ui/`
  (shadcn) and portal-only sections in `src/components/portal/`; entry
  `src/main.tsx` → `src/pages/portal-layout.tsx` with a route per rail
  item (decision 0011). Deploys to Netlify (`netlify.toml`: build to
  `dist/`, SPA redirect).

The portal is **per-page** (decision 0011): every side-rail item is its
own route, not a section of one long scroll.

## Current state

- **The component layer is UI SDK, on a branch** (decision 0098, 2026-12-03): all 39 interactive wrappers in `packages/ui` were rewritten from Base UI onto `@ui-sdk/react`, with exports, props, class strings and tokens kept. 47 of 57 portal pages are pixel-identical to `main` in light and dark; the rest differ only in anatomy slot names. The work lives on `claude/sweet-brown-ecxzm5`, not `main`. In flight: Figma component evidence is stale against the regenerated contracts (`ds:check` fails on it) until the components are re-verified in Figma. UI SDK is a public beta, so upgrades go through the same baseline-vs-branch visual comparison.

- **The map grammar is portal-canonical** (decision 0088, 2026-11-07): `/map-grammar` (`pattern.map-grammar`, documentation-only) is the single statement of the maps visual language — three layers (ground, marks, chrome), one job per visual channel with a binding "never means" column, the hue ledger as live token swatches, named zoom stops, and an explicit tile-source binding split (grammar travels to any MapLibre basemap; layer ids and handoff zooms are re-bound per source — prototype on OpenFreeMap, work app on CARTO Voyager). The map kit stays in the origination-map prototypes; `@kernel/ui` takes no MapLibre dependency until a second consumer exists. Prototype `MAP-DESIGN-SYSTEM.md` docs now defer to this page.
- **Pricing scenario is a portal domain page** (2026-11-08): `/pricing-scenario` (`domain.pricing-scenario`, experimental) renders the Merchant's central business object from the work-vault domain model — identity (location + commodity + contract month + time of shipment) fixed when editing vs refreshable Posted Bid Date, one scenario per shipment window with per-row band and stale state, stale thresholds by band (Nearby 2 business days / Deferred 10 / 6+ months never, CBOT grain calendar), and version history (every save versions the one scenario; Originators see the latest published version only). Joins Contract detail and Settlement statement in the Domain group; statuses Draft/Expired use the status ledger verbatim, Published/Archived reuse settled/cancelled hues until the ledger grows scenario states.
- **Dependencies are current across every surface** (decision 0090, 2026-11-08): portal on React 19.3, Vite 8.3, Tailwind 4.3.5, Base UI 1.9, TanStack Table 9 (full v9 API migration in `gallery-data.tsx`), motion 14, TypeScript 7.0.2; workspace packages on tsup 9 with TypeScript pinned ~6.0.3 (tsup's dts path cannot drive TS 7 yet — decision 0090); studio server on ai 7, @ai-sdk/anthropic 4, @mastra/mcp 2.8, @hono/node-server 2, @libsql/client 0.18, vitest 5. The DSDS spec pin has since moved to 0.23.1 (decision 0091, below).
- **One page lists everything the Cargill fork must adopt** (2026-11-09). docs/handoff/kernel-app-since-the-fork.md is the entry point: breaking changes first (status ledger 0092, neutral warm 0087), then additions, then the sidebar and map-theme handoffs, in a suggested order. Keep it current whenever a token or status name is added, renamed, or removed.
- **Two kernel-app handoffs are written and owed to the Cargill fork** (2026-11-08). docs/handoff/kernel-app-map-theme.md (adopt the --map-* token layer; verified against packages/ui/src/styles.css — all 13 token names match) and docs/handoff/kernel-app-sidebar-migration.md (rail spec). Both are repo-side complete; the remaining steps run on the Cargill side (inventory current style, one binding.carto.ts per tile source, re-tint from tokens, re-tune handoff zooms, verify light/dark). Nothing here can touch the live app.
- **The v2 prototype chrome runs on the pane primitives** (2026-11-08). The draw-areas page dropped its hand-rolled panel/pill/dock layout (~9 KB of bespoke chrome) for `PaneCanvas`, `FloatingPane`, `PaneStack`, `PanePill`, `PanePillBar`, `FilterDock` and `PaneCorner` from `@kernel/ui` — the same primitives the portal documents at `/panes` (decision 0083). The 1120px breakpoint, newest-first pane order, Escape/outside-close dock behavior and the map-control reserve offset all come from the library now; the page keeps only its domain state.
- **Freshness and version history are library pieces** (2026-11-09) — `Freshness` (`state` fresh | stale, clock glyph + text label, inline text not a pill) and `VersionHistory` (+ Item / Label / Summary / Meta, `current` sets `aria-current`) ship from `@kernel/ui`, both experimental. The Pricing scenario page and the gallery consume them; the hand-rolled stale span and versions list are gone. `Freshness` shows a verdict only — the business-day count against the CBOT grain calendar is still the caller's job and still undefined. Both are deferred from the Figma library scope. Catalog: 107 entities, 94 documentation records. See [decision 0095](decisions/0095-freshness-and-version-history.md).
- **Registries are generated, not hand-maintained** (2026-11-09). Catalog entities live as per-entity JSON (entities.ts generated), the component-docs barrel and styles.css are generated from their sources, and one gate manifest (scripts/ds/lib/gates.mjs) drives ds:verify and the ds:doctor gate-coverage check. Staleness gates exit 1. See decision 0094.
- **The status ledger carries the three domain lifecycles** (2026-11-09). StatusBadge and the `--status-*` tokens now model scenario (draft/published/archived), producer bid (pending/accepted/rejected), and contract (booked/in_transit/delivered/settled/cancelled), with expired shared — 12 statuses. `published` (viz-sky), `archived` (viz-clay), `accepted` (viz-crop) added; `on_hold` removed (demo rows moved to cancelled). The Pricing scenario page no longer fakes Published via settled. Decision 0092; major changeset pending.
- **The map stays a prototype** (2026-11-09). Decision 0093: the origination map v2 does not graduate - it is theme exploration plus sell-side discovery. Its lessons land as canonical artifacts (`--map-*` tokens, `pattern.map-grammar`, the four map catalog objects, the data register); the prototype stays fenced until the sell side is real product work.
- **The map data layer has a provenance register** (2026-11-08). `prototypes/origination-map-v2/data-source/DATA-REGISTER.md` rolls up every dataset the map renders — file, builder, upstream, vintage, confidence — plus a ranked gap list. Top gaps: ADM undercount (public-bid sites only), the NARN rail input is not versioned in the repo, and `barge-rivers.json` / `rail.json` have no recorded upstream (the barge gap now propagates into sell-route mileage). Data is the weakest layer of the primary surface; the register is where that is admitted in writing.
- **Sell-side routes ship in the v2 prototype** (2026-11-08). Every interior buying point now carries precomputed routes to its nearest sell-side outlets: rail to the 3 nearest ports (shortest track over the FRA main-line network), a barge leg down the river system for river terminals, and truck legs to feedyards and ethanol plants within 100 mi. `scripts/build-sell-routes.mjs` emits `src/data/sell-routes.json` (1.5 MB, 16.4k shared segments, 175/183 sites routed — export terminals are endpoints, not origins); the map draws them on selection with mode + mileage labels ("shortest track · 626 mi"), rail in rust, barge in sky, truck dashed. This answers Nate's open ask for sell-side route drawing.
- **Map model objects are catalog entities** (2026-11-08). Draw area, Pair, Corridor, and Route registered as object.draw-area / object.pair / object.corridor / object.route — the nouns the origination map renders, previously named only in prototype code (origination-map-v2 src/map/objects/catalog.ts). Route dependsOn object.corridor; all four recommend pattern.map-grammar. The map-grammar portal page gained a Model objects section carrying their anchors. Catalog counts: 105 entities, 92 docs.
- **DSDS pin moved to 0.23.1** (decision 0091, 2026-11-08): the vendored spec bundle is current with upstream. The compatibility contract is version 3 and emits the 0.23 `entries[]` document format — `component`/`element` map to `component`, `pattern`/`object`/`domain` to namespaced custom kinds (`kernel.pattern`/`kernel.object`/`kernel.domain`), `identifier` became `id`, every entry carries a synthesized `description`, and all catalog + prototype metadata stays under the `com.kernel.catalog`/`com.kernel.prototype` extension namespaces. `dsds:status` now polls the upstream repository's `package.json` on `main` (the npm package was unpublished).

- **The deployed portal is behind a password** (decision 0097, 2026-11-10): `kernel-portal/netlify/edge-functions/password.ts` gates every path on production and deploy previews. The password is the Netlify `SITE_PASSWORD` variable on the portal site, never in the repo; unset means nobody gets in. A correct password sets a 30-day HttpOnly cookie holding a hash, so changing the variable signs everyone out. Local dev and `vite preview` are not gated.

- **The library rule is a gate** (decision 0096, 2026-11-09): `kernel-portal/scripts/check-ds-usage.mjs` exits 1 when `kernel-portal/src` or `prototypes/origination-map-v2/src` adds a raw `button`/`input`/`select`/`textarea`/`label`/`table`, a hand-built `rounded-lg border bg-card` surface, or an icon package other than the shim. Ratcheted through `ds-usage-baseline.json` (157 across 47 files on day one: hand-card 82, raw-button 51, raw-table 10, raw-label 9); counts only go down, new files start at zero. Registered in `scripts/ds/lib/gates.mjs` and CI.
- **Floating panes are a Kernel layout role** (decision 0083, 2026-10-04): `packages/ui/src/components/ui/panes.tsx` provides `PaneCanvas` (8px `--pane-inset`/`--pane-gap`, own-width `floating`/`sheet` switch), `FloatingPane`, `PaneStack` + `usePaneOrder` (publishes `--pane-reserve-left/right` for control step-aside), `PanePill`/`PanePillBar`, `FilterDock`, `PaneSheet`, `PaneCorner`. Row fills use `--state-hover`/`--state-press`. Catalog `component.panes` + `pattern.pane-canvas`; demo at `/panes`; `check-pane-usage.mjs` (CI, ratcheted, 0 offenders) blocks hand-rolled floating panels. The origination-map prototype migrates onto these next.

- **`prototypes/` holds standalone DS-consuming prototype apps** (decision 0081, 2026-10-04). First: `prototypes/origination-map/` — a Cargill vs ADM draw-area map on a real MapLibre GL map (OpenFreeMap tiles, no key; env-overridable style; bundled state-outline fallback) plus a US crop tonnage ledger, composed from live `@kernel/ui` at source with `--om-*` app tokens on the `--viz-*` axis. Own lockfile, CI build job, not a workspace, not authoritative. Deployed 2026-10-04 to a separate Netlify project, `kernel-origination-map` → https://kernel-origination-map.netlify.app — as a manual prebuilt-`dist/` upload, not a Git-linked build, so it does not auto-update on push (redeploy steps in the app README). Layout since reworked to a full-bleed map with floating panels, a filter-pill dock that shows applied state, stacking Regions/Pairs pills, and a phone bottom menu; selections keep their relationships when filtered (worklog 2026-10-04).

- **Full-library code-to-Figma integration now has a versioned manifest** (decision 0078, 2026-09-27): `docs/figma/component-integration.json` enumerates all 62 catalog-owned `@kernel/ui` components by DSDS entity ID and records canonical sources, documentation, public modules, current Figma mappings, contract-extraction state, token prerequisites, lifecycle authority, and promotion blockers. It is generated deterministically by `scripts/ds/figma/build-component-integration.mjs` from the catalog, package API inventory, and Figma compatibility map. Current coverage is 3 drifted mappings (Button, Input, Sidebar) and 59 not started; no component is treated as fully mapped yet. The three non-catalog public modules (`code-block`, `direction`, `input-group`) remain outside Figma identity work until cataloged deliberately.

- **Figma component authoring now requires page-level canvas placement discipline** (decision 0077, 2026-09-27): before creating or arranging reusable artifacts, the agent captures the target page, inventories top-level section bounds, and calculates placement from the existing reading order and grid rather than using opportunistic coordinates. Operations that recreate nodes or change wrapper bounds must re-resolve the resulting nodes, reflow neighboring sections, and finish with both targeted and full-page screenshots. The rule is encoded in `CLAUDE.md`, the DSDS agent handoff, and the component-set arrangement skill; the existing Components page still needs a deliberate cleanup pass before further component-family expansion.

- **Semantic geometry levers are now canonical and system-wide in `@kernel/ui`** (decisions 0071–0075, 2026-09-26 through 2026-09-27): controls use `--radius-control: 0.25rem` (4px), exposed work-surface perimeters use `--radius-surface: 0.5rem` (8px), floating layers use `--radius-floating: 0.5rem` (8px), blocking overlays use `--radius-modal: 0.5rem` (8px), and connected interior seams stay square. `PanelShell` owns the perimeter, `PanelGroup` supplies shared dividers, and `PanelRegion` remains square. Button, Input, Textarea, Select and Native Select triggers, Toggle, Toggle Group, Button Group, and sidebar controls consume explicit roles; the portal page surface shell and inset sidebar consume the surface role, the shell owns a real `border-border` perimeter, and both clip their connected contents so the internal header stays square. Compatibility aliases now connect the remaining inventory immediately: `rounded-sm` and `rounded-md` resolve to the control role, `rounded-lg` to the surface role, and `rounded-xl` to the modal role. `rounded-full` remains the capsule role, while floating layers migrate explicitly. The shared portal `Demo` surface now consumes `--radius-surface`; `/spacing` documents spacing only; `/geometry` is the dedicated live review surface. `check-geometry-roles.mjs` verifies the alias contract and reports remaining generic versus explicit usage. The Figma `App — Radius Study` (`81:936`) remains the discovery record for this promotion.

- **The first DSDS reconciliation vertical slice has promoted its selected control geometry into code** (2026-09-26): `component.button` was compared against canonical `@kernel/ui` and the production browser, expanded to 192 Figma variants across six visual variants, eight sizes, and four design states, given editable label and icon-swap properties, corrected token-bound icon foregrounds, and persisted `kernel.dsds` identity on node `7:449`. All 192 variants and the canonical Button now use the 4px control-radius role. The 96 labeled variants hug content, the 96 icon variants remain fixed squares, and labels are bound to explicit size-appropriate type styles. The reusable code contract is `rounded-[var(--radius-control)]`; other controls still on the legacy ramp require separate review.

- **DSDS reconciliation now has a bounded Jev judgment command** (decision 0076, 2026-09-27): `npm run ds:reconcile -- --evidence <file> --out <report>` validates catalog-backed identity candidates, packages inspected Figma/code/prototype evidence, and asks Jev independent typed questions for semantic identity, current artifact role, material concerns, evidence sufficiency, human-review need, and one next sync direction. The versioned report is always `human-review-required` with `mutationsAllowed: false`; Jev recommends but cannot edit Figma or code, change catalog identity, or advance prototype lifecycle state. `--dry-run` exposes the exact request without credentials or writes, and `--response-file` provides deterministic replay for tests. The operating contract and evidence schema live in `scripts/ds/reconcile/README.md`.

- **Figma and repository agents now share an explicit DSDS reconciliation brief** (2026-09-22): `docs/figma/DSDS-AGENT-HANDOFF.md` defines catalog IDs as the join keys across canonical code, the Kernel DS Figma library, and DSDS-informed product designs. It gives each agent separate responsibilities, requires a read-only identity/drift inventory before mutation, defines a one-entity vertical-slice proof, and standardizes handoffs without making Figma or prototypes silently canonical.

- **Prototype discoveries now have a typed, conversational promotion contract** (decision 0070, 2026-09-20): Figma and `kernel-app/` are peer discovery surfaces while canonical packages remain the shipped authority. `docs/prototypes/registry.json` is the versioned DSDS-linked ledger for concern-level visual, component, pattern, object-model, workflow, and narrowly defined contract-data work. Promotion requires append-only transition history, explicit committed acceptance, and immutable canonical package evidence; workflow/object-model/data contracts target `@kernel/definitions`, while visual/component/pattern work targets `@kernel/ui`. The contract and `$extensions["com.kernel.prototype"]` are active. `npm run ds:prototype -- <check|status|add|link|set|project>` provides deterministic lifecycle operations with refusal-before-mutation, atomic writes, status/coverage summaries, and doctor freshness gates. The former Figma map and all 79 identifiable v2 drift entries are reconciled through `docs/prototypes/migration-manifest.json`; seven seeded initiatives carry 11 concern records with schema-distinct migration authorization. `.agents/skills/kernel-prototype/SKILL.md` is the default ritual for conversational prototype work: agents identify catalog entities and concerns, update the registry in the same turn, validate runtime behavior in the browser, keep app-local persistence/adapters out of canonical contracts, and stop at `validated` until tuple-specific acceptance permits the three-commit promotion sequence. The Phase 5 public-CLI proof demonstrates both a pre-existing `compositionContract` promotion and a newly implemented contract-data promotion through the required three commits; removing or changing the committed acceptance before transition is refused without mutating registry bytes. Ship-review hardening now validates every persisted history edge, preserves immutable migration genesis while allowing later transitions, binds canonical evidence to an initiative entity and the historical package containing its source, requires verifiable prior evidence for legacy promoted imports, and refuses both projection paths before writing when promotion evidence is invalid or unavailable.

- **The code-led Figma bridge is synchronized to the v2 token register** (2026-09-20): the Kernel DS file mirrors 353 variables from `packages/ui/src/styles.css` — 38 semantic variables with Light/Dark modes, 254 primitives including the lime action scale, and 61 metrics including panel radius/inset recipes. Semantic modes use Figma aliases to the matching primitives, so the v2 neutral dark elevation model and lime actions propagate through existing component and App-shell bindings. `docs/prototypes/registry.json` now owns the DSDS-linked Figma metadata and mapped surfaces. `docs/figma/figma-map.json` is a byte-compatible generated projection written by `ds:generate`, freshness-checked by `ds:prototype`/`ds:doctor`, and reported by `ds:figma`.

- **Catalog kinds are a level ladder** (decision 0057, 2026-08-02): `component`,
  `element`, `object`, `pattern`, `domain` are ordered levels of composition, not
  interchangeable labels. Entities at object level and above must cite resolving
  `sourceFiles` and wire at least one relationship - a name with both fields empty
  is a placeholder. Both domains were exactly that until now; they are wired, and
  `object.expandable-row` and `object.page-section` name portal structures that
  were already built and reused. Catalog 93 -> 95 entities, 81 -> 83 doc records.
  Four of the new relations are knowingly the wrong relation — containment and
  specialisation are inexpressible until `part-of` and `extends` exist - and the
  2026-08-02 worklog entry lists which.
- **Kernel-styled portal toasts** (2026-08-01): the packaged Sonner wrapper now overrides Sonner 2.0.7's runtime-injected default chrome with Kernel popover, border, shadow, muted-description, primary-action, cancel, and focus-ring tokens. The shared `Toaster` keeps its existing theme and behavior contract while every portal toast call inherits the design-system treatment.

- **Elevation ramp works in dark, and climbs** (decision 0060, 2026-07-31):
  `--shadow-*` had been declared in `:root` and repeated **byte for byte** in
  `.dark` — on the dark card (rgb 31,41,36) the light ramp's 4–10% black
  resolves to under one 8-bit level, so dark mode shipped an elevation ramp
  that could not produce a visible shadow at any rung, while
  `/foundations/elevation` rendered eight identical swatches and documented it
  as working. Light `--shadow-2xl` was separately non-monotonic
  (`0 1px 3px / 0.25`, tighter than `md`), so the top of the ramp cast the
  smallest shadow in the set. Now: geometry shared across themes so `lg` means
  one thing everywhere, alpha scaled ~4–7× in dark (0.28→0.55 vs 0.04→0.14),
  and `2xl` continued to `0 16px 32px -8px`. The doubling progression
  (1/2 → 2/4 → 4/8 → 8/16 → 16/32, spread −blur/4) is the ramp's stated
  contract: every rung larger than the one below on every axis. The two
  smallest rungs stay transparent by design (borders, not lift) — the ramp is
  effectively six steps, which the foundation page now says out loud. Surfaced
  by the v2 prototype needing a resting cast and finding no working token.

- **Shadows are tinted; `--shadow-color` is load-bearing** (decision 0061,
  2026-07-31): the token had been declared in both theme blocks since the token
  sheet was written and **nothing referenced it** — the ramp hardcoded
  `hsl(0 0% 0%)`, so the one knob for shadow hue was inert. Every rung now
  derives from it via `color-mix`; light is `oklch(0.16 0.022 165)`, dark
  `oklch(0.04 0.018 165)` (deeper, since it must darken a 0.165 rail). Kernel's
  surfaces are green-tinted neutrals and occlusion stays in the surface's hue
  family, so a neutral-black cast read as a foreign smudge. Tinting costs 0.3 of
  an 8-bit level of depth in dark, which is affordable because dark's cast was
  never carrying elevation — edge contrast and gutter do that.

- **`--lime-*` accent scale** (decision 0059, 2026-07-30): the accent lime — the
  hue on every primary button, focus ring, active pill and first chart series —
  had been a bare `oklch()` literal repeated **twelve times** across both themes,
  the only significant colour with no family behind it. It is now a full 50→950
  scale beside `--brand-*`/`--neutral-*` (with `-light`/base/`-dark` aliases at
  200/500/700), and all twelve role tokens reference it. Steps 300 and 500 are
  pinned to the two values already shipped, so the migration is visually inert —
  resolved values asserted per theme. Sets the rule that a raw `oklch()` in the
  role layer is a missing family, not a shortcut. Follow-up: light `--secondary`
  and `--sidebar-accent` sit near `--lime-50` but off by +0.009 L / −6° hue and
  were left alone.
- Portal styling restored (2026-07-30): `@kernel/ui` styles.css now carries `@source "./";` so Tailwind v4 scans the packaged component code from consumers' node_modules (decision 0052). Portal CI gate `check-portal-css.mjs` asserts component-utility sentinels in the built CSS, between Build and boot smoke.

- **Portal boot is a gate** (decision 0051, 2026-07-30): kernel-portal deduplicates every dependency shared with @kernel/ui via resolve.dedupe in vite.config.ts - the file: symlink otherwise resolves bare imports to the repo-root node_modules and bundles a second React, crashing boot with a blank #root (the 2026-07-30 white-screen production incident). scripts/check-portal-boot.mjs drives headless Chromium at the built site (vite preview or a deployed URL) and fails on console errors or an empty #root; it runs in the portal CI job after the build.

- **Protected release workflow** (decision 0050, 2026-07-30): `.github/workflows/release.yml` is manual-only with a `mode` input. Dry-run (default) is credential-free — changeset status, `release:check`, `release:impact`, `ds:pack` — with manifest + tarballs as run artifacts. Publish is explicit, main-only, in the protected `release` environment, refuses without the `KERNEL_DS_PUBLISH_TOKEN` secret, and re-runs every release gate (packages, catalog, portal, Studio, pack smoke) on the exact commit before `changeset publish`. Workflow safety is statically enforced by `scripts/ds/__check__.mjs`; rollback/yank/deprecation guidance lives in `docs/release-runbook.md`.

- **Managed consumers + verified upgrades** (decision 0049, 2026-07-30): upgrade propagation targets only `scripts/ds/consumers.json` (schema `kernel-ds/consumer-registry@1`, validated by `consumers:check`): opt-in entries with repository identity, repo-relative paths, subscribed publishable packages, branch strategy, and allowlisted (`npm`/`npx`/`node`) verification commands. `ds:upgrade` plans from the impact manifest (dry-run default: dependency diff, migrations, docs anchors, suggested branch) and applies only for opted-in local consumers - install + registered verification, restoring the consumer on failure. `ds:release` orchestrates check -> impact -> pack -> release record -> per-consumer dry-run plans; `--publish` refuses without `NODE_AUTH_TOKEN`. The decision-0036 `kernel-app` fork is fenced as unmanaged and cannot be targeted. Upgrade proof: `upgrade-demo.mjs` -> `upgrade.txt` ends `PROOF: GREEN`.

- **Changesets versioning + release impact** (decision 0048, 2026-07-30): `@kernel/ui` and `@kernel/definitions` version independently through `@changesets/cli` and publish (when authorized) to private GitHub Packages (`publishConfig.registry: npm.pkg.github.com`, restricted); `@kernel/catalog` stays private. `ds:changeset` embeds a `kernel-ds:release-meta` block — runtime/API changes must name catalog entities or whole-package scope, breaking changes must carry a migration, docs/internal are the explicit exemptions. `release:impact` emits a deterministic catalog-linked manifest (`.release/impact-manifest.json`, schema `kernel-ds/impact-manifest@1`); `release:check` gates metadata policy, publish config, committed credentials, and runs `changeset version` in a temp worktree (never mutating the repo). Runbook: `docs/release-runbook.md`.

- **CI enforces DS automation gates** (decision 0047, 2026-07-30): `.github/workflows/ci.yml` gained an `automation` job (`ds:check`, `ds:doctor`, `skills:check`, `agents:check`, then generated-artifact freshness via `ds:generate --skip ds-bundle` + `git diff --exit-code`), a `definitions-package` job (build + tests + contract, mirroring `ui-package`), and a `pack-smoke` job that packs the real tarballs and imports every public entry point from a clean consumer through `scripts/ds/pack-smoke.mjs`. `ds:verify` selection now expands through per-gate `dependents` (packages → portal + studio; portal → studio) with a pure `selectGates` covered by a changed-path matrix in `scripts/ds/__check__.mjs`; portal and Studio CI jobs are unchanged.

- **Generated agent guidance** (decision 0046, 2026-07-30): AGENTS.md facts (catalog counts, package export entries, DS scripts, skills, command registries) are generated only inside bounded `kernel-ds:generated` marker sections via `npm run agents:generate` / checked by `agents:check`; hand-authored prose is never generated over. Nine DS lifecycle skills (`kernel-ds-*`) encode use/component/pattern/definition/document/verify/release/upgrade/audit rituals and are statically validated by `npm run skills:check`; legacy kernel skills delegate to the DS commands. `agents-freshness` and `skill-integrity` run in `ds:doctor`; `agents-inventories` runs in `ds:generate`.

- **DS lifecycle command layer** (decision 0045, 2026-07-30): `scripts/ds/` exposes deterministic, noninteractive root commands — `ds:add`/`ds:tag`/`ds:relate` write the canonical catalog through a shared byte-round-tripping parser with taxonomy validation and no-overwrite refusals; `ds:generate` runs the declared generation order (catalog adapter → `@kernel/ui` → `@kernel/definitions` → ds-bundle); `ds:verify` selects focused gates from changed paths; `ds:doctor` reports catalog, generated-artifact, API-alignment, a11y-readiness, version, and workspace violations; `ds:changeset` writes Changesets-format notes; `ds:pack` verifies the pack payload allowlist. Red/green fixtures and `scripts/ds/__check__.mjs` keep the commands honest.

- **Definitions package extraction in progress** (decision 0044, 2026-07-30): `packages/definitions` now owns the framework-free object model and workspace preset schemas, parsers, validation APIs, deterministic coordinate helper, composition doctrine, and committed compatibility fixtures. It distributes explicit root/composition/presets entries plus a generated `api.json`. Portal runtime registries, fetching, persistence, and React hooks remain application-owned behind compatibility re-exports while the portal consumes `@kernel/definitions` through a package-local `file:` dependency.

- **UI package extraction in progress** (decision 0042, 2026-07-30): `packages/ui` now owns the canonical UI implementations and distributes `@kernel/ui` as ESM, declarations, CSS, and a catalog-backed `api.json`, with explicit root/marks/icon/utils/style exports. The portal consumes the package through a package-local `file:` dependency; no duplicate implementation tree remains under `kernel-portal`. React and React DOM are peer-only, and package tests reject wildcard exports, private portal-source leakage, bundled or dependency-owned React, undeclared runtime imports, missing public artifacts, and payload files outside the allowlist.

- **Canonical catalog foundation in progress** (decision 0041, 2026-07-29): the repository now has a minimal private npm workspace limited to `packages/*`; `kernel-portal` and `kernel-studio-server` remain independently installed applications with their own lockfiles and commands. `packages/catalog` owns the single canonical inventory of **95 lifecycle entries** and **83 registered documentation records**, with closed taxonomies plus source, docs, and AI references. Catalog selectors generate the portal's stable `componentMeta`/`components` adapter in deterministic group-and-name order; the former hand-maintained portal registry is gone. Root `catalog:generate` and `catalog:check` commands, catalog tests, and CI enforce selector behavior, anchor uniqueness, source/doc resolution, adapter freshness, and catalog integrity without rewriting tracked files during checks.

- **Salvaged shadcn primitives ported** (decision 0040, 2026-07-28): the 13
  component files stranded on the salvage tag `salvage/ds-shadcn-full-parity`
  (`fb0238b`) are on `main`, each run through the full documentation pipeline
  rather than merged. Chat and AI primitives — **Message, Message Scroller,
  Bubble, Attachment, Spinner, Marker** — under a new **"AI & chat"** gallery
  group (the tenth entry in `groupOrder`; a cluster whose group is missing from
  that array renders nowhere). Form and layout primitives — **Field, Button
  Group, Item, Empty, Kbd, Native Select**. `direction.tsx` is a deliberate
  utility drop-in: a four-line Base UI re-export with no componentMeta entry, no
  doc entity, and no cluster. **Combobox migrated** from a Popover + Command
  composition — which had no source file, shared Command's `c-command` anchor,
  and left `/components/combobox` a dead route — to the Base UI primitive with
  its own `c-combobox` anchor, a parity-checked doc entity, and the first real
  combobox cluster; the Command cluster title drops the trailing "Combobox".
  Adaptations on the way in: three `rounded-xl` -> `rounded-lg`, and Native
  Select's hardcoded `h-8`/`h-7` -> `--control-h` tokens (it would otherwise
  have sat 32px beside a 38px Input). One new dependency, `@shadcn/react`
  pinned exact at `0.2.1`, used only by Message Scroller. Counts: **53 -> 67**
  primitives, **69 -> 81** doc entities, **81 -> 93** componentMeta entries,
  **26 -> 39** gallery clusters, **53 -> 67** ds-bundle prompt files. Lint
  **56 -> 76** warnings, 0 errors — all 20 new ones the existing
  `react/only-export-components` fast-refresh pattern; the ceiling in
  `kernel-portal/AGENTS.md` moves to 76 with a breakdown so the next climb stays
  visible. One finding recorded but not fixed: anatomy slots are
  `z.array(z.string())` despite `lib/AGENTS.md` advertising the enriched
  `{ name, description }` form. (The second finding — `check-prose-quality.mjs`
  as a zero-byte file in the gate list since PR #69 — was fixed 2026-08-07: the
  gate now scans every prose field of every doc entity.)

- **Nested AGENTS.md operational map** (decision 0038, 2026-07-27): adopted
  Mastra’s nested-AGENTS.md pattern. Root `AGENTS.md` + package-local files
  (`kernel-portal/AGENTS.md`, `kernel-studio-server/AGENTS.md`) + eight deeper
  files carry the operational map (per-package build/test/typecheck commands,
  the verification-gate catalogue, cross-package path facts, source-tree
  architecture). `CLAUDE.md` keeps the design conventions and points at the
  AGENTS chain. Every command/path verified against the running repo.

- **Root README + docs guide split** (2026-07-27): added a repo-root
  `README.md` (what Kernel is, the two-package monorepo, quick start, links).
  Renamed `docs/README.md` -> `docs/GUIDE.md` so the docs-system guide is not
  mistaken for the repo README; live pointers updated across `AGENTS.md`,
  `CLAUDE.md`, `docs/AGENTS.md`, and the playbook.

- **Static preview retired** (decision 0022, 2026-07-10): the four root
  preview files are deleted; the portal is the single surface. The
  mirror/parity rituals are obsolete; preview-specific state is archived
  to `archive/2026-07-10-static-preview.md`.
- **2026-07-10 full project audit** (`docs/audit/2026-07-10-project-audit.md`):
  parity, conventions, a11y gates, build health, and docs freshness re-proved
  after the 47-commit fast-forward to `880a721`. 8 mechanical findings fixed
  inline; 7 non-trivial items added to the backlog (see backlog #5).
- Full token system: two-layer color tokens (50→950 scales + semantic layer;
  notification scales run 50→900 by design — decision 0004),
  12-step type scale, spacing, shadows, radius — defined in
  `kernel-portal/src/index.css`, light + dark. As of 2026-07-22 the
  foundation pages document the **complete** token surface: the Color page
  shows the full shadcn semantic layer (interactive pairs, surface pairs,
  border/input/ring, sidebar family, `--chart-1…5`) **and** all three
  color axes including the ten `--status-*` hue cards; Spacing & radius
  shows the full radius ladder (incl. `xl`) and a Control density block
  rendering the `--control-h-*` tokens live (decision 0010). Verified
  complete already: Motion, Elevation, Typography.
- **Icons + Accessibility foundation pages** (2026-07-22): `/icons` is a
  searchable click-to-copy grid enumerated from the MDI shim's runtime
  exports (decision 0019; 97 glyphs) with the never-lucide-react rule and
  add-a-glyph recipe; `/accessibility` states the audited contract
  user-facing — 44px touch doctrine (both mechanisms, visualized), focus
  ring convention, AA contrast + audit, 16px input floor, reduced motion,
  and the 68/68 review process. Layout page gained a Stacking note (no
  z-index scale by design); Overview gained a Voice & content card
  (grain-world copy, no lorem). Foundations rail is now: Color ·
  Typography · Spacing & radius · Layout · Elevation · Motion · Icons ·
  Accessibility. Empty-state pattern filed as issue #63 (board, DS
  Library).
- **Charts page covers the full shadcn set** (2026-07-22): bar, area,
  line, donut (center label), radar, radial (center label) — all via
  `ChartContainer`, all in grain-domain copy, with per-chart color
  choices demonstrating the axis doctrine (--chart-* single-hue, --viz-*
  multi-hue abstract, --commodity-* commodity splits). recharts 3.8.0
  already shipped every primitive; no dependency change.
- **Layout foundation** (decision 0033, 2026-07-22): a `/layout` page
  documents the fluid-layout doctrine — **no fixed column grid**, by
  design. Stock Tailwind breakpoints (with a live viewport indicator on
  the page), the four grid rules (explicit mobile column, `minmax(0,1fr)`,
  auto-fit beside the sidebar, overflow-x-auto for atomic rows) now
  user-facing rather than CLAUDE.md-only, an auto-fit demo, and the
  `max-w-2xl` prose measure. The mobile audit remains the enforcement
  mechanism; a future fixed grid would supersede 0033.
- Component coverage: shadcn registry components themed with Kernel tokens,
  form-element toolkit (states/sizes/affixes), CRUD patterns, status badges.
- `@kernel/ui` runs on **UI SDK** (`@ui-sdk/react` 0.1.0-beta.23) as of
  2026-12-03 — decision 0098; Base UI, `cmdk` and `vaul` are removed.
  Parts own `data-slot` (renames listed in 0098), popups render in the top
  layer, open/close motion is `data-starting-style` / `data-ending-style`.
  Behaviour deltas left as they are: accordion triggers don't move with
  arrow keys, context menus open at the pointer, submenus use UI SDK
  placement, menu checkbox/radio items still stay open on click. Tabs
  still activate on arrow focus (decision 0023). The Radix → Base UI
  reports in `kernel-portal/.migration/` are history.
- **Component lifecycle statuses** (decision 0006): experimental/ready/
  deprecated tracked in `kernel-portal/src/lib/component-meta.ts`, shown as
  Primer-style per-component side-rail entries with maturity pills and a
  Component status overview section. Currently **ready 66 / experimental 2 /
  deprecated 0**. The 2026-07 component-completeness pass closed the two
  remaining a11y-pending rows (Drawer and Form elements) and resolved the
  10-row experimental sweep: 8 promoted to ready; Contract detail and
  Settlement statement remain experimental until contract, settlement,
  ticket, and invoice pages share one complete domain lineup. A11y review
  column: **reviewed 68/68** — Tabs (2026-07-10,
  `docs/a11y/tabs-review-2026-07.md`) plus batches 1–6
  (`docs/a11y/batch-*-2026-07.md`), with follow-up resolutions in
  `docs/a11y/drawer-focus-trap-fix-2026-07.md`,
  `docs/a11y/form-field-plumbing-fix-2026-07.md`, and
  `docs/a11y/promotion-sweep-2026-07.md`.

- Fonts: native system stacks only (`--font-sans`, `--font-mono`), no web
  fonts, no serif — see decision 0002.
- Statuses vs notifications are distinct systems — see decision 0003.
- **Contrast audit done** (backlog #3, part 1 — 2026-07-03): repeatable tool
  at `kernel-portal/scripts/contrast-audit.mjs` (`culori` devDependency),
  findings in `docs/a11y/contrast-audit-2026-07.md`. 62 pairs checked light +
  dark; 3 fail AA 4.5:1, all in the role layer (dark
  destructive-foreground/destructive 3.50:1, muted-foreground/muted 3.68:1
  dark and 4.10:1 light). All Badge/Alert/StatusBadge soft fills pass.
- **Contrast fixes applied** (backlog #3, part 2 — 2026-07-04): the three
  role-token L nudges landed in the token layer (light muted-foreground to
  0.535 for strict-check headroom); re-run reports 62 pairs, 0 AA failures.
- **Mobile ergonomics** (decision 0007, 2026-07-03): form controls have a
  16px floor on phones so iOS doesn't zoom on focus; compact controls get
  ≥44px effective touch targets on coarse pointers via invisible
  pseudo-element hit extensions; the app-shell demo stacks below
  720px/`md`. Tables scroll in place instead of amputating columns, ramp
  cells no longer overflow (`minmax(0,1fr)` / `min-w-0`), overlays
  verified fitting at 390px. Comfortable touch sizing (decision 0009,
  amends 0007): on coarse pointers primary controls visibly grow to 44px
  min-height (compact 40px); invisible hit extensions remain for
  deliberately-small controls. Repeatable check:
  `kernel-portal/scripts/mobile-audit.mjs` (playwright) — overflow,
  clipped content, sub-16px inputs, effective hit areas; known campaign
  exceptions are named in backlog #3 / watch items rather than treated as
  globally clean. Extended 2026-07-04 to nav rows:
  sidebar menu buttons grow to 44px on coarse pointers, and the
  per-component rail list is now normal menu rows (dot + label), not a
  smaller nested sub-tree — the rail reads as one style.
- **Commodity color coding** (decision 0013, 2026-07-05): a dedicated
  `--commodity-*` categorical family (corn gold, canola yellow, soybean
  green, wheat tan) — four full 50→950 OKLCH scales +
  `<CommodityBadge>` for tags. A semantic sibling to the abstract `--viz-*`
  palette; distinct from status (lifecycle) and notification (events).
  Contrast-audit covers it (70 pairs, 0 AA failures).
- **Border beam effect** (decision 0012, 2026-07-05): third-party
  `border-beam` (MIT) wired as an opt-in `borderBeam` prop on Button,
  Input, Card via a shared `BeamWrap` that only mounts when set; beam
  `theme` follows app light/dark. `/border-beam` route + rail entry +
  demo. Was **portal-only** under the mirror-era carve-out (decision
  0012); moot since decision 0022 — everything is portal-only now.
- **Per-page information architecture** (decision 0011, 2026-07-04):
  every rail destination is its own page. Portal uses React Router nested
  routes under `PortalLayout` (one route per section; `/components` index
  + `/components/:slug` drill-down driven by a `galleryClusters` registry
  split out of the old single gallery). Old `#anchor` bookmarks redirect
  to routes via `routeForAnchor()`.
- **Control density tokens** (decision 0010, 2026-07-04): `--control-h-sm/
  -h/-h-lg` (32/38/44px) drive button/input/select heights; default
  raised 32 → 38px on 2026-07-04. Coarse pointers redefine the tokens
  (40/44/48) — now the primary mechanism of 0009's touch sizing. Table
  density modes remain a separate axis. Follow-up 2026-07-04: swept the
  last call-site hardcoded control heights (filter builder, date presets,
  flows settings select, form-elements size demos, workspace search,
  command palette) onto the tokens, so no control height
  is hardcoded outside the deliberate `xs` button size.
- Netlify deploy configured for `kernel-portal` (build command, publish dir,
  SPA redirect).
- **Portal dogfoods the system** (decision 0014, 2026-07-05, slice 1): the
  portal is treated as a first-class application of the system, not just its
  docs. Named type roles live in one source (`src/lib/type-styles.ts`); the
  portal chrome (`Section`/`Subhead`/`GroupHeader`) and the Typography
  specimen both import it — so docs and app render the same styles, no
  drift. Example screens are held to
  the same bar (commodity-coding + this type pass are the first slices; more
  example-screen rigor is in flight).
- **Mobile documentation-portal patterns** (decision 0015, 2026-07-05):
  a global sequential prev/next `<DocPager>` at the foot of every page
  (order in `src/lib/page-order.ts` = the rail order; component pages after
  the Components index), mounted once in `PortalLayout`; mobile-first cards,
  Overline labels from `typeStyles`. Opens the mobile-doc-pattern area
  (on-this-page, compact header, bottom tab bar are candidates next).
- **Motion system** (decision 0018, 2026-07-08): motion tokens —
  durations (`--duration-fast/-base/-slow` 120/200/320ms) + easings
  (`--ease-out`/`-in-out`/`-spring`) — plus a `prefers-reduced-motion` guard
  that near-zeros animation everywhere (verified: 0.15s → ~0 under reduce).
  Engines are opt-in npm libs. Adopted:
  `@number-flow/react` via `<AnimatedNumber>` (counts up on mount, rolls on
  change, honors reduced-motion) on the dashboard KPIs + settlement net
  payable, and `@formkit/auto-animate` (shared `autoAnimateConfig`) on the
  filter builder rows + applied-filter chips. Candidate next: `motion`.
- **Motion system + foundation page** (decision 0018): timing + easing
  tokens (`--duration-*`/`--ease-*`) with a reduced-motion guard; a
  **Motion** Foundations rail page (`/motion`) documents them with
  replayable track demos, plus a polish showcase. Engines adopted:
  `@number-flow/react` (`<AnimatedNumber>`), `@formkit/
  auto-animate` (`autoAnimateConfig`), `motion` (Framer `AnimatePresence`).
- **Icon library: MDI** (decision 0019, 2026-07-09): icons are
  Material Design Icons. Glyphs import from a shim
  `src/components/ui/icon.tsx` (lucide-named components backed by `@mdi/js`
  paths, lucide-compatible API); all 42 files that imported `lucide-react`
  were redirected to it and `lucide-react` was removed. Prefer `*Outline`
  variants so the filled set stays close to lucide's weight.
- **Adoption = copy-in token layer** (decision 0020, 2026-07-09): the Install &
  usage page tells you to copy Kernel's `:root`/`.dark`/
  `@theme inline` blocks into a shadcn/ui project — not run a tweakcn command
  (which only carried base roles). The portal's step-5 token reference renders
  live from `src/index.css` via `?raw`, so it can't drift.
- **Tabs system** (decision 0021, 2026-07-09): variants **pill** (primary
  active, default) · **underline** · **folder**; sizes **compact/default/
  comfortable** on the `--control-h-*` tokens (same language as table density);
  every tab takes a leading MDI icon, a trailing count badge (`<TabCount>` /
  `.tab-count`), and a notification dot (`<TabDot>` / `.tab-dot`) or inline
  glyph. Strips scroll in place on mobile (0 overflow at 390px). Promoted
  **ready** 2026-07-10 with automatic activation (arrows activate;
  `activateOnFocus` overridable) after the first per-component a11y
  review — decision 0023.
- Docs system (this directory) in place — see decision 0001.
- **Project skills** (`.agents/skills/`, 2026-07-05): the CLAUDE.md rituals
  are invocable skills — `kernel-token`, `kernel-feature`, `kernel-verify`,
  `kernel-ship` (workflow), plus craft/principles skills `kernel-typesetting`
  (typesetting · vertical rhythm · layout on a 4pt baseline grid),
  `kernel-norman` (Don Norman usability principles), and `kernel-visual`
  (color · contrast · hierarchy · Gestalt). Generic `shadcn` /
  `migrate-radix-to-base` skills also live there.
- CI quality gates (decision 0039, 2026-07-27): GitHub Actions
  (`.github/workflows/ci.yml`) runs two jobs on every PR and push to `main`.
  The `portal` job runs build (tsc -b && vite build) + lint (oxlint) + the full
  canonical gate sequence (parity, coverage, prose-quality, style-fidelity,
  status-map, composition, and the three `__check__` runtime assertions); the
  `studio` job runs `tsc --noEmit` + vitest. Node pinned to 24 (the .mts gates
  need --experimental-strip-types). Every step was verified locally job-for-job
  before commit. CodeRabbit (`.coderabbit.yaml`) adds the AI review layer, reading
  the per-directory AGENTS.md conventions. Branch protection requiring the `portal`
  and `studio` checks, and installing the CodeRabbit GitHub App, are repo-owner
  actions in GitHub settings.

- **Kernel Studio** (decision 0024, 2026-07-12): generative
  design-prototyping surface. `kernel-studio-server/` (repo-root package)
  runs a Mastra dev server (`npx mastra dev`, port 4111) hosting
  `kernel-design-agent` (Anthropic Sonnet), which reads the ds-bundle via
  tools and writes contract-validated prototypes (manifest + JSX screens +
  README auto-doc) to `kernel-studio-server/prototypes/`. The portal's
  `/studio` route renders prototypes on an HTML-in-Canvas flow map
  (`drawElementImage`) with pan/zoom and direction lanes; clicking a card
  opens a fully interactive player mode with edge navigation; a chat panel
  streams generations onto the map. **Prerequisites:** Chrome 150+ launched
  with `--enable-features=CanvasDrawElement`, `ANTHROPIC_API_KEY` in
  `kernel-studio-server/.env`, and both dev servers running — the studio is
  **dev-server-only** (`npm run dev` in `kernel-portal/`; the Vite middleware
  serving `ds-bundle/` and `prototypes/` doesn't exist in the built site;
  unflagged browsers get a capability panel with launch instructions).
  Contract: `kernel-studio-server/PROTOTYPE-CONTRACT.md`. Skill:
  `.agents/skills/kernel-studio/`. The committed fixture prototype is
  `fixture-grain-intake`; agent-generated prototypes stay untracked.
- **Agent consolidation** (decision 0025, 2026-07-14):
  `kernel-studio-server/` now hosts **4 agents** in one Mastra instance on
  `@mastra/core` 1.50.x — `kernel-design-agent` plus the ported UX research
  stack (`cognitive-research-agent`, `artifact-agent`, `supervisor-agent`,
  2 workflows, LibSQL stores, RAG, the `ux-research-mcp` MCP server with
  10 tools, brief/artifact/viewer `apiRoutes`, and the standalone Hono API
  via `npm run api`, port 3001). The design agent bridges natively into
  research (`getPersonaTreeTool`, `searchTranscriptsTool`) for
  research-grounded prototypes. Data DBs live gitignored at
  `kernel-studio-server/src/mastra/public/`; runtime needs
  `GOOGLE_GENERATIVE_AI_API_KEY` in `.env` alongside `ANTHROPIC_API_KEY`.
  The merged test suite is 104 tests. The old `mastra-ux-research-agent`
  repo is an archive — source of truth is this package now.
- **Component documentation entities** (decision 0035, 2026-07-24 -> 2026-07-25,
  both segments landed). Components now document themselves as typed entities. A
  DSDS-forked Zod schema (`src/lib/component-docs/schema.ts`) defines a
  `ComponentDoc` with eight typed doc-block kinds (guidelines, api, variants,
  anatomy, states, accessibility, useCases, decisions) and three conformance
  levels. A parity gate (`scripts/check-component-docs.mjs`) cross-checks
  documented variants/slots/prop-names against the component source and fails
  CI on drift (exit 1 + offender enumeration); `--coverage` mode is now a
  standing gate asserting every `ready` componentMeta entry has a doc entity.
  **81 entities** live under `src/lib/component-docs/` covering all `ready`
  entries (61 components, 6 elements, 10 patterns, 4 object marks); pattern
  entities are documentation-only (`sourceFiles: []`, no parity blocks) and the
  gate rejects unverifiable variants/anatomy/api on them. `ComponentDocSections`
  renders entities on the component page with graceful fallback for undocumented
  components, and ds-bundle prompt-guidance is generated from the same entities
  (49/52 structured; Input/Icon/InputGroup minimal or non-entity). Parity 81/0,
  coverage 81/0. **Prose + presentation (2026-07-25):** a variant key can now carry its own
  prose (`keys: string | { key, description }`; the gate normalizes both
  shapes), Button is the voice exemplar (per-key descriptions, states,
  accessibility, decision cross-refs), and `ComponentDocSections` was
  redesigned — tinted Do/Don't guideline cards, and the live demo moved
  to the top of the page. **Summary lead fix (2026-07-25):** the component
  page passed `lead={undefined}`, so every entity's `summary` — the one
  sentence orienting the reader — never rendered. It now flows through an
  exported `renderInlineCode` helper into `Section.lead` (backtick terms
  render as styled inline code), and the breadcrumb row's compensating
  `-mt-4` was dropped. **Playbook + nav
  (2026-07-25, decision 0036):** the doc-page rules are now written down in
  `docs/component-doc-page-playbook.md` (content structure, canonical block
  order, conformance ladder, prose/voice bar, layout rules, add/change
  checklist). An "On this page" section nav (`on-this-page.tsx`) derives its
  list from the same `renderedBlocks` the renderer uses (`docSectionNav` /
  `docSectionId` / shared `SECTION_TITLE`), scroll-spies the active section,
  and floats in a sticky `2xl:` rail. A grid/flex `min-width:auto` overflow
  bug in the doc sections is fixed with `min-w-0` guards (documented as a
  required rule in the playbook, with a `scrollWidth === clientWidth`
  regression check). **Full prose rewrite (2026-07-26, branch `feat/ds-prose-rewrite`):** every one of the 69 entities now carries hand-written prose - no auto-authored placeholders remain. Concrete summaries, reasoned dos/donts, and real use-cases across all families (layout, forms, overlays, navigation, data-display, feedback, marks + patterns), plus per-key variant descriptions on the remaining CVA components (badge, alert, toggle, pin, clusterbadge, legendswatch, plot, commodity-tags). `check-prose-quality.mjs` is on the branch and reports 0 placeholders; an rg scan for all six placeholder patterns returns nothing. **Style fidelity (2026-07-27, decision 0037):** the token baseline is now owned rather than inherited — `--radius` tightened `0.5rem` -> `0.25rem` and the shadow ramp rebuilt as a single-layer low-opacity set (`2xs`/`xs` transparent; `sm`..`xl` a restrained `0.04`-`0.10` ramp; `2xl` the one real lift; surfaces read nearly flat, defined by borders; Foundations "Elevation" section lead updated to match). ~40 hand-rolled uppercase-tracked overline treatments across the doc renderer and portal chrome were routed through `typeStyles.overline` (with `cn(typeStyles.overline, colorOverride)` on the tinted Do/Don't labels), `text-[11px]` -> `text-2xs`, `rounded-xl` -> `rounded-lg`. A new drift guard `scripts/check-style-fidelity.mjs` fails the build on non-`typeStyles.overline` uppercase-tracking and radius hardcodes (allowlisting deliberate one-offs), red/green proven — bringing the standing gate count to 13.
- **UI pattern library buildout (decision 0008).** Primer-style: each
  pattern is a first-class rail entry with a maturity pill, driven by the
  product's needs (pricing + origination, CRUD core). Landed 2026-07-03:
  **Navigation** (module switcher · grouped rail with nested destinations
  and counts · record underline tabs with overflow) and **Advanced
  filtering** (condition builder · column controls · crop-year date
  presets), and **Origination flow** (offer queue · counter composer ·
  negotiation thread; a counter is an event on a *pending* offer, not a
  lifecycle state — every status hue is allocated, decision 0003 applies),
  and **Modals** (configuration axes, not use cases: xs/sm/md/lg size
  ladder · standard/split/stacked footers · capped scrolling body ·
  dismissable vs must-choose, with a working Escape/outside-click-refusing
  demo) — experimental. Landed 2026-07-09: **Pricing worksheet**
  (bid worksheet: board + basis → cash bid, sell basis − costs → margin · margin
  ladder: the win-bushels-vs-hold-margin trade-off with the posted basis marked ·
  bid board: cash bids by location × delivery, publish) — experimental;
  the desk-facing pattern for the pricing-strategy / sales-execution
  positioning. Candidates next: bulk-edit pattern, saved-view management.


### Consumer findings from the v2 prototype (2026-08-04)

A second application built against `@kernel/ui` surfaced ten changes to the DS itself — eight defects and two additive. They landed on `main` with no prototype design direction attached: `SidebarInset` min-width, inactive-only tab hover, optical icon padding on buttons, a scoped `striped` prop on Table, `Archive`/`Ban` glyph shims, coarse-pointer reach for `select-trigger` and `tabs-trigger`, reduced-motion delays, and the elevation ramp (decisions 0053 and 0054).

The prototype's remaining drift — its token direction, its elevation language, its panel furniture — is still on `claude/kernel-insider-portal-fvqfq2` and documented entry by entry in that branch's `docs/v2-prototype-drift.md`. It is a queue, not a backlog: each entry carries a promotion status, and nothing in it is required for the fixes above.

### v2 promotion (2026-08-05, merged), the portal shell (PR #86, merged), and the drain (2026-08-06)

The promotion merged as PR #85. The queue was drained onto branch `feat/v2-promotion` (local, unpushed until review). Landed so far: the contrast-audit repair (it now reads the packaged stylesheet), register 4.12's dialog-close coarse-pointer reach, and the whole of Part 2 — the lime scale (decision 0064), the dark elevation inversion, the light rail retune, the 0.875rem radius, and the elevation-collection tokens (decision 0065). Landed since: the promotable components — PageHeader (three-size union), the panel furniture module (Tile, TwoLine, Stat, IconChip, TableFrame, PanelEmpty), the concentric corner tokens, the cell-as-control table affordance (`data-row-toggle`), and the 3.5rem rail collapse — with their catalog entities (97 total), package tests, and portal doc pages (`/components/page-header`, `/components/panels`; the Table and Sidebar doc entities carry the new affordance sections). The dark green-vs-lime hue question is resolved: lime is the dark action hue, ratified by decision 0067 (zero token changes). The shell composition followed as PR #86: the DS's inset variant carries the prototype's page plate at source (m-4, `--elev-edge-page` hairline, `--elev-lip`, shadow-2xl, ≥48rem; decision 0066) and the portal adopts `variant="inset"`, so the docs site wears the system it documents.

With both merged, this branch drained its own register (2026-08-06): main merged in (`ebe38a8`), the promoted entries flipped to carry their landing SHAs (Part 2 whole, 3.16/3.24/3.26/3.29, 4.12, 5.5's furniture, 5.8, 5.19), and the app's layers deduplicated — the page-plate and cell-as-control rules deleted from `v2-layer.css` (the DS draws them now), the concentric-corner tokens aliased to the DS's `--panel-radius`/`--panel-inset`, the shell's rail-width override and collapse guards removed. What the register still holds open: the charting layer, the light accent pass, and one live token drift (light `--muted-foreground`); green-vs-lime in dark closed as decision 0067.

### Origination-map v2: merchant scenario workspace (2026-10-08)

`prototypes/origination-map-v2` (port 5194, branch `claude/festive-bardeen-yd4esi`, unpushed) simulates the merchant session: scenario navigator, pricing panel, priority, priority areas, producers. All data simulated. Rules in its `WORKSPACE-DESIGN-SYSTEM.md`; remaining local patches in its `PATCHES.md`. Gaps it found landed in Kernel as decision 0085 (segmented toggle, `--floating`, `text-overline`, color-scheme, dark-card tints, `Flag`). Label weight (#5) and field-text nudge (#6) moved into Kernel. Open: kernel-app still uses its own segmented CSS; `PageHeader` has no one-line size; the review half of the workflow is not defined.

### Token surface added since the Cargill fork (for reconciliation)

The Cargill copy forked around late August 2026 and its theme is updated separately. Token **names** are the contract: add freely; rename/remove only with a decision record. Every name added here is listed so the work side can diff names before merging values.

| Added | Kind | Decision |
|---|---|---|
| `--floating` / `--color-floating` (`bg-floating`) | color token | 0085 |
| `text-overline` | utility | 0085 |
| `color-scheme` on `:root` / `.dark` | base rule | 0085 |
| `data-surface="floating"` | attribute hook | 0085 |
| `ToggleGroup`/`Toggle` `variant="segmented"` | component variant | 0085 |
| `Flag` | icon | 0085 |
| `--neutral-warm-50…950` + `--color-neutral-warm-*` theme aliases | color ramp | 0087 / 0088 |
| `--map-ground` `--map-roads` `--map-water` `--map-barge` `--map-rail` `--map-cargill` `--map-adm` `--map-bunge` `--map-ldc` `--map-production` `--map-feed` `--map-refinery` `--map-port` + `--color-map-*` (`bg-map-*`) | map theme tokens | 0089 |
| `Map` | icon | 0088 |
| `--status-published` `--status-archived` `--status-accepted` + `--color-status-*`; `StatusBadge` statuses `published` `archived` `accepted` | status tokens | 0092 |

Renamed or removed: `--cream-*` → `--neutral-warm-*` (0087); UI surfaces moved to `--neutral-*`, neutral warm is map-only. `--status-onhold` and the `on_hold` status removed (0092). The work-side adoption order is in docs/handoff/kernel-app-since-the-fork.md.

## Backlog

**The canonical backlog is the GitHub Project board:**
<https://github.com/users/brendengreenwood/projects/1> (Area field:
DS Library / Portal / Studio / Infra). As of 2026-07-17 it carries all
tracked work — including the generative-UI arc (Counterparty → dynamic
registry → workspace presets → studio `defineObject` tool), the
decision-0029 legacy adaptations, and the consolidated tech-debt follow-ups
from the July object-centric restructure (PRs #51–56) and workspace-anatomy
(PR #57) runs. New follow-ups go on the board, not in this file.

The retired numbered backlog that previously lived here is preserved at
`docs/archive/2026-07-17-numbered-backlog.md`.

**A11y watch items** (from the completed 68/68 accessibility campaign —
disclosed, not blockers): Calendar day-grid buttons are 27×27px at 390px —
passes WCAG 2.5.8 AA (≥24px) but below the project 44px bar (dense grid;
decision-0007 extension not applicable). Slider's native range input reports
h=10px in the mobile audit, while the styled track/thumb remain the
functional target. Resizable handle keeps its vendored 1px focus ring
(visible both modes) instead of the 3px control ring.

## Experiments

- **Kernel v2 prototype** (decisions 0058 + 0068; formerly branch
  claude/kernel-insider-portal-fvqfq2, 2026-07-29): `kernel-app/` is a
  separate Vite app that consumes the design system **at source** (`@` alias
  -> `../packages/ui/src`, `resolve.dedupe` for react/react-dom/recharts)
  rather than forking it. It is a **maintained prototype surface, not a product surface** (decision 0068: it lives on main, built by CI) —
  it began as "Kernel Insider" (an internal product-insider portal), but none
  of that content survived and it is now a prototype of Kernel v2 itself. Its
  screens, copy and data do not define product behaviour and must not be cited
  as a spec. It pushes the DS toward a dark premium-analytics look through two
  layers only: a token override layer (`kernel-app/src/index.css` remaps the
  semantic role tokens onto DS **scale** tokens — `--background:
  var(--neutral-900)` etc.; `--chart-*` is left alone so charts keep the Kernel
  green ramp) and a modification layer (`kernel-app/src/v2-layer.css`, keyed
  off shadcn `data-slot` hooks plus `data-v2-*` markers; unlayered +
  `!important` so it beats Tailwind's utilities layer). No component is forked
  — delete the layer and stock Kernel renders. Pages: Overview (KPI cards +
  sparklines, a book-wide producer-activity feed, and a bottom strip of
  revenue trend / latest orders / cash position), Scenarios (folder tabs +
  object table whose rows expand into a producer-activity panel with a
  Since-Last-Update / All-Time underline nav and a row-level activity flag),
  Producers (ranked prospecting table whose row expander opens a nested
  open-bids inset with Accept/Reject), Settings (organization + notification
  preferences). Every collection in the app renders inside the same outlined
  `TableFrame`, and every panel heads with an `IconChip` + title/description;
  the shared furniture lives in `kernel-app/src/components/panels.tsx`.
  Elevation follows one plate ladder — page inset `2xl` > card `lg` > nested
  frame (none) — with an opaque `--border` edge and a 1px top lip at every
  level. Note for anyone tuning it: in dark the cast contributes almost
  nothing (a black shadow on the `--neutral-950` rail moves ~3 of 255 levels),
  so dark floats on edge contrast and gutter while light floats on the cast.
  Netlify serves the
  prototype for the branch via a branch-scoped `[context."…"]` block in
  `netlify.toml` (root `base`, installs both packages) so the deploy preview
  shows the prototype, not the portal — the branch name is historical and must
  stay verbatim, since the context block matches it literally; `main` still
  builds the portal (historical since decision 0068 — the app lives on main now; a main-side deploy context for it is deferred). Eight DS defects surfaced and were fixed upstream:
  `Table`'s `striped` selector was descendant-scoped (leaked into nested
  tables), `SidebarInset` lacked `min-w-0` (wide content pushed the page past
  the sidebar), `Button`'s optical icon padding never fired (it keyed off a
  `data-icon` attribute almost nothing set), Tabs applied hover styling to the
  active tab, light mode needed the pre-paint theme script, the elevation ramp
  had no dark-mode retune and a non-monotonic top rung (decision 0060), and the
  the `prefers-reduced-motion` guard zeroed animation/transition *durations* but
  not their **delays**, so a delayed transition still waited out its delay and
  snapped (contradicting decision 0018's "near-instant" intent), and the
  coarse-pointer hit extensions (decisions 0007 + 0009) omitted
  `select-trigger` — a compact select grew to 40px visibly but never got the
  `::after` extension that carries the effective target to 44px, because it is
  not a `[data-slot="button"]`. `mobile-audit` had flagged it for several
  rounds; the register had wrongly written it off as sanctioned. The same shape
  turned up again on **tabs** (2026-08-02, register 4.11): `tabs-trigger`
  appears in *no* list in the coarse-pointer block — neither growth nor
  extension — so a compact tab strip anywhere in the DS was a 40px target on
  touch, and 34.5px in the prototype, whose layer pins tab heights with an
  `!important` height. Fixed with `min-height: 2.75rem`, which is applied after
  `height` when the used value resolves and so lifts consumers who have pinned
  their own. Two instances now say the same thing: **that block is a list a new
  control has to be added to by hand, and nothing checks that it was.** Not merged to
  main — **`docs/v2-prototype-drift.md` is the full drift register**: how the
  prototype attaches to the DS, every token remapped (including the inverted
  dark elevation model and the 3.5x radius), every modification-layer rule, all
  seven DS source changes, and the prototype's own convention departures.
  **Decision 0056 (2026-08-02) reframed what that register is for**: the
  prototype is the design system's *forward track*, not a sandbox to be
  abandoned cleanly, and the register is the **promotion queue** back into the
  DS. It amends 0058's "fixes flow upstream, styling does not" — which had
  filed every token and pattern the prototype discovered as "styling," meaning
  it could never return. Entries now carry a promotion status (`promote` /
  `prototype-only` / `undecided`) rather than a merge-worthiness verdict.
  Ready to promote now: Part 4's bug fixes (4.3 `SidebarInset min-w-0`
  regardless of the prototype's fate). Cheapest next: the panel furniture
  (5.5) and rail collapse behaviour (5.8), both additive. The large open
  question is Part 2's token drift — that *is* the v2 look, so promoting it is
  a direction call for the DS, not a cherry-pick.

  **Current as of 2026-08-03**: 31 modification-layer rule groups, 17
  app-level entries, and a new **2.4** collecting the tokens the prototype
  *invented* (`--elev-*`, `--v2-*`, `--trough-*`) as opposed to the DS tokens
  it re-points — that table is the surface any promotion of the elevation
  ladder would have to adopt. A marker audit now cross-checks every
  `data-v2-*` in `v2-layer.css` against the register; it found eight
  undocumented before this pass. Newly triaged for promotion: 3.26 (the
  derived concentric corner, arithmetic the DS could own), 3.29 (cell-as-
  control, which belongs on `Table` if it survives), 3.24 (header chip, rides
  with the elevation ladder). 3.28's breathing panel edge is the one to be
  most sceptical of — a flourish with no second use, and animation in a design
  system is a commitment.

- **Parallel tracks keep colliding on numbers** (2026-08-03, was branch
  hygiene 2026-08-02): three separate instances, all now resolved.
  (1) **Decision numbers** — 0040 through 0043 each existed twice (prototype +
  main), coexisting since the merge in f87d311. Four, not the three counted
  earlier; 0043 was found only when the renumber went looking. Main published
  its four, so the prototype's four moved to **0058-0061** and each carries a
  `Renumbered from` line, which is what keeps the dated worklog's citations
  resolvable without rewriting history. Records minted after that continue from
  0062 (`feat/dsds-contract-tooling` holds 0057). (2) **Register rows** —
  reconciling with origin found both sides claiming 3.18, though it was the
  same rule renumbered on one side; the newcomer took the next free number
  because 3.21 cites 3.18 by number. (3) **Part 5 entries** — both tracks
  minted a 5.10 and a 5.11 while apart; the published numbers held and the
  local pair moved to 5.12/5.13.

  The rule that fell out of it: **a number already pushed is a citation**, so
  the side that has not published renumbers. Worth a cheap mechanism (a gate
  that fails on duplicate `N.M` headings) rather than a fourth manual
  reconciliation.

  The branch is reconciled with origin as of 2026-08-03 (merge 98e8765, all
  seven CI gates green) and its deploy preview renders again — the
  `window.scrollTo` fix below had been sitting unpushed while the preview was
  broken in current Chrome.

- **A browser release can break a passing build** (2026-08-02): Chrome 151
  made `window.scrollTo` return a scroll-completion Promise. A concise-arrow
  effect (`useEffect(() => window.scrollTo(0, 0), [deps])`) therefore hands
  React a Promise as its cleanup function, and the tree unmounts with
  `TypeError: destroy is not a function`. It blanked the prototype's dev
  server while `tsc`, `vite build` and every audit stayed green. Repo audited
  — all other `scrollTo`/`scrollIntoView` call sites use block bodies. The
  general hazard stands: an effect whose concise body calls a DOM method is
  one browser release from the same crash, and no gate we run catches it.

- **Definition files + studio define tools** (branch feat/ds-define-tool,
  2026-07-21, decision 0034): agent-authored tools are now **persistent** -
  the portal boots by loading public/definitions/manifest.json and
  registering every listed object/workspace JSON document
  (lib/objects/definitions-loader.ts: per-document failure isolation;
  SPA-redirect tolerance - non-OK/non-JSON/parse-failure resolve to zero
  definitions because netlify.toml serves HTML-with-200). The shipped
  manifest is empty, so default rendered state is unchanged (all five
  harnesses pass unmodified, hash-verified). Validation is single-sourced:
  kernel-portal/scripts/validate-definition.mjs (strip-types,
  cwd-independent) returns schema verdicts from the portal's own zod
  schemas; kernel-studio-server/src/lib/definitions.ts (node: builtins
  only, dependency-injected) spawns it via process.execPath and refuses
  to write an invalid document (throws with verdict errors - enforced by
  named vitest cases). Studio exposes read-composition-contract /
  validate-definition / write-definition tools plus a stateless toolsmith
  agent (contract order: read contract, draft, validate until ok, write
  object then workspace). Deterministic e2e proof (drive-defined-tool.mjs
  5/5): a library-book object + library-ops workspace written through the
  real module derive a working workspace surviving two reloads; cleanup
  restores the empty manifest. Deferred (decision 0034): live-LLM
  toolsmith evaluation (board item), definition edit/delete UX,
  multi-workspace switching UX.
- **Workspace presets as data** (branch feat/ds-workspace-presets,
  2026-07-19, decision 0032): workspace configurations are now
  **validated JSON** - workspacePresetSchema (zod) +
  parseWorkspacePreset in lib/objects/workspace-preset.ts. A preset
  declares rail modes (objectKey, navigator idiom, canvas view keys,
  default dock panels); /workspace-obj derives rail/navigator/canvas/
  dock entirely from preset data, with the current four modes
  expressed as the default preset JSON (pixel-parity: unmodified
  drive-workspace.mjs 9/9). Alien proof: the "Incident ops" preset
  loads from JSON at runtime and produces a working workspace with
  zero Incident-specific TSX (drive-preset-workspace.mjs 7/7).
  Icon keys resolve through a UI-layer railIconRegistry with a
  fallback glyph; row resolution (associations idiom -> registry rows,
  else demo dataset, else registry) is demo-host policy, not preset
  semantics. Generative-UI arc position: objects as data (0030) ->
  labels from model (0031) -> workspaces as data (0032) -> an agent
  can now emit a working tool as two JSON documents; the studio
  defineObject tool is next. Demo-button presets are session-scoped; persisted presets now come
  from definition files (entry above, decision 0034).
- **Status labels from the model** (branch feat/ds-status-labels,
  2026-07-18, decision 0031): status badge **text** is now model-driven -
  statusLabelFromModel/statusLabelForObject in status-map.ts, labels
  passed as children at all 7 object-layer StatusBadge call sites
  (status-badge.tsx itself untouched; it already supported children
  override). The alien-object finding is closed: an open Incident reads
  "Open", Settlement reads "Confirmed"/"Reversed". Fixture labels were
  not hand-tuned (models declare their own words; contract-active reads
  "Active"). **Open follow-up:** tone->color granularity - danger still
  colors via the cancelled variant (viz-slate), so "Open" renders in
  slate; board item filed (DS Library, Todo).
- **Dynamic objects + composition contract** (branch
  feat/ds-dynamic-objects, 2026-07-18): the object system is now
  **runtime-extensible** - objects arrive as JSON validated by
  objectModelSchema (zod), register via registerObject
  (lib/objects/registry.ts, subscriptions via useObjectRegistry() /
  useSyncExternalStore), and the Designs page derives the full suite
  (Collection/Record/Write/Query/Traversal) with zero object-specific
  TSX - proven by an Incident registered from a JSON string at runtime.
  Statuses derive generically from model-declared tones (single
  toneToStatus map in status-map.ts; A4 active->booked preserved,
  enforced by check-status-map.mjs). Rows without coords get
  deterministic djb2-derived coordinates. The composition rules are
  machine-readable: lib/objects/composition.ts manifest (6 primitives,
  4 regions, 9 doctrine rules) emitted to public/composition.json
  (decision 0030) - agents load the rules instead of re-deriving them.
  Registration is session-scoped for demo buttons; **persistence landed**
  with the definition-files loader + studio define tools (entry above,
  decision 0034). The trade-vocabulary finding below is now resolved by decision 0031
  (label-driven badges, entry above). Original finding: StatusBadge
  vocabulary is trade-shaped (booked/settled/cancelled) - foreign
  domains render semantically odd badge labels with correct tones;
  board item filed (label- or tone-driven badge variant).
- **Object-centric IA + workspace anatomy** (Objects/Aspects rail groups,
  2026-07-17): the object-centric restructure (decisions 0026-0028) merged
  to main - object pages (Shell, Workspace, Collection, Record, Write,
  Designs, Substrate) plus Aspects (Query, Traversal), generic _previews,
  and the shared status-map.ts rule. The /workspace-obj page is rebuilt
  on IDE anatomy - activity rail > navigator > canvas > dock - over a
  composable panel/view framework (objects/workspace/) and a deterministic
  60-contract demo dataset (dataset.ts, registry-separate). Decision 0029
  records the anatomy + composability doctrine and amends 0026 to
  build-first, **adapt**-later: legacy pattern/domain pages (Dashboard,
  Advanced filtering, Origination, Pricing, Modals) are source material to
  be absorbed into the object system, each as its own future plan.
- **Workspace shell** (`/workspace` route in kernel-portal, updated 2026-09-27):
  the full-bleed demo now consumes the canonical `PanelShell`, `PanelGroup`,
  and `PanelRegion` composition contract. The icon rail sits outside one
  8px bordered surface shell; the selected object's header lives inside the middle workspace region and owns its internal divider;
  context, canvas, and assistant are square connected regions separated by
  `PanelGroup`; responsive list/chat drawers use the floating geometry role.
  Rail switches areas (Origination/Pricing), list selection drives the
  canvas, and shared `Button`, `Input`, and `StatusBadge` controls carry the
  current control geometry. The route remains an experiment linked from the
  docs rail ("Workspace demo ↗") until it graduates to a canonical pattern.

- **Official DSDS interoperability** (decisions 0054-0055, in progress 2026-08-01):
  Kernel keeps its catalog and component-documentation schema canonical while
  generating schema-valid official DSDS artifacts. The versioned compatibility
  contract maps component/element to DSDS component and pattern/object/domain to
  DSDS pattern. Official identifiers use schema-valid slugs while canonical IDs,
  kinds, ownership, source paths, portal anchors, and relationships remain under
  `$extensions.com.kernel.catalog`. DSDS 0.15.2 is pinned under `vendor/dsds/`;
  root `dsds:generate`, `dsds:check`, `dsds:status`, and `dsds:update` commands
  generate deterministically, validate offline, report upstream state without
  mutation, and stage explicit reviewable upgrades.

## Full `@kernel/ui` Figma library integration (in progress 2026-09-27)

Segment 01 now establishes deterministic migration machinery for the 62 catalog-owned component entities: exact scope and family cohorts, generated code contracts, live component/layout/accessibility evidence, an evidence-driven integration ledger, rollback-aware transaction and family handoffs, and a 62-scenario portal runtime-proof matrix. Button, Input, and Sidebar pass the full live audit as DSDS-identified reusable families with semantic `radius/control` bindings, stable Components-page layout, and real non-detached instances in the Patterns-page Library Acceptance composition.

Live audits cross the repository/MCP process boundary through decision 0079's content-hashed agent-mediated handoff. Preliminary audits remain capture-only; only passing full completions may update committed evidence. Current package integration remains 3/62, with the remaining families intentionally deferred to Segments 02-06 and whole-library reconciliation to Segment 07.

Per decision 0080, contracts separate strict code-public fields (variant axes, public properties, `data-slot` anatomy) from reviewed Figma-only fields (`designStateAxes`, `figmaProperties`) authored in `docs/figma/component-contract-overrides.json`. The live audit compares real Figma property definitions, axes, `kernel.dsds`/`dataSlot` anatomy metadata, and required semantic token roles against the contract; the accessibility checklist is contract-derived and evidence-based, deferring accessible name/role proof to the portal runtime proof. Transaction rollback scopes created-node deletion to snapshot scope roots with exact reported/discovered agreement, snapshots Components-page section geometry for reflow rollback, and automatically restores evidence/layout bytes with a resumable restore handoff when a migration fails after full-audit persistence.

## Open questions

- **UI SDK follow-ups (decision 0098):** Should the rewrite live in its own repository rather than a branch? Should the Install page stop describing the shadcn CLI path, which yields Base UI components? Should Kernel Studio's design agent use UI SDK's agent bridge? Should accordion arrow-key navigation be restored locally?

- **`mobile-audit` measures comfort, not reachability** (2026-08-02). It checks
  overflow, clipping, sub-16px inputs and hit areas — and it reported 0/0/0/0
  throughout the period the prototype had *no navigation at all* below `md`
  (the only control that opens the sidebar sheet lives inside the sheet). The
  same failure would pass again tomorrow. The cheap version of the fix is an
  assertion that at 390px every audited page exposes at least one visible link
  to another route; the honest version has to say something about whether the
  chrome that owns navigation is reachable, which is harder to state generally.
  Open because the assertion's shape is undecided, not because it is unwanted.
- **Registry publishing home** (decision 0062, renumbered from 0053, 2026-07-30): live publish of
  `@kernel/ui` / `@kernel/definitions` is deferred until an external consumer
  exists. Blocked on the scope decision (GitHub Packages needs the `@kernel`
  scope to match the repo owner): create a `kernel` org, rescope to
  `@brendengreenwood/*`, or publish to npmjs.com. When decided: add
  `KERNEL_DS_PUBLISH_TOKEN` to the `release` environment and run the release
  workflow in publish mode.
- **Persona axis on domains** (raised 2026-08-01): tag domain (and probably
  pattern) entities with who they are for, e.g. `merchant`. It is the first
  tag axis that would not duplicate `kind` or `maturity` - today `entityTags`
  is exactly the kind names plus the maturity names, so the field carries no
  information. Not a relationship: `ds:relate` validates targets against the
  catalog and a persona is not an entity, `usedBy` already means the
  entity-to-entity reverse of `dependsOn`, and DSDS has no audience concept,
  so it would have to live under `$extensions.com.kernel.catalog` regardless.
  Shape if taken up: a closed `personas` union in `packages/catalog/src/taxonomy.ts`
  alongside the other axes, `ds:doctor` refusing personas on generic objects
  and components. Blocked on the vocabulary itself - nothing in the catalog,
  component docs, or the v2 prototype names a persona today. The modelling
  question to settle first: is `producer` a user of the app or only a subject
  the merchant looks at? If only a subject it does not belong in the union,
  and that is expensive to unwind once entities are tagged.

- **Level relations are missing from the vocabulary** (raised 2026-08-02):
  Kernel's `relationshipTypes` is `composedWith | dependsOn | usedBy |
  recommendedPatterns`; DSDS 0.15.2's canonical set is `depends-on | composes |
  part-of | alternative-to | replaces | extends`. Two of the missing four carry
  the level ladder: `part-of` is containment (an expandable row inside a domain's
  table) and `extends` is specialisation (a domain that is a specialised object).
  Both are flattened into `composedWith`/`dependsOn` in the catalog today - see
  the 2026-08-02 worklog entry for the four relations that are knowingly wrong.
  Taking it up means the `relationshipTypes` union, `ds:relate`, `ds:doctor`, and
  the DSDS export contract (v2 -> v3, per decision 0063's rule that changing the
  mapping is an architecture change), plus a decision record. Separate call in the
  same area: `usedBy` is a reverse relation, which DSDS says MUST NOT be
  hand-authored - it should probably be derived or dropped rather than carried
  into a wider vocabulary.
- **The prototype cannot own catalog entities** (raised 2026-08-02):
  `packageOwners` is `kernel-portal | @kernel/ui | @kernel/definitions`, and
  `kernel-app` is fenced as an unmanaged consumer (decision 0036). So the objects
  the v2 prototype has already extracted - `PageHeader`, `TableFrame`, the
  `panels.tsx` furniture - have nowhere to be registered, and its two real domain
  surfaces (the producers and scenarios tables) cannot be named at all. Decision
  0056 made the prototype the forward design track, which makes this the gap
  between the promotion queue and the catalog: promotion currently means moving an
  entry down a layer in prose, with no catalog entity on the far side until the
  code lands in the portal or a package.
