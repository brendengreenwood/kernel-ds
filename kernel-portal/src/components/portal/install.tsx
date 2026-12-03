"use client"

import indexCss from "@kernel/ui/styles.css?raw"
import { CodeBlock } from "@kernel/ui"
import { Section } from "./section"
import { typeStyles } from "@/lib/type-styles"
import { cn } from "@kernel/ui/utils"

const setup = `# React 19 + Tailwind v4 (Vite shown; any bundler works)
npm create vite@latest my-app -- --template react-ts
npm install tailwindcss @tailwindcss/vite`

const add = `# @kernel/ui is private while it is productionized: inside this repo it is a
# workspace package, consumed as a file dependency.
npm install ../packages/ui react-hook-form`

const tokens = `/* index.css — the whole Kernel layer in one import:
   Tailwind, the token scales, the @theme maps and the touch rules.
   Native system fonts only; no web-font links. */
@import "@kernel/ui/styles.css";`

const icons = `// Components come from the package root; icons are MDI behind
// lucide-style names (decision 0019) — never import lucide-react.
import { Button, Dialog, DialogContent, DialogTrigger } from "@kernel/ui"
import { Search, ChevronRight } from "@kernel/ui/icon"`

const usage = `<Button>Book load</Button>                        {/* --primary + --control-h */}

<div className="bg-card text-card-foreground border rounded-lg" />

<span className="text-[color:var(--status-settled)]">Settled</span>
<span className="text-[color:var(--commodity-corn)]">Corn</span>

<div className="transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)]" />`

export function InstallSection() {
  return (
    <Section
      id="install"
      eyebrow="Get started"
      title="Install & usage"
      lead="Kernel ships as one package: @kernel/ui carries the components, the token layer and the icon shim. Components run on UI SDK behaviours (decision 0098), icons are MDI, fonts are native. Install the package, import one stylesheet, and build from its exports."
    >
      <div className="space-y-6">
        <div>
          <h4 className={cn("mb-3", typeStyles.overline)}>
            1 · Start from a React 19 + Tailwind v4 project
          </h4>
          <CodeBlock lang="terminal" code={setup} />
        </div>
        <div>
          <h4 className={cn("mb-3", typeStyles.overline)}>
            2 · Add @kernel/ui
          </h4>
          <CodeBlock lang="terminal" code={add} />
          <p className="mt-3 max-w-[68ch] text-[13.5px] leading-relaxed text-muted-foreground">
            The package brings its own behaviour layer (
            <span className="font-mono text-foreground">@ui-sdk/react</span>). Don't add components
            with the shadcn CLI: it generates Base UI or Radix versions that take the Kernel theme
            but not Kernel's variants, slots or behaviour.
          </p>
        </div>
        <div>
          <h4 className={cn("mb-3", typeStyles.overline)}>
            3 · Import the stylesheet and the components
          </h4>
          <CodeBlock lang="index.css" code={tokens} />
          <div className="mt-3">
            <CodeBlock lang="tsx" code={icons} />
          </div>
        </div>
        <div>
          <h4 className={cn("mb-3", typeStyles.overline)}>
            4 · Use tokens by semantic name
          </h4>
          <CodeBlock lang="tsx" code={usage} />
        </div>
        <div>
          <h4 className={cn("mb-3", typeStyles.overline)}>
            5 · Complete token reference
          </h4>
          <p className="mb-3 max-w-[68ch] text-[13.5px] leading-relaxed text-muted-foreground">
            The entire Kernel token layer, rendered live from{" "}
            <span className="font-mono text-foreground">@kernel/ui/styles.css</span> — scales, role tokens,
            statuses, commodities, viz series, control heights, motion, and the{" "}
            <span className="font-mono text-foreground">@theme inline</span> maps that expose every
            token as a Tailwind utility. The import in step 3 brings all of it; the <span className="font-mono text-foreground">.dark</span>{" "}
            block carries the mode overrides.
          </p>
          <CodeBlock lang="@kernel/ui/styles.css" code={indexCss.trim()} scroll />
        </div>
      </div>
    </Section>
  )
}
