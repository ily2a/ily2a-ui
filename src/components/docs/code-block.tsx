import { codeToHtml, createCssVariablesTheme } from "shiki"
import { CopyButton } from "@/components/docs/copy-button"
import { cn } from "@/lib/utils"
import { CopyButton as LibraryCopyButton } from "@/registry/copy-button/copy-button"

const theme = createCssVariablesTheme({ name: "ily2a", variablePrefix: "--shiki-", fontStyle: true })

interface CodeBlockProps {
  code: string
  lang: "tsx" | "css" | "json" | "bash" | "swift" | "text"
  /** The file name or "Terminal", shown above the code. */
  label: string
  /** A button with these words, in place of the copy icon. */
  copyLabel?: string
}

export async function CodeBlock({ code, lang, label, copyLabel }: CodeBlockProps) {
  // The region below is the tab stop, so Shiki's <pre> isn't one too.
  const html = await codeToHtml(code, { lang, theme, tabindex: false })
  return (
    <figure className="min-w-0 overflow-hidden rounded-card border border-glass-border bg-card">
      <figcaption className="flex items-center justify-between border-b border-glass-border py-1 pr-1 pl-4">
        <span className="text-caption text-muted-foreground">{label}</span>
        {copyLabel ? (
          <LibraryCopyButton
            size="sm"
            // As tall as the icon button, so the header is the same on every block.
            className="my-1"
            text={code}
            label={copyLabel}
            failedLabel="Couldn't copy"
            failedMessage="Couldn't copy it. Select the text and copy it yourself."
          />
        ) : (
          <CopyButton text={code} />
        )}
      </figcaption>
      {/* Shiki's output, from code written in this repo. */}
      <div
        role="region"
        aria-label={`${label} code`}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must take focus so keyboard users can scroll it sideways
        tabIndex={0}
        className={cn(
          "code-block overflow-x-auto p-4 font-mono text-14 leading-170",
          // Prompts are sentences: they wrap, code scrolls.
          lang === "text" ? "[&_pre]:wrap-anywhere [&_pre]:whitespace-pre-wrap" : "[&_pre]:w-max",
        )}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  )
}
