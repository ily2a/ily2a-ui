import type { Metadata } from "next"
import { DiffDemo, PatchDemo } from "@/components/demos/diff-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "What changed in a file. What's new is lit, what's gone is quiet, and the lines that stayed the same fold away."

export const metadata: Metadata = { title: "Diff", description: DESCRIPTION }

export default function DiffPage() {
  return (
    <ItemPage
      name="diff"
      title="Diff"
      description={DESCRIPTION}
      tags={["Motion 15", "shadcn registry"]}
      lead="For a change people should read before they accept it. Give it the file before and after, or a patch from git. It finds the changes itself, down to the words, with no package for it. For code that didn't change, use the Code block."
      preview={<DiffDemo />}
      previewCode={`<Diff
  title="components/save-button.tsx"
  before={before}
  after={after}
  highlighted={await codeToHtml(after, { lang: "tsx", theme })}
/>`}
      install="It lands in components/ily2a/diff.tsx, with diff-lines.ts, which finds the changes, and the Code block it's built on."
      usage={`import { Diff } from "@/components/ily2a/diff"

export function Change({ file, before, after }: { file: string; before: string; after: string }) {
  return <Diff title={file} before={before} after={after} maxLines={16} />
}`}
      usageLabel="components/change.tsx"
      propsLead="Pass before and after, or patch. It also takes the Code block's other props."
      props={[
        { name: "before", type: "string", default: "–", description: "The file as it was. Empty for a new file." },
        { name: "after", type: "string", default: "–", description: "The file as it is now. The copy button copies this one." },
        { name: "patch", type: "string", default: "–", description: "One file's patch, as git writes it, in place of before and after. The copy button copies the patch." },
        { name: "title", type: "ReactNode", default: "the patch's file", description: "The file's name. The count of lines added and removed goes beside it." },
        { name: "highlighted", type: "string", default: "–", description: "Your highlighter's HTML for after, like Shiki's." },
        { name: "context", type: "number", default: "3", description: "How many unchanged lines stay in view round a change. With before and after only." },
        { name: "wrap", type: "boolean", default: "false", description: "Long lines wrap instead of scrolling sideways. Best on a phone." },
        { name: "maxLines", type: "number", default: "–", description: "How many lines show before it scrolls." },
        { name: "foldLabel", type: "(lines: number) => string", default: '"12 unchanged lines"', description: "What a fold says." },
        { name: "addedLabel, removedLabel", type: "string", default: '"Added", "Removed"', description: "What screen readers hear before a line, and with the counts." },
        { name: "emptyLabel", type: "ReactNode", default: '"No lines changed"', description: "Shown when both versions are the same, or the patch only renames the file." },
        { name: "copyLabel", type: "string", default: '"Copy the new version"', description: "The copy button's name. With a patch, it's Copy the patch." },
      ]}
      a11y={
        <>
          <li>Colour never works alone: every changed line has a + or a −, and screen readers hear Added or Removed before it.</li>
          <li>A fold is a button. When it opens, the focus goes to the lines it showed, so the keyboard keeps its place.</li>
          <li>When the code is wider or longer than the block, the block becomes a tab stop, so the keyboard can scroll it.</li>
          <li>Numbers and signs can&apos;t be selected, so what you copy by hand is only code.</li>
          <li>In Windows High Contrast the fills go, and the signs stay.</li>
        </>
      }
    >
      <Subsection
        title="A patch from git"
        lead={<>Pass what <Code>git diff</Code> gives for one file. With several, only the first shows, so give each its own Diff. A patch doesn&apos;t carry the lines it skips, so those folds say how many there are and don&apos;t open. When a model miscounts the lines in a header, every change still shows.</>}
      >
        <Preview label="Patch example" code={<CodeBlock code={`<Diff patch={patch} wrap />`} lang="tsx" label="review.tsx" />}>
          <PatchDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="Highlighting"
        lead={<>It works as in the Code block: highlight the new version on the server with Shiki&apos;s <Code>css-variables</Code> theme, and pass the HTML as <Code>highlighted</Code>. The lines that are gone stay plain on purpose, so your eye goes to what replaced them. That HTML goes in the page as it is, so only pass what your highlighter wrote.</>}
      />
      <Subsection
        title="Green and red"
        lead={<>New lines take your <Code>--primary</Code>. To have the usual colours instead, change these where shadcn wrote them, in both themes. The bar beside a new line stays your primary.</>}
      >
        <CodeBlock
          code={`:root, .dark {
  --diff-added: --alpha(var(--color-emerald-500) / 12%);
  --diff-added-mark: --alpha(var(--color-emerald-500) / 30%);
  --diff-removed: --alpha(var(--color-rose-500) / 10%);
  --diff-removed-mark: --alpha(var(--color-rose-500) / 25%);
}`}
          lang="css"
          label="globals.css"
        />
      </Subsection>
      <Subsection
        title="Before it's applied"
        lead={<>In a chat, put it inside an <Code>Approval</Code>: people read the change, then allow it. The demo on the Conversation page does: press &quot;Can you fix my save button?&quot;.</>}
      />
    </ItemPage>
  )
}
