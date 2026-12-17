import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Cell, Preview } from "@/components/docs/preview"
import { Badge } from "@/registry/badge/badge"

const DESCRIPTION = "A status, a tag or a count, with a dot that can send out a ring while something is live."

export const metadata: Metadata = { title: "Badge", description: DESCRIPTION }

export default function BadgePage() {
  return (
    <ItemPage
      name="badge"
      title="Badge"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="The portfolio's tags, in four looks. No package to install, and it renders on the server."
      preview={
        <>
          <Cell label="outline"><Badge>React</Badge></Cell>
          <Cell label="primary"><Badge variant="primary">New</Badge></Cell>
          <Cell label="glass"><Badge variant="glass">Draft</Badge></Cell>
          <Cell label="destructive"><Badge variant="destructive">Failed</Badge></Cell>
        </>
      }
      previewClassName="gap-8"
      previewCode={`<Badge>React</Badge>
<Badge variant="primary">New</Badge>
<Badge variant="glass">Draft</Badge>
<Badge variant="destructive">Failed</Badge>`}
      install="It lands in components/ily2a/badge.tsx."
      usage={`import { Badge } from "@/components/ily2a/badge"

export function ProjectTitle() {
  return (
    <div className="flex items-center gap-3">
      <h1>Launch site</h1>
      <Badge dot="live">Live</Badge>
    </div>
  )
}`}
      usageLabel="components/project-title.tsx"
      propsLead="It also takes everything a span does."
      props={[
        { name: "variant", type: '"outline" | "primary" | "glass" | "destructive"', default: '"outline"', description: "Its look." },
        { name: "dot", type: 'boolean | "live"', default: "false", description: 'A dot before the text. "live" keeps sending a ring out of it.' },
      ]}
      a11y={
        <>
          <li>It&apos;s plain text. Say the status in words: the dot is hidden, and colour alone isn&apos;t enough.</li>
          <li>With reduced motion on, the dot stays and the ring doesn&apos;t show.</li>
        </>
      }
    >
      <Subsection title="With a dot" lead="Keep the ring for things that are happening right now. Ten of them at once say nothing.">
        <Preview
          label="With a dot example"
          code={
            <CodeBlock
              code={`<Badge dot="live">Live</Badge>
<Badge dot variant="glass">Draft</Badge>
<Badge dot variant="destructive">Offline</Badge>`}
              lang="tsx"
              label="status.tsx"
            />
          }
        >
          <Badge dot="live">Live</Badge>
          <Badge dot variant="glass">Draft</Badge>
          <Badge dot variant="destructive">Offline</Badge>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
