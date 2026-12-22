import type { Metadata } from "next"
import { MiddleTruncateDemo } from "@/components/demos/middle-truncate-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "Cuts a long name in the middle, invoice-2026…final.pdf, so its start and its end both show."

export const metadata: Metadata = { title: "Middle truncate", description: DESCRIPTION }

export default function MiddleTruncatePage() {
  return (
    <ItemPage
      name="middle-truncate"
      title="Middle truncate"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="For names that differ at the end: files, versions, branches, long ids. File upload and Attachment use it. Drag the box's corner to see it give way."
      preview={<MiddleTruncateDemo />}
      previewCode={`<MiddleTruncate text="invoice-2026-03-quarterly-summary-final.pdf" />
<MiddleTruncate text="IMG_20261214_184512_hero_background.png" />
<Attachment name="brand-guidelines-2027-colour-and-type-v12.pdf" size={2_400_000} />`}
      install="It lands in components/ily2a/middle-truncate.tsx. No packages, and no JavaScript: the browser does the cutting, so it fits any width."
      usage={`import { MiddleTruncate } from "@/components/ily2a/middle-truncate"

export function FileRow({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-3">
      <MiddleTruncate text={name} className="flex-1 text-sm" />
      <button type="button">Download</button>
    </div>
  )
}`}
      usageLabel="components/file-row.tsx"
      propsLead="It takes the props of a span. In a row, give it flex-1, or a width: it shrinks to what it's given."
      props={[
        { name: "text", type: "string", default: "–", description: "The whole text, like a file name." },
        { name: "end", type: "number", default: "–", description: "How many characters at the end always show. By default, a file's extension and the five before it, or the last eight." },
        { name: "title", type: "string", default: "text", description: "Shown when the pointer rests on it: the whole name, unless you change it." },
      ]}
      a11y={
        <>
          <li>Only the look is cut: the whole name stays in the page, so screen readers read it, find in page finds it, and copying takes it all.</li>
          <li>Resting the pointer on it shows the whole name.</li>
          <li>When it fits, it shows as it is, with no ellipsis.</li>
        </>
      }
    />
  )
}
