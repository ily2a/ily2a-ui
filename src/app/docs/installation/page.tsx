import type { Metadata } from "next"
import Link from "next/link"
import { CodeBlock } from "@/components/docs/code-block"
import { Bullets, Code, DocPage, Lead, Section, Step, Steps } from "@/components/docs/doc-page"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { TextLink } from "@/registry/text-link/text-link"
import { REGISTRY_URL } from "@/constants/site"
import { SWIFT_COMPONENTS, swiftInstall } from "@/lib/swift"

const DESCRIPTION = "Point the shadcn CLI at the @ily2a registry once, then add components by name."

export const metadata: Metadata = { title: "Installation", description: DESCRIPTION }

const SECTIONS: TocItem[] = [
  { id: "requirements", title: "Requirements" },
  { id: "setup", title: "Setup" },
  { id: "without-the-namespace", title: "Without the namespace" },
  { id: "swiftui", title: "SwiftUI" },
  { id: "updating", title: "Updating" },
]

const CODE = {
  init: "npx shadcn@latest init",
  registry: `{
  "registries": {
    "@ily2a": "${REGISTRY_URL}/{name}.json"
  }
}`,
  add: "npx shadcn add @ily2a/button",
  use: `import { Button } from "@/components/ily2a/button"

export default function Page() {
  return <Button>Get started</Button>
}`,
  swift: `import SwiftUI

struct ContentView: View {
    var body: some View {
        Button("Get started") { print("Hello") }
            .buttonStyle(.ily2a)
    }
}`,
  url: `npx shadcn add ${REGISTRY_URL}/button.json`,
}

export default function InstallationPage() {
  return (
    <DocPage
      group="Getting started"
      title="Installation"
      description={DESCRIPTION}
      sections={SECTIONS}
      intro={
        <Lead>
          Using a coding agent? <TextLink variant="content" render={<Link href="/docs/agents" />}>It can do this for you</TextLink>.
        </Lead>
      }
    >
      <Section id="requirements" title="Requirements">
        <Bullets>
          <li>React 19.</li>
          <li>Tailwind CSS 4.</li>
          <li>A shadcn setup: a <Code>components.json</Code> and the theme variables it writes. Tested with Next.js.</li>
        </Bullets>
      </Section>

      <Section id="setup" title="Setup">
        <Steps>
          <Step n={1} title="Set up shadcn">
            <Lead>Skip this if your app already has a components.json.</Lead>
            <CodeBlock code={CODE.init} lang="bash" label="Terminal" />
          </Step>
          <Step n={2} title="Add the registry">
            <Lead>Add the @ily2a namespace to components.json, next to what&apos;s already there.</Lead>
            <CodeBlock code={CODE.registry} lang="json" label="components.json" />
          </Step>
          <Step n={3} title="Add a component">
            <Lead>
              The CLI copies it to <Code>components/ily2a</Code>, beside your own <Code>components/ui</Code>, installs
              its packages and adds its theme variables to your CSS.
            </Lead>
            <CodeBlock code={CODE.add} lang="bash" label="Terminal" />
          </Step>
          <Step n={4} title="Use it">
            <CodeBlock code={CODE.use} lang="tsx" label="app/page.tsx" />
          </Step>
        </Steps>
        <Lead>
          Some components that open over the page, like dialogs and popovers, need one more line in your CSS. Their
          pages say so.
        </Lead>
      </Section>

      <Section id="without-the-namespace" title="Without the namespace">
        <Lead>Skip step 2 and pass the component&apos;s URL instead.</Lead>
        <CodeBlock code={CODE.url} lang="bash" label="Terminal" />
        <Lead>
          Components built on the Button (back to top, booking, contact and copy buttons) bring it along through the
          @ily2a namespace, so add step 2 for those.
        </Lead>
      </Section>

      <Section id="swiftui" title="SwiftUI">
        <Lead>
          {SWIFT_COMPONENTS.length} components also come for iPhone and iPad, in SwiftUI. Pick SwiftUI at the top of the
          menu to see only those. They need iOS 27, and Node on your Mac to run the command. There&apos;s no
          components.json to set up, and no Swift package.
        </Lead>
        <Lead>In Terminal, go to the folder that holds your app&apos;s Swift files, and add one by its address.</Lead>
        <CodeBlock code={swiftInstall("swift-button")} lang="bash" label="Terminal" />
        <Lead>
          The files land in <Code>Ily2a</Code>, in that folder. A project made with Xcode 16 or later picks them up by
          itself. In an older one, add them to your target.
        </Lead>
        <CodeBlock code={CODE.swift} lang="swift" label="ContentView.swift" />
      </Section>

      <Section id="updating" title="Updating">
        <Lead>
          Run the add command again. The CLI asks before it overwrites your copy, so keep your changes somewhere you
          can diff them, like git.
        </Lead>
        <Lead>
          The <TextLink variant="content" render={<Link href="/docs/changelog" />}>Changelog</TextLink> says what
          changed, and what to edit when a change breaks something.
        </Lead>
      </Section>
    </DocPage>
  )
}
