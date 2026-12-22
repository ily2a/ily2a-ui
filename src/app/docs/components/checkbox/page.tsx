import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Checkbox, CheckboxGroup } from "@/registry/checkbox/checkbox"

const DESCRIPTION = "A checkbox, with a mixed state and groups. Its tick draws itself on and erases itself off."

export const metadata: Metadata = { title: "Checkbox", description: DESCRIPTION }

export default function CheckboxPage() {
  return (
    <ItemPage
      name="checkbox"
      title="Checkbox"
      description={DESCRIPTION}
      lead={<>The tick draws itself on, and erases itself off.</>}
      preview={
        <Checkbox label="Send me a copy" defaultChecked />
      }
      previewCode={`<Checkbox label="Send me a copy" defaultChecked />`}
      install="It lands in components/ily2a/checkbox.tsx and installs Motion and UI SDK for you."
      usage={`import { Checkbox } from "@/components/ily2a/checkbox"

export default function Page() {
  return <Checkbox label="I've read the terms" name="terms" required />
}`}
      usageLabel="app/page.tsx"
      propsLead={<>Also takes UI SDK&apos;s Checkbox props: checked, defaultChecked, onCheckedChange, name, value, required… CheckboxGroup takes its Checkbox Group props, with the same label, description and error.</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "Beside the box; clicking it checks the box. Without one, give it an aria-label." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the label." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The box shows as invalid while it's set." },
        { name: "parent", type: "boolean", default: "false", description: "In a group: checks or clears every box in it, and shows a dash while only some are checked." },
      ]}
      a11y={
        <>
          <li>A checkbox named by its label, with a hidden native input so forms get its value.</li>
          <li>Space turns it on and off. A group is named by its own label.</li>
          <li>With reduced motion on, the tick appears without drawing.</li>
        </>
      }
    >
      <Subsection title="A group" lead="Each box is on its own, and the group's value is the list of checked ones. For a select-all, mark one parent: it checks them all, and shows a dash when only some are. Give the group allValues so the parent is right from the first paint.">
        <Preview label="A group example" code={<CodeBlock code={`<CheckboxGroup label="Email me about" allValues={["replies", "releases", "tips"]} defaultValue={["replies"]}>
  <Checkbox parent label="Everything" />
  <Checkbox value="replies" label="Replies" className="ms-8" />
  <Checkbox value="releases" label="Releases" description="Once a month at most." className="ms-8" />
  <Checkbox value="tips" label="Tips" className="ms-8" />
</CheckboxGroup>`} lang="tsx" label="notifications.tsx" />}>
          <CheckboxGroup label="Email me about" allValues={["replies", "releases", "tips"]} defaultValue={["replies"]}>
            <Checkbox parent label="Everything" />
            <Checkbox value="replies" label="Replies" className="ms-8" />
            <Checkbox value="releases" label="Releases" description="Once a month at most." className="ms-8" />
            <Checkbox value="tips" label="Tips" className="ms-8" />
          </CheckboxGroup>
        </Preview>
      </Subsection>

      <Subsection title="Error and disabled" lead="Your own error turns the box and its message --destructive.">
        <Preview label="Error and disabled example" code={<CodeBlock code={`<Checkbox label="I've read the terms" error="Tick this one to go on." />
<Checkbox label="Beta features" disabled />`} lang="tsx" label="sign-up.tsx" />}>
          <div className="flex flex-col gap-4">
            <Checkbox label="I've read the terms" error="Tick this one to go on." />
            <Checkbox label="Beta features" disabled />
          </div>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
