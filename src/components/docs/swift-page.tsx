import type { ReactNode } from "react"
import { Clip } from "@/components/docs/clip"
import { CodeBlock } from "@/components/docs/code-block"
import { Tags } from "@/components/docs/component-page"
import { Bullets, Code, DocPage, Lead, Section } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { PropsTable, type PropRow } from "@/components/docs/props-table"
import { swiftHref } from "@/constants/swift"
import { swiftFiles, swiftInstall, swiftPrompt } from "@/lib/swift"
import { TextLink } from "@/registry/text-link/text-link"

interface SwiftPageProps {
  /** The item in swift/registry.json. */
  item: string
  /** The web page's address. */
  web: string
  title: string
  description: string
  /** The recording, what it shows, and the code that makes what's in it. */
  clip: { name: string; label: string; width: number; height: number }
  clipCode: string
  usage: string
  /** Subsections. */
  examples?: ReactNode
  props: PropRow[]
  propsLead?: ReactNode
  /** What isn't as on the web, as <li>. */
  differences: ReactNode
  a11y: ReactNode
}

/** A component's SwiftUI page: the same parts for each, so only what's its own is written there. */
export function SwiftPage({ item, web, title, description, clip, clipCode, usage, examples, props, propsLead, differences, a11y }: SwiftPageProps) {
  const files = swiftFiles(item)
  return (
    <DocPage
      group="Components"
      title={title}
      description={description}
      href={swiftHref(web)}
      sections={[
        { id: "installation", title: "Installation" },
        { id: "usage", title: "Usage" },
        ...(examples ? [{ id: "examples", title: "Examples" }] : []),
        { id: "api-reference", title: "API reference" },
        { id: "differences", title: "Different from the web" },
        { id: "accessibility", title: "Accessibility" },
      ]}
      intro={<Tags tags={["SwiftUI", "iOS 27", "shadcn registry"]} />}
    >
      <Preview
        label={`${title} preview`}
        className="bg-background px-4 pt-8 pb-2"
        code={<CodeBlock code={clipCode} lang="swift" label="Example.swift" />}
        agents={<CodeBlock code={swiftPrompt(item, usage, swiftHref(web))} lang="text" label="Prompt" copyLabel="Copy for agents" />}
      >
        <Clip {...clip} />
      </Preview>

      <Section id="installation" title="Installation">
        <Lead>
          In Terminal, go to the folder that holds your app&apos;s Swift files, and run this. You need Node for it, and
          nothing else: no package is added to your app, and the code is yours to change.
        </Lead>
        <CodeBlock code={swiftInstall(item)} lang="bash" label="Terminal" />
        <Lead>
          It adds these files. A project made with Xcode 16 or later picks them up by itself; in an older one, add them
          to your target. Without Node, copy them from GitHub:
        </Lead>
        <Bullets>
          {files.map((file) => (
            <li key={file.name}>
              {/* eslint-disable-next-line jsx-a11y/anchor-has-content -- TextLink fills the link with its children */}
              <TextLink variant="content" render={<a href={file.href} />}>{file.name}</TextLink>
            </li>
          ))}
        </Bullets>
      </Section>

      <Section id="usage" title="Usage">
        <CodeBlock code={usage} lang="swift" label="ContentView.swift" />
      </Section>

      {examples && <Section id="examples" title="Examples">{examples}</Section>}

      <Section id="api-reference" title="API reference">
        {propsLead && <Lead>{propsLead}</Lead>}
        <PropsTable rows={props} />
        {files.some((file) => file.name.endsWith("Theme.swift")) && (
          <Lead>
            The colours and the corners are in <Code>Theme.swift</Code>. Set <Code>.ily2aTheme(…)</Code> once, on your
            app&apos;s first view, and every component follows.
          </Lead>
        )}
      </Section>

      <Section id="differences" title="Different from the web">
        <Bullets>{differences}</Bullets>
      </Section>

      <Section id="accessibility" title="Accessibility">
        <Bullets>{a11y}</Bullets>
      </Section>
    </DocPage>
  )
}
