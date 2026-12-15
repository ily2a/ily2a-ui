import type { Metadata } from "next"
import { Button } from "@/registry/button/button"
import { CodeBlock } from "@/components/docs/code-block"
import { Cell, Preview } from "@/components/docs/preview"
import { PropsTable, type PropRow } from "@/components/docs/props-table"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { ArrowUpIcon, CloseIcon, MenuIcon } from "@/components/docs/icons"
import { REGISTRY_URL } from "@/constants/site"
import { ButtonFamily, FAMILY_SECTIONS } from "./family"

const DESCRIPTION =
  "ily2a.net's button: a press that gives, a lift on hover and a light that follows the cursor. Built on UI SDK and Motion, coloured by your app's theme. Below it, the buttons built on it: back to top, booking, contact and copy."

export const metadata: Metadata = { title: "Button", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "usage", title: "Usage" },
  { id: "examples", title: "Examples" },
  { id: "api-reference", title: "API reference" },
  { id: "theming", title: "Theming" },
  { id: "accessibility", title: "Accessibility" },
  ...FAMILY_SECTIONS,
]

const PROPS: PropRow[] = [
  { name: "variant", type: '"primary" | "dark" | "cta" | "glass" | "surface" | "back-to-top" | "sweep" | "ghost" | "close"', default: '"primary"', description: "The look." },
  { name: "size", type: '"pill" | "icon" | "nav" | "full"', default: '"pill"', description: "All 44px tall. icon is square, nav is 104px wide for a navbar, full spans its container." },
  { name: "press", type: '"scale" | "lift" | "none"', default: "per variant", description: "How it moves on hover and press." },
  { name: "spotlight", type: "boolean", default: "false", description: "A light that follows the cursor." },
  { name: "render", type: "ReactElement", default: "<button>", description: "The element it renders as, like a link." },
  { name: "children", type: "ReactNode | (state) => ReactNode", default: "–", description: "An icon drawn in currentColor follows the state colour. In a client component, a function gets { state, color, transition }." },
]

const CODE = {
  registry: `"registries": {\n  "@ily2a": "${REGISTRY_URL}/{name}.json"\n}`,
  install: "npx shadcn add @ily2a/button",
  usage: `import { Button } from "@/components/ily2a/button"

export default function Page() {
  return <Button onClick={() => alert("Hi")}>Get started</Button>
}`,
  hero: `<Button>Get started</Button>
<Button variant="glass">Read the docs</Button>
<Button variant="cta">Book a call</Button>
<Button variant="dark">View all projects</Button>`,
  variants: `<Button>Primary</Button>
<Button variant="dark">Dark</Button>
<Button variant="cta">CTA</Button>
<Button variant="glass">Glass</Button>
<Button variant="surface">Surface</Button>
<Button variant="back-to-top" size="icon" aria-label="Back to top">
  <ArrowUpIcon />
</Button>
<Button variant="sweep">Sweep</Button>
<Button variant="ghost" size="icon" aria-label="Menu">
  <MenuIcon />
</Button>
<Button variant="close" size="icon" aria-label="Close">
  <CloseIcon />
</Button>`,
  press: `<Button press="scale">Scale</Button>
<Button variant="cta" press="lift">Lift</Button>
<Button variant="surface" press="none">None</Button>`,
  spotlight: `<Button variant="dark" spotlight>View all projects</Button>`,
  link: `<Button variant="dark" render={<a href="/work" />}>
  View all projects
</Button>`,
  theme: `:root {
  --cta-1: var(--accent);
  --cta-2: var(--primary);
}`,
}

