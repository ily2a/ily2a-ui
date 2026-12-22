import type { Metadata } from "next"
import { CodeBlockDemo, ToolResultDemo } from "@/components/demos/code-block-demo"
import { CodeBlock as DocsCodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Code, terminal output, or a tool's result, with a title and a copy button. Highlighting comes in your theme's colours."

export const metadata: Metadata = { title: "Code block", description: DESCRIPTION }

export default function CodeBlockPage() {
  return (
    <ItemPage
      name="code-block"
      title="Code block"
      description={DESCRIPTION}
      tags={["Motion 15", "shadcn registry"]}
      lead="For code people read or copy. It doesn't highlight on its own: pass your highlighter's output as its children, and Shiki's tokens take your theme's colours."
      preview={<CodeBlockDemo />}
      previewCode={`<CodeBlock title="Terminal" prompt="$" code="npx shadcn add @ily2a/code-block" />

<CodeBlock title="components/greeting.tsx" code={code} lineNumbers>
  <div dangerouslySetInnerHTML={{ __html: await codeToHtml(code, { lang: "tsx", theme }) }} />
</CodeBlock>`}
      install="It lands in components/ily2a/code-block.tsx, with the Copy button and the Button it's built on."
      usage={`import { CodeBlock } from "@/components/ily2a/code-block"

export function InstallStep() {
  return <CodeBlock title="Terminal" prompt="$" code="npm install motion" copyLabel="Copy command" />
}`}
      usageLabel="components/install-step.tsx"
      props={[
        { name: "code", type: "string", default: "–", description: "What the copy button copies, and what shows when there are no children." },
        { name: "title", type: "ReactNode", default: "–", description: "A file name, Terminal, or a tool's name. Without it, the copy button sits over the code." },
        { name: "children", type: "ReactNode", default: "–", description: "Your highlighter's output, in place of the plain code." },
        { name: "lineNumbers", type: "boolean", default: "false", description: "Numbers every line." },
        { name: "prompt", type: "string", default: "–", description: "Shown before every line, like $. It's left out of the copy." },
        { name: "wrap", type: "boolean", default: "false", description: "Long lines wrap instead of scrolling sideways." },
        { name: "maxLines", type: "number", default: "–", description: "How many lines show before it scrolls." },
        { name: "copyLabel", type: "string", default: '"Copy code"', description: "The copy button's name, for screen readers." },
      ]}
      a11y={
        <>
          <li>It&apos;s a figure, and the title is its caption.</li>
          <li>When the code is wider or longer than the block, the block becomes a tab stop named by its title, so the keyboard can scroll it.</li>
          <li>The copy button says what it copies, and says Copied, or that it couldn&apos;t, out loud.</li>
          <li>Line numbers and prompts can&apos;t be selected, and stay out of the copy.</li>
        </>
      }
    >
      <Subsection
        title="Highlighting"
        lead={
          <>
            Highlight on the server with Shiki&apos;s <Code>css-variables</Code> theme, and the block fills its colours from
            your theme: keywords take <Code>--primary</Code>, comments <Code>--muted-foreground</Code>. To change one, set
            the <Code>--code-*</Code> variable the item adds to your CSS.
          </>
        }
      >
        <DocsCodeBlock
          code={`import { codeToHtml, createCssVariablesTheme } from "shiki"
import { CodeBlock } from "@/components/ily2a/code-block"

const theme = createCssVariablesTheme({ name: "css-variables", variablePrefix: "--shiki-", fontStyle: true })

export async function Snippet({ code, file }: { code: string; file: string }) {
  // tabindex: false: the block becomes a tab stop itself, only when it scrolls.
  const html = await codeToHtml(code, { lang: "tsx", theme, tabindex: false })
  return (
    <CodeBlock title={file} code={code} lineNumbers>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </CodeBlock>
  )
}`}
          lang="tsx"
          label="components/snippet.tsx"
        />
      </Subsection>
      <Subsection title="A tool's result" lead={<>In a chat, under a Trace step. <Code>maxLines</Code> keeps a long one short, and <Code>wrap</Code> keeps it from scrolling sideways.</>}>
        <Preview
          label="Tool result example"
          code={
            <DocsCodeBlock
              code={`<CodeBlock title="search_docs" code={JSON.stringify(result, null, 2)} wrap maxLines={4} copyLabel="Copy result" />`}
              lang="tsx"
              label="tool-result.tsx"
            />
          }
        >
          <ToolResultDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
