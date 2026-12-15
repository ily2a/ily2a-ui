import { codeToHtml, createCssVariablesTheme } from "shiki"
import { CopyButton } from "@/components/docs/copy-button"

const theme = createCssVariablesTheme({ name: "ily2a", variablePrefix: "--shiki-", fontStyle: true })

interface CodeBlockProps {
  code: string
  lang: "tsx" | "css" | "json" | "bash"
  /** The file name or "Terminal", shown above the code. */
  label: string
}

export async function CodeBlock({ code, lang, label }: CodeBlockProps) {
  const html = await codeToHtml(code, { lang, theme })
  return (
    <figure className="min-w-0 overflow-hidden rounded-card border border-glass-border bg-card">
      <figcaption className="flex items-center justify-between border-b border-glass-border py-1 pr-1 pl-4">
        <span className="text-caption text-muted-foreground">{label}</span>
        <CopyButton text={code} />
      </figcaption>
      {/* Shiki's output, from code written in this repo. */}
      <div
        role="region"
        aria-label={`${label} code`}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must take focus so keyboard users can scroll it sideways
        tabIndex={0}
        className="code-block overflow-x-auto p-4 font-mono text-14 leading-170 [&_pre]:w-max"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  )
}
