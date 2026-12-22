import type { Metadata } from "next"
import { InputGroupButtonDemo, InputGroupDemo } from "@/components/demos/input-group-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A field with text or a button in the same frame, like a site address."

export const metadata: Metadata = { title: "Input group", description: DESCRIPTION }

export default function InputGroupPage() {
  return (
    <ItemPage
      name="input-group"
      title="Input group"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For a prefix or a button that belongs to the field, like https:// and Copy. The extra text is not submitted. Copy is the Copy button: the label rolls to Copied, a tick draws on, and a ring runs out. For a label that floats, and an icon at the end of it, use the Input, and for a search, the Search bar."
      preview={<InputGroupDemo />}
      previewCode={`<InputGroup>
  <InputGroupAddon>https://</InputGroupAddon>
  <InputGroupInput aria-label="Site" value={site} onValueChange={setSite} />
  <CopyButton text={\`https://\${site}\`} label="Copy" failedLabel="Copy" variant="ghost" press="none" className={copy} />
</InputGroup>`}
      install="It lands in components/ily2a/input-group.tsx and installs UI SDK for you. The confirm is the Copy button, added on its own."
      usage={`"use client"

import { useState } from "react"
import { CopyButton } from "@/components/ily2a/copy-button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ily2a/input-group"

const copy = "h-full rounded-s-none rounded-e-lg border-0 bg-transparent px-4 shadow-none"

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
      propsLead="The addon is the extra text. The input takes a normal input's props. InputGroupButton takes a normal button's, for anything but Copy. Copy is a Copy button: text is what a press copies."
      props={[
        { name: "children", type: "ReactNode", default: "–", description: "On the addon. Shown in the frame, and left out of the value." },
        { name: "aria-label", type: "string", default: "–", description: "On the input, when no label element names it." },
        { name: "type", type: '"button" | "submit"', default: '"button"', description: "On InputGroupButton. submit sends the form it's in." },
        { name: "text", type: "string", default: "–", description: "On the Copy button. What a press copies." },
        { name: "label", type: "string", default: '"Copy"', description: "On the Copy button. It rolls to Copied." },
      ]}
      a11y={
        <>
          <li>The prefix is not part of the value. Pressing it puts the caret in the field.</li>
          <li>The field needs its own name: a label, or aria-label.</li>
          <li>Once the address is copied, the button says Copied and a status says it went to the clipboard.</li>
          <li>A button in the frame is its own tab stop, with its own focus ring.</li>
        </>
      }
    >
      <Subsection title="Any other button" lead="InputGroupButton is a plain button in the same frame. The field's outline carries on around it.">
        <Preview
          label="Button example"
          code={
            <CodeBlock
              code={`<InputGroup>
  <InputGroupInput aria-label="Invite code" value={code} onValueChange={setCode} />
  <InputGroupButton onClick={() => setCode(newCode())}>New code</InputGroupButton>
</InputGroup>`}
              lang="tsx"
              label="invite.tsx"
            />
          }
        >
          <InputGroupButtonDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
