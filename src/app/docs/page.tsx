import type { Metadata } from "next"
import Link from "next/link"
import { Button } from "@/registry/button/button"
import { CodeBlock } from "@/components/docs/code-block"
import { ComponentCards } from "@/components/docs/component-cards"
import { Bullets, Code, DocPage, Lead, Section } from "@/components/docs/doc-page"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { GITHUB_URL } from "@/constants/docs"

const DESCRIPTION =
  "Components from ily2a.net, for React and SwiftUI. The shadcn CLI copies the source into your project, so the code is yours to read and change."

export const metadata: Metadata = { title: "Introduction", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "what-you-get", title: "What you get" },
  { id: "how-it-works", title: "How it works" },
  { id: "components", title: "Components" },
  { id: "built-on", title: "Built on" },
  { id: "license", title: "License" },
]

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
          <li>Your colours, not ours. Every component reads your shadcn theme, or your Ily2aTheme in SwiftUI, light and dark.</li>
          <li>SwiftUI versions of many of them, and a few made only for iPhone and iPad. Pick SwiftUI at the top of the menu.</li>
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
        <ComponentCards />
      </Section>

      <Section id="built-on" title="Built on">
        <Bullets>
          <li><span className="text-foreground">UI SDK</span> for behaviour on the web: keyboard, focus, dismissal, ARIA.</li>
          <li><span className="text-foreground">Motion</span> for animation on the web.</li>
          <li><span className="text-foreground">Tailwind CSS 4</span> for styling on the web, through your theme&apos;s variables.</li>
          <li><span className="text-foreground">SwiftUI</span> for all of it on iOS, with Apple&apos;s own frameworks and nothing else.</li>
          <li><span className="text-foreground">The shadcn CLI</span> to install. No CLI of our own, no npm package.</li>
        </Bullets>
      </Section>

      <Section id="license" title="License">
        <Lead>MIT. Use the components in anything, commercial work included.</Lead>
      </Section>
    </DocPage>
  )
}
