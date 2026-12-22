import { codeToHtml, createCssVariablesTheme } from "shiki"
import { CodeBlock } from "@/registry/code-block/code-block"

const theme = createCssVariablesTheme({ name: "css-variables", variablePrefix: "--shiki-", fontStyle: true })

const CODE = `export function Greeting({ name }: { name: string }) {
  // Says hello in the visitor's theme.
  return <p className="text-primary">Hello, {name}</p>
}`

export async function CodeBlockDemo() {
  const html = await codeToHtml(CODE, { lang: "tsx", theme, tabindex: false })
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <CodeBlock title="Terminal" prompt="$" code="npx shadcn add @ily2a/code-block" copyLabel="Copy command" />
      <CodeBlock title="components/greeting.tsx" code={CODE} lineNumbers>
        {/* Shiki's output, from code written here. */}
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </CodeBlock>
    </div>
  )
}

export function ToolResultDemo() {
  return (
    <CodeBlock
      title="search_docs"
      className="w-full max-w-xl"
      wrap
      maxLines={4}
      copyLabel="Copy result"
      code={`{
  "query": "dialog",
  "results": [
    { "title": "Dialog", "href": "/docs/components/dialog" },
    { "title": "Alert dialog", "href": "/docs/components/alert-dialog" },
    { "title": "Drawer", "href": "/docs/components/drawer" }
  ]
}`}
    />
  )
}
