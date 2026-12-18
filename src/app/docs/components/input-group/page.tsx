import type { Metadata } from "next"
import { InputGroupDemo } from "@/components/demos/input-group-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A field with text or a button in the same frame, like a site address."

export const metadata: Metadata = { title: "Input group", description: DESCRIPTION }

export default function InputGroupPage() {
  return (
    <ItemPage
      name="input-group"
      title="Input group"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For a prefix or a button that belongs to the field, like https:// and Copy. The extra text is not submitted. Copy is the Copy button: the label rolls to Copied, a tick draws on, and a ring runs out. For a label that floats, and an icon at the end of it, use the Input."
      preview={<InputGroupDemo />}
      previewCode={`<InputGroup>
  <InputGroupAddon>https://</InputGroupAddon>
  <InputGroupInput aria-label="Site" value={site} onValueChange={setSite} />
  <CopyButton text={\`https://\${site}\`} label="Copy" failedLabel="Copy" variant="ghost" press="none" className={copy} />
</InputGroup>`}
      install="It lands in components/ily2a/input-group.tsx and installs UI SDK for you. The confirm is the Copy button, added on its own."
      usage={`import { useState } from "react"
import { CopyButton } from "@/components/ily2a/copy-button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ily2a/input-group"

const copy = "h-full rounded-l-none rounded-r-lg border-0 border-l border-(--field-border) bg-transparent px-4 shadow-none"

export function SiteField() {
  const [site, setSite] = useState("ily2a.net")
  return (
    <InputGroup>
      <InputGroupAddon>https://</InputGroupAddon>
      <InputGroupInput aria-label="Site" name="site" value={site} onValueChange={setSite} />
      <CopyButton variant="ghost" press="none" text={\`https://\${site}\`} label="Copy" failedLabel="Copy" className={copy} />
    </InputGroup>
  )
}`}
      usageLabel="components/site-field.tsx"
      propsLead="The addon is the extra text. The input takes a normal input's props. Copy is a Copy button: text is what a press copies."
      props={[
        { name: "children", type: "ReactNode", default: "–", description: "On the addon. Shown in the frame, and left out of the value." },
        { name: "aria-label", type: "string", default: "–", description: "On the input, when no label element names it." },
        { name: "text", type: "string", default: "–", description: "On the Copy button. What a press copies." },
        { name: "label", type: "string", default: '"Copy"', description: "On the Copy button. It rolls to Copied." },
      ]}
      a11y={
        <>
          <li>The prefix is not part of the value. Pressing it puts the caret in the field.</li>
          <li>The field needs its own name: a label, or aria-label.</li>
          <li>Once the address is copied, the button says Copied and a status says it went to the clipboard.</li>
        </>
      }
    />
  )
}
