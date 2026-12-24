import type { ReactNode } from "react"
import { Clip, type ClipProps } from "@/components/docs/clip"
import { CodeBlock } from "@/components/docs/code-block"
import { Tags } from "@/components/docs/component-page"
import { Bullets, Code, DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { PropsTable, type PropRow } from "@/components/docs/props-table"
import { swiftHref } from "@/constants/swift"
import { swiftFiles, swiftInstall, swiftPrompt, swiftTitle } from "@/lib/swift"
import { TextLink } from "@/registry/text-link/text-link"

interface Example {
  title: string
  lead?: ReactNode
  code: string
  file: string
}

/** Another component on the same page, like the Copy button on Button's: its own item, and a section with all of it. */
interface Part {
  id: string
  title: string
  item: string
  lead: ReactNode
  clip: ClipProps
  code: string
  examples?: Example[]
  props: PropRow[]
  propsLead?: ReactNode
}

interface SwiftPageProps {
  /** The item in swift/registry.json. */
  item: string
  /** The web page's address, or the one it would have. */
  web: string
  title: string
  description: string
  /** The recording, what it shows, and the code that makes what's in it. */
  clip: ClipProps
  clipCode: string
  usage: string
  /** An item the usage has in it and the install doesn't bring, like swift-button. */
  also?: string
  examples?: Example[]
  props: PropRow[]
  propsLead?: ReactNode
  /** What isn't as on the web, as <li>. Without a web version, none. */
  differences?: ReactNode
  a11y: ReactNode
  more?: Part[]
}

const Examples = ({ list }: { list: Example[] }) =>
  list.map(({ title, lead, code, file }) => (
    <Subsection key={title} title={title} lead={lead}>
      <CodeBlock code={code} lang="swift" label={file} />
    </Subsection>
  ))

function Recording({ title, clip, code, prompt }: { title: string; clip: ClipProps; code: string; prompt: string }) {
  return (
    <Preview
      label={`${title} preview`}
      className="bg-background px-4 pt-8 pb-2"
      code={<CodeBlock code={code} lang="swift" label="Example.swift" />}
      agents={<CodeBlock code={prompt} lang="text" label="Prompt" copyLabel="Copy for agents" />}
    >
      <Clip {...clip} />
    </Preview>
  )
}

/** A component's SwiftUI page: the same parts for each, so only what's its own is written there. */
export function SwiftPage({ item, web, title, description, clip, clipCode, usage, also, examples, props, propsLead, differences, a11y, more = [] }: SwiftPageProps) {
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
        ...more.map(({ id, title }) => ({ id, title })),
        ...(differences ? [{ id: "differences", title: "Different from the web" }] : []),
        { id: "accessibility", title: "Accessibility" },
      ]}
      intro={<Tags tags={["SwiftUI", "iOS 27", "shadcn registry"]} />}
    >
      <Recording title={title} clip={clip} code={clipCode} prompt={swiftPrompt(item, usage, swiftHref(web), also)} />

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
        {also && (
          <>
            <Lead>It uses the {swiftTitle(also)} too, which isn&apos;t one of the files above. Add it the same way:</Lead>
            <CodeBlock code={swiftInstall(also)} lang="bash" label="Terminal" />
          </>
        )}
      </Section>

      {examples && <Section id="examples" title="Examples"><Examples list={examples} /></Section>}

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

      {more.map((part) => (
        <Section key={part.id} id={part.id} title={part.title}>
          <Lead>{part.lead}</Lead>
          <Recording title={part.title} clip={part.clip} code={part.code} prompt={swiftPrompt(part.item, part.code, swiftHref(web))} />
          <CodeBlock code={swiftInstall(part.item)} lang="bash" label="Terminal" />
          {part.examples && <Examples list={part.examples} />}
          {part.propsLead && <Lead>{part.propsLead}</Lead>}
          <PropsTable rows={part.props} />
        </Section>
      ))}

      {differences && <Section id="differences" title="Different from the web"><Bullets>{differences}</Bullets></Section>}

      <Section id="accessibility" title="Accessibility">
        <Bullets>{a11y}</Bullets>
      </Section>
    </DocPage>
  )
}