export default function ButtonPage() {
  return (
    <DocPage
      group="Components"
      title="Button"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={
        <ul className="flex flex-wrap gap-1.5 pt-1" aria-label="Built with">
          {["UI SDK", "Motion 15", "shadcn registry"].map((tag) => (
            <li key={tag} className="rounded-chip border border-tag-border px-3 py-1.25 text-tag">{tag}</li>
          ))}
        </ul>
      }
    >
        <Preview label="Button preview" className="min-h-70" code={<CodeBlock code={CODE.hero} lang="tsx" label="page.tsx" />}>
          <Button>Get started</Button>
          <Button variant="glass">Read the docs</Button>
          <Button variant="cta">Book a call</Button>
          <Button variant="dark">View all projects</Button>
        </Preview>

        <Section id="installation" title="Installation">
          <Lead>Add the @ily2a registry to your components.json once. Every component installs the same way after that.</Lead>
          <CodeBlock code={CODE.registry} lang="json" label="components.json" />
          <Lead>
            Then add the button. It lands in components/ily2a/button.tsx, beside your own components/ui, and installs
            Motion and UI SDK for you.
          </Lead>
          <CodeBlock code={CODE.install} lang="bash" label="Terminal" />
        </Section>

        <Section id="usage" title="Usage">
          <CodeBlock code={CODE.usage} lang="tsx" label="app/page.tsx" />
        </Section>

        <Section id="examples" title="Examples">
          <Subsection title="Variants" lead="Nine looks. sweep slides its gradient under the label on a mouse hover. ghost and close also hand their colour to the icon inside, per state.">
            <Preview label="Variants example" code={<CodeBlock code={CODE.variants} lang="tsx" label="variants.tsx" />}>
              <div className="flex flex-wrap items-start justify-center gap-4">
                <Cell label="primary"><Button>Primary</Button></Cell>
                <Cell label="dark"><Button variant="dark">Dark</Button></Cell>
                <Cell label="cta"><Button variant="cta">CTA</Button></Cell>
                <Cell label="glass"><Button variant="glass">Glass</Button></Cell>
                <Cell label="surface"><Button variant="surface">Surface</Button></Cell>
                <Cell label="back-to-top">
                  <Button variant="back-to-top" size="icon" aria-label="Back to top">
                    <ArrowUpIcon />
                  </Button>
                </Cell>
                <Cell label="sweep"><Button variant="sweep">Sweep</Button></Cell>
                <Cell label="ghost">
                  <Button variant="ghost" size="icon" aria-label="Menu">
                    <MenuIcon />
                  </Button>
                </Cell>
                <Cell label="close">
                  <Button variant="close" size="icon" aria-label="Close">
                    <CloseIcon />
                  </Button>
                </Cell>
              </div>
            </Preview>
          </Subsection>

          <Subsection
            title="Press"
            lead="scale shrinks to 0.97 while held. lift rises 1px on hover and settles on press; on touch it scales instead. Each variant has a default, and press overrides it."
          >
            <Preview label="Press example" code={<CodeBlock code={CODE.press} lang="tsx" label="press.tsx" />}>
              <div className="flex flex-wrap items-start justify-center gap-6">
                <Cell label='press="scale"'><Button press="scale">Scale</Button></Cell>
                <Cell label='press="lift"'><Button variant="cta" press="lift">Lift</Button></Cell>
                <Cell label='press="none"'><Button variant="surface" press="none">None</Button></Cell>
              </div>
            </Preview>
          </Subsection>

          <Subsection title="Spotlight" lead="A soft light that follows the cursor across the button. Off by default; it shows with a mouse or trackpad.">
            <Preview label="Spotlight example" code={<CodeBlock code={CODE.spotlight} lang="tsx" label="spotlight.tsx" />}>
              <Button variant="dark" spotlight>View all projects</Button>
            </Preview>
          </Subsection>

          <Subsection title="As a link" lead="Pass an element to render and the button becomes it, keeping the look and the motion.">
            <Preview label="Link example" code={<CodeBlock code={CODE.link} lang="tsx" label="link.tsx" />}>
              {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- Button fills the link with its children */}
              <Button variant="dark" render={<a href="#examples" />}>View all projects</Button>
            </Preview>
          </Subsection>
        </Section>

        <Section id="api-reference" title="API reference">
          <Lead>Also takes every UI SDK Button prop (disabled, pending, onClick…) and Motion props (whileHover, transition…).</Lead>
          <PropsTable rows={PROPS} />
        </Section>

        <Section id="theming" title="Theming">
          <Lead>
            It reads your shadcn theme: primary, card, foreground, ring and your --radius. The roles shadcn has no name
            for (spotlight, glass-border, cta-1, close-button…) install into your :root with defaults mixed from
            --primary. Override any of them there.
          </Lead>
          <CodeBlock code={CODE.theme} lang="css" label="globals.css" />
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className="flex list-disc flex-col gap-2 pl-5 text-md text-muted-foreground marker:text-muted-foreground">
            <li>A native &lt;button&gt;: Enter and Space press it, and it joins the tab order.</li>
            <li>The focus ring uses your --ring colour, on keyboard focus only.</li>
            <li>pending sets aria-busy and keeps the button focusable.</li>
            <li>Icon-only buttons (size=&quot;icon&quot;, ghost, close) need an aria-label.</li>
          </ul>
        </Section>

        <ButtonFamily />
    </DocPage>
  )
}
