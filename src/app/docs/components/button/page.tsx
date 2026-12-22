import type { Metadata } from "next"
import { Button } from "@/registry/button/button"
import { AgentPrompt } from "@/components/docs/agent-prompt"
import { CodeBlock } from "@/components/docs/code-block"
import { Cell, Preview } from "@/components/docs/preview"
import { PropsTable, type PropRow } from "@/components/docs/props-table"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { ArrowUpIcon, CloseIcon, MenuIcon } from "@/components/docs/icons"
import { REGISTRY_URL } from "@/constants/site"
import { ButtonFamily, FAMILY_SECTIONS } from "./family"
import { SaveDemo } from "./save-demo"
import { ButtonStates } from "./states"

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
  { name: "variant", type: '"primary" | "dark" | "cta" | "glass" | "surface" | "destructive" | "back-to-top" | "sweep" | "ghost" | "close"', default: '"primary"', description: "The look." },
  { name: "size", type: '"sm" | "default" | "lg" | "icon-sm" | "icon" | "icon-lg"', default: '"default"', description: "36, 44 or 56px tall. The icon sizes are square. Pass className=\"w-full\" to span the container." },
  { name: "loading", type: "boolean", default: "false", description: "Presses do nothing, and once it has taken 300ms a spinner takes the label's place, for at least 500ms. Return a promise from onClick and it does this by itself." },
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
<Button variant="destructive">Destructive</Button>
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
  states: `<Button>Save</Button>
<Button disabled>Save</Button>
<Button loading>Save</Button>`,
  sizes: `<Button size="sm">Small</Button>
<Button>Default</Button>
<Button size="lg">Large</Button>

<Button variant="ghost" size="icon-sm" aria-label="Menu"><MenuIcon /></Button>
<Button variant="ghost" size="icon" aria-label="Menu"><MenuIcon /></Button>
<Button variant="ghost" size="icon-lg" aria-label="Menu"><MenuIcon /></Button>

<Button className="w-full">As wide as its container</Button>`,
  loading: `<Button onClick={async () => { await save() }} pendingAnnouncement="Saving">
  Save
</Button>

// In a form, hold it yourself:
<Button type="submit" loading={sending}>Send</Button>`,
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
        <ul role="list" className="flex flex-wrap gap-1.5 pt-1" aria-label="Built with">
          {["UI SDK", "Motion 15", "shadcn registry"].map((tag) => (
            <li key={tag} className="rounded-chip border border-tag-border px-3 py-1.25 text-tag">{tag}</li>
          ))}
        </ul>
      }
    >
        <Preview label="Button preview" className="min-h-70" code={<CodeBlock code={CODE.hero} lang="tsx" label="page.tsx" />} agents={<AgentPrompt name="button" usage={CODE.usage} />}>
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
          <Lead>To join a few of them into one control, use the Button group. For a choice that stays on, use the Toggle.</Lead>
        </Section>

        <Section id="examples" title="Examples">
          <Subsection title="Variants" lead="Ten looks, each a fill. destructive is for the press that can't be undone. sweep slides its gradient under the label on a mouse hover. ghost and close also hand their colour to the icon inside, per state. A lit edge on hover or a ripple from the press isn't a fill, so the Contact button below draws them.">
            <Preview label="Variants example" code={<CodeBlock code={CODE.variants} lang="tsx" label="variants.tsx" />}>
              <div className="flex flex-wrap items-start justify-center gap-4">
                <Cell label="primary"><Button>Primary</Button></Cell>
                <Cell label="dark"><Button variant="dark">Dark</Button></Cell>
                <Cell label="cta"><Button variant="cta">CTA</Button></Cell>
                <Cell label="glass"><Button variant="glass">Glass</Button></Cell>
                <Cell label="surface"><Button variant="surface">Surface</Button></Cell>
                <Cell label="destructive"><Button variant="destructive">Destructive</Button></Cell>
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

          <Subsection title="States" lead="Every look in every state. The default column is live, so hover, hold and tab through it; the others are held still.">
            <Preview label="States example" className="px-3" code={<CodeBlock code={CODE.states} lang="tsx" label="states.tsx" />}>
              <ButtonStates />
            </Preview>
          </Subsection>

          <Subsection title="Sizes" lead="The size is the height: 36, 44 or 56px, the same three as the Search bar. 56 lines up with the text fields. The width is the label's, or the container's with w-full.">
            <Preview label="Sizes example" code={<CodeBlock code={CODE.sizes} lang="tsx" label="sizes.tsx" />}>
              <div className="flex w-full max-w-90 flex-col gap-6">
                <div className="flex flex-wrap items-end justify-center gap-4">
                  <Cell label="sm, 36px"><Button size="sm">Small</Button></Cell>
                  <Cell label="default, 44px"><Button>Default</Button></Cell>
                  <Cell label="lg, 56px"><Button size="lg">Large</Button></Cell>
                </div>
                <div className="flex flex-wrap items-end justify-center gap-4">
                  <Cell label="icon-sm"><Button variant="close" size="icon-sm" aria-label="Close, small"><CloseIcon /></Button></Cell>
                  <Cell label="icon"><Button variant="close" size="icon" aria-label="Close"><CloseIcon /></Button></Cell>
                  <Cell label="icon-lg"><Button variant="close" size="icon-lg" aria-label="Close, large"><CloseIcon /></Button></Cell>
                </div>
                <Button className="w-full">As wide as its container</Button>
              </div>
            </Preview>
          </Subsection>

          <Subsection title="Loading" lead="Return a promise from onClick and the button waits for it: a second press does nothing, and if it takes more than 300ms a spinner takes the label's place at the same width, for at least 500ms so it never flashes. For a form, pass loading.">
            <Preview label="Loading example" code={<CodeBlock code={CODE.loading} lang="tsx" label="save.tsx" />}>
              <SaveDemo />
            </Preview>
          </Subsection>

          <Subsection
            title="Press"
            lead="scale shrinks to 0.97 while held, from Enter and Space too. lift rises 1px on hover and settles on press; on touch it scales instead. Each variant has a default, and press overrides it."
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
          <Lead>Also takes every UI SDK Button prop (disabled, pendingAnnouncement, onClick…) and Motion props (whileHover, transition…).</Lead>
          <PropsTable rows={PROPS} />
        </Section>

        <Section id="theming" title="Theming">
          <Lead>
            It reads your shadcn theme: primary, card, foreground, ring and your --radius. The roles shadcn has no name
            for (primary-hover, on-destructive, glass-border, cta-1…) install into your :root with defaults mixed from
            --primary. Override any of them there.
          </Lead>
          <CodeBlock code={CODE.theme} lang="css" label="globals.css" />
        </Section>

        <Section id="accessibility" title="Accessibility">
          <ul className="flex list-disc flex-col gap-2 pl-5 text-md text-muted-foreground marker:text-muted-foreground">
            <li>A native &lt;button&gt;: Enter and Space press it, and it joins the tab order.</li>
            <li>The focus ring uses your --ring colour, on keyboard focus only.</li>
            <li>While it loads it sets aria-busy, keeps its name and the focus, and says so after a second when onClick returned the promise.</li>
            <li>Icon-only buttons need an aria-label.</li>
          </ul>
        </Section>

        <ButtonFamily />
    </DocPage>
  )
}
