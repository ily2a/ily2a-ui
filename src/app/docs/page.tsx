import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/registry/button/button"
import { CodeBlock } from "@/components/docs/code-block"
import { Bullets, Code, DocPage, Lead, Section } from "@/components/docs/doc-page"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { DOCS_NAV, GITHUB_URL } from "@/constants/docs"

const DESCRIPTION =
  "React components from ily2a.net, rebuilt to drop into any shadcn app. The CLI copies the source into your project, so the code is yours to read and change."

export const metadata: Metadata = { title: "Introduction", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "what-you-get", title: "What you get" },
  { id: "how-it-works", title: "How it works" },
  { id: "components", title: "Components" },
  { id: "built-on", title: "Built on" },
  { id: "license", title: "License" },
]

const COMPONENT_NOTES: Record<string, string> = {
  Button: "Nine looks and a press that gives, plus back to top, booking, contact and copy buttons built on it.",
  Link: "Text links in three kinds, and a GitHub link with your year of contributions on hover.",
  Input: "A label that floats into a notch in the outline, and a password field that shows and hides.",
  Textarea: "The Input's floating label on a box that grows with what's typed.",
  Select: "The Input's outline, with a list that unrolls from it.",
  Checkbox: "A tick that draws itself, a mixed state, and groups.",
  "Radio group": "One choice out of a few, with a dot that pops in.",
  Switch: "A thumb that stretches, slides over and draws a tick.",
  Tabs: "A thumb that slides to the one you pick, across or down.",
  Accordion: "Rows that open to the height of what's in them.",
  "Dropdown menu": "Grows out of its button: icons, shortcuts, submenus, settings.",
  Toast: "Saved, sent, failed: the copy button's tick and ring, on a message.",
  "Floating nav": "A glass bar that slides up and marks the section on screen.",
  "Password page": "A lock that shakes when it's wrong and turns into a tick when it's right.",
  Card: "A frosted card with a glow that follows the mouse, and a project card that blurs into its text.",
  "Device frame": "A phone or browser window around a live screen, with a switch and full screen.",
  "Table of contents": "Marks the section being read and glides to the one you click.",
  "Smooth cursor": "A glass square on a spring that opens into a label.",
}

const components = DOCS_NAV.find((group) => group.title === "Components")?.items ?? []

export default function IntroductionPage() {
  return (
    <DocPage
      group="Getting started"
      title="Introduction"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={
        <div className="flex flex-wrap gap-2 pt-2">
          <Button render={<Link href="/docs/installation" />}>Get started</Button>
          {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- Button fills the link with its children */}
          <Button variant="glass" render={<a href={GITHUB_URL} />}>View on GitHub</Button>
        </div>
      }
    >
      <Section id="what-you-get" title="What you get">
        <Bullets>
          <li>The components ily2a.net is built from, with their motion: presses, lifts, spotlights.</li>
          <li>Keyboard, focus and screen reader support from UI SDK, tested against the WAI-ARIA patterns.</li>
          <li>Your colours, not ours. Every component reads your shadcn theme, light and dark.</li>
          <li>Source you own. Nothing to update behind your back, no package to lock you in.</li>
        </Bullets>
      </Section>

      <Section id="how-it-works" title="How it works">
        <Lead>
          ily2a/ui is a shadcn registry. The shadcn CLI fetches a component, copies its file into{" "}
          <Code>components/ily2a</Code>, installs what it needs and adds its theme variables to your CSS.
        </Lead>
        <CodeBlock code="npx shadcn add @ily2a/button" lang="bash" label="Terminal" />
        <Lead>
          From then on it&apos;s your file. Change it like any other component in your app.
        </Lead>
      </Section>

      <Section id="components" title="Components">
        <ul className="grid grid-cols-1 gap-3 tab:grid-cols-2">
          {components.map(({ title, href }) => (
            <li key={title} className="tab:first:nth-last-[odd]:col-span-2">
              <Link
                href={href}
                className="flex h-full flex-col gap-2 rounded-card border border-glass-border bg-glass-bg p-6 transition-colors mouse:hover:border-border-hover"
              >
                <span className="heading-article">{title}</span>
                <span className="text-meta font-normal leading-150 text-muted-foreground">{COMPONENT_NOTES[title]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="built-on" title="Built on">
        <Bullets>
          <li><span className="text-foreground">UI SDK</span> for behaviour: keyboard, focus, dismissal, ARIA.</li>
          <li><span className="text-foreground">Motion</span> for animation.</li>
          <li><span className="text-foreground">Tailwind CSS 4</span> for styling, through your theme&apos;s variables.</li>
          <li><span className="text-foreground">The shadcn CLI</span> to install. No CLI of our own, no npm package.</li>
        </Bullets>
      </Section>

      <Section id="license" title="License">
        <Lead>MIT. Use the components in anything, commercial work included.</Lead>
      </Section>
    </DocPage>
  )
}
