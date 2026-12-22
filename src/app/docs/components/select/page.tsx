import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Select } from "@/registry/select/select"

const DESCRIPTION = "The Input's floating label and notched outline, on a select whose list unrolls from the field."

export const metadata: Metadata = { title: "Select", description: DESCRIPTION }

export default function SelectPage() {
  return (
    <ItemPage
      name="select"
      title="Select"
      description={DESCRIPTION}
      popup
      lead={<>The list unrolls from the field, and the picked option draws its tick.</>}
      preview={
        <Select label="Role" items={["Designer", "Engineer", "Design engineer"]} className="w-full max-w-90" />
      }
      previewClassName="min-h-70"
      previewCode={`<Select label="Role" items={["Designer", "Engineer", "Design engineer"]} />`}
      install="It lands in components/ily2a/select.tsx and brings the Input along, whose label and outline it shares."
      usage={`import { Select } from "@/components/ily2a/select"

export default function Page() {
  return (
    <Select
      label="Plan"
      name="plan"
      items={[
        { value: "free", label: "Free" },
        { value: "pro", label: "Pro" },
      ]}
    />
  )
}`}
      usageLabel="app/page.tsx"
      propsLead={<>Also takes UI SDK&apos;s Select props: value, defaultValue, onValueChange, name, required, open…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label. It's the placeholder too, until something is picked." },
        { name: "items", type: "SelectEntry[]", default: "–", description: "The options: strings, or { value, label, disabled }. Between them, { type: \"separator\" } and { type: \"group\", label, items }." },
        { name: "multiple", type: "boolean", default: "false", description: "Lets several be picked. The value is then a list." },
        { name: "placeholder", type: "string", default: "–", description: "Shows once the label has floated and nothing is picked." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
      ]}
      a11y={
        <>
          <li>The button is a combobox named by the label, and the list follows the WAI-ARIA listbox pattern.</li>
          <li>Arrow keys, Home, End and typing move through the options. Enter picks, Escape closes, and focus goes back to the field.</li>
          <li>With reduced motion on, the list fades instead of unrolling.</li>
        </>
      }
    >
      <Subsection title="Groups" lead="Put options under a name, with a line between. A disabled option stays in the list but can't be picked. For a long list, use the Combobox, and for the phone's own picker, the Native select.">
        <Preview label="Groups example" code={<CodeBlock code={`<Select
  label="Plan"
  defaultValue="pro"
  items={[
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro" },
    { type: "separator" },
    {
      type: "group",
      label: "Talk to us",
      items: [
        { value: "team", label: "Team" },
        { value: "school", label: "School", disabled: true },
      ],
    },
  ]}
/>`} lang="tsx" label="plan.tsx" />}>
          <Select
            label="Plan"
            defaultValue="pro"
            className="w-full max-w-90"
            items={[
              { value: "free", label: "Free" },
              { value: "pro", label: "Pro" },
              { type: "separator" },
              { type: "group", label: "Talk to us", items: [{ value: "team", label: "Team" }, { value: "school", label: "School", disabled: true }] },
            ]}
          />
        </Preview>
      </Subsection>

      <Subsection title="Several at once" lead="With multiple, the list stays open while you pick.">
        <Preview label="Several at once example" code={<CodeBlock code={`<Select
  multiple
  label="Skills"
  items={["Figma", "React", "Motion", "Tailwind"]}
/>`} lang="tsx" label="skills.tsx" />}>
          <Select multiple label="Skills" items={["Figma", "React", "Motion", "Tailwind"]} className="w-full max-w-90" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
