import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Radio, RadioGroup } from "@/registry/radio-group/radio-group"

const DESCRIPTION = "One choice out of a few, with a dot that pops into the one you pick."

export const metadata: Metadata = { title: "Radio group", description: DESCRIPTION }

export default function RadioGroupPage() {
  return (
    <ItemPage
      name="radio-group"
      title="Radio group"
      description={DESCRIPTION}
      lead={<>The dot pops into the one you pick.</>}
      preview={
        <RadioGroup label="Reply by" defaultValue="email">
          <Radio value="email" label="Email" />
          <Radio value="call" label="A call" />
          <Radio value="pigeon" label="Pigeon" />
        </RadioGroup>
      }
      previewCode={`<RadioGroup label="Reply by" defaultValue="email">
  <Radio value="email" label="Email" />
  <Radio value="call" label="A call" />
  <Radio value="pigeon" label="Pigeon" />
</RadioGroup>`}
      install="It lands in components/ily2a/radio-group.tsx and installs Motion and UI SDK for you."
      usage={`import { Radio, RadioGroup } from "@/components/ily2a/radio-group"

export default function Page() {
  return (
    <RadioGroup label="Reply by" name="reply" required>
      <Radio value="email" label="Email" />
      <Radio value="call" label="A call" />
    </RadioGroup>
  )
}`}
      usageLabel="app/page.tsx"
      propsLead={<>These are RadioGroup&apos;s, with UI SDK&apos;s on top: value, defaultValue, onValueChange, name, required… A Radio takes value, label, description and disabled.</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "Names the group. Without one, give it an aria-label." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the group." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The group shows as invalid while it's set." },
      ]}
      a11y={
        <>
          <li>A radio group named by its label, each radio by its own.</li>
          <li>Tab lands on the picked one; arrow keys move and pick.</li>
          <li>With reduced motion on, the dot appears without popping.</li>
        </>
      }
    >
      <Subsection title="With descriptions" lead="A line under a label describes that choice.">
        <Preview label="With descriptions example" code={<CodeBlock code={`<RadioGroup label="Who can see it" defaultValue="link">
  <Radio value="anyone" label="Anyone" description="It shows up in search." />
  <Radio value="link" label="Anyone with the link" />
  <Radio value="me" label="Just me" description="Good while you're still writing." />
</RadioGroup>`} lang="tsx" label="sharing.tsx" />}>
          <RadioGroup label="Who can see it" defaultValue="link">
            <Radio value="anyone" label="Anyone" description="It shows up in search." />
            <Radio value="link" label="Anyone with the link" />
            <Radio value="me" label="Just me" description="Good while you're still writing." />
          </RadioGroup>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
