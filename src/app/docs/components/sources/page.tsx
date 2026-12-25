import type { Metadata } from "next"
import { SourcesDemo } from "@/components/demos/sources-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"

const DESCRIPTION = "Where an answer comes from: small numbers in the text that preview their page, and the whole list folded under it."

export const metadata: Metadata = { title: "Sources", description: DESCRIPTION }

export default function SourcesPage() {
  return (
    <ItemPage
      name="sources"
      title="Sources"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="For an answer people may want to check. CitedText turns the [1] a model writes into a link, and SourceList keeps every source under the answer. Rest on a number to see its page."
      preview={<SourcesDemo />}
      previewCode={`<Message from="assistant">
  <CitedText sources={sources}>{text}</CitedText>
</Message>
<SourceList sources={sources} />`}
      install="It lands in components/ily2a/sources.tsx with the Hover card, and installs UI SDK for you."
      usage={`import { CitedText, SourceList, type Source } from "@/components/ily2a/sources"

const sources: Source[] = [
  {
    title: "Opening hours",
    href: "https://example.com/hours",
    description: "Open every day from nine to five.",
  },
]

export function Answer() {
  return (
    <div className="flex flex-col gap-4">
      <CitedText sources={sources}>They open at nine [1].</CitedText>
      <SourceList sources={sources} />
    </div>
  )
}`}
      usageLabel="components/answer.tsx"
      propsLead="number and source go on SourceLink, title on SourceList, and sources on SourceList and CitedText. SourceLink also takes the Hover card trigger's props, and SourceList those of UI SDK's Collapsible."
      props={[
        { name: "sources", type: "Source[]", default: "–", description: "Where the answer comes from, in the order of their numbers." },
        { name: "children", type: "string", default: "–", description: "On CitedText. The answer, with [1] where the first source belongs." },
        { name: "number", type: "number", default: "–", description: "On SourceLink. Its number in the list." },
        { name: "source", type: "Source", default: "–", description: "On SourceLink. The page it goes to." },
        { name: "label", type: "string", default: '"Source 1: Opening hours"', description: "On SourceLink. What screen readers hear." },
        { name: "title", type: "ReactNode", default: '"3 sources"', description: "On SourceList. The line it folds into." },
        { name: "defaultOpen", type: "boolean", default: "false", description: "On SourceList. Starts open." },
      ]}
      a11y={
        <>
          <li>Each number is a link named by its page, so screen readers hear Source 1: Opening hours rather than 1.</li>
          <li>Tab opens the preview after the same short wait as the pointer, and Escape closes it. Enter opens the page in a new tab, so the chat stays where it was.</li>
          <li>A tap follows the link, since nothing hovers on a touch screen. The list under the answer has the same pages, with their names.</li>
          <li>The numbers can be pressed a little past their edge, so they&apos;re easier to hit.</li>
          <li>With reduced motion on, the preview fades instead of moving, and the list opens at once.</li>
        </>
      }
    >
      <Subsection
        title="A source"
        lead={<>Its <Code>site</Code> is the address&apos;s domain unless you set it. Models can make addresses up, so only <Code>http</Code> and <Code>https</Code> ones, and pages on your own site, become links. The rest stay as plain text.</>}
      >
        <CodeBlock
          code={`interface Source {
  title: string
  href: string
  description?: string
  site?: string
}`}
          lang="tsx"
          label="Source"
        />
      </Subsection>
      <Subsection
        title="While it's written"
        lead={<>Half a number, like <Code>[1</Code>, waits for the rest, so it never flashes. A number with no source stays as it was written. In a <Code>Message</Code>, the light follows the text, but the words don&apos;t fade in one by one: that&apos;s for plain text only.</>}
      />
      <Subsection
        title="With Markdown"
        lead={<>If you render the answer with a Markdown library, give it a <Code>SourceLink</Code> for the links that are sources.</>}
      >
        <CodeBlock code={`<SourceLink number={1} source={sources[0]} />`} lang="tsx" label="answer.tsx" />
      </Subsection>
    </ItemPage>
  )
}
