import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Combobox, type ComboboxEntry } from "@/registry/combobox/combobox"

const DESCRIPTION = "The Select, but you can type in it. For countries, cities, and anything too long to scroll."

export const metadata: Metadata = { title: "Combobox", description: DESCRIPTION }

const COUNTRIES = [
  "Algeria", "Argentina", "Australia", "Belgium", "Brazil", "Canada", "Chile", "Denmark", "Egypt", "Finland", "France", "Germany",
  "Greece", "India", "Indonesia", "Ireland", "Italy", "Japan", "Kenya", "Mexico", "Morocco", "Netherlands", "New Zealand", "Nigeria",
  "Norway", "Peru", "Poland", "Portugal", "Senegal", "South Korea", "Spain", "Sweden", "Switzerland", "Tunisia", "Turkey", "Vietnam",
]

const TOOLS: ComboboxEntry[] = [
  { type: "group", label: "Draw", items: ["Figma", "Pencil", { value: "paper", label: "Paper", keywords: ["sketch", "notebook"] }] },
  { type: "group", label: "Build", items: [{ value: "next", label: "Next.js", keywords: ["react"] }, "Astro", { value: "flash", label: "Flash", disabled: true }] },
]

export default function ComboboxPage() {
  return (
    <ItemPage
      name="combobox"
      title="Combobox"
      description={DESCRIPTION}
      popup
      lead="Same field and same list as the Select. Type, and the letters that match light up. It only takes what's in its list: for a field that suggests but takes anything, use the Autocomplete."
      preview={<Combobox label="Country" items={COUNTRIES} className="w-full max-w-80" />}
      previewCode={`<Combobox label="Country" items={["Algeria", "Argentina", "Australia"]} />`}
      previewClassName="min-h-100 items-start"
      install="It lands in components/ily2a/combobox.tsx, brings the Input for its field, and installs Motion and UI SDK for you."
      usage={`import { Combobox } from "@/components/ily2a/combobox"

export default function Page() {
  return (
    <Combobox
      label="Country"
      name="country"
      items={[
        { value: "fr", label: "France" },
        { value: "ma", label: "Morocco", keywords: ["Maroc"] },
      ]}
    />
  )
}`}
      usageLabel="app/address/page.tsx"
      propsLead={<>Also takes UI SDK&apos;s Combobox props: value, onValueChange, name, required, filter, allowCustomValue…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label." },
        { name: "items", type: "ComboboxEntry[]", default: "–", description: "Strings, or { value, label, disabled, keywords }, with groups and separators between them." },
        { name: "placeholder", type: "string", default: "–", description: "Shown once the label has moved out of its way." },
        { name: "empty", type: "ReactNode", default: '"Nothing matches."', description: "Shown when nothing matches." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
        { name: "clearLabel", type: "string", default: '"Clear"', description: "Names the button that empties the field, in your language. openLabel names the arrow." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA combobox pattern: focus stays in the field, arrow keys move through the list, Enter picks and Escape closes.</li>
          <li>Screen readers hear how many results are left as you type.</li>
          <li>Text that matches nothing goes back to the last pick when you leave, so the form never gets half a word.</li>
          <li>With reduced motion on, the list fades instead of unrolling.</li>
        </>
      }
    >
      <Subsection title="Groups and other words" lead='keywords find an option by words it doesn&apos;t show: try "sketch" or "react".'>
        <Preview
          label="Groups example"
          className="min-h-90 items-start"
          code={
            <CodeBlock
              code={`<Combobox
  label="Tool"
  placeholder="Pick your weapon"
  items={[
    { type: "group", label: "Draw", items: ["Figma", "Pencil", { value: "paper", label: "Paper", keywords: ["sketch"] }] },
    { type: "group", label: "Build", items: [{ value: "next", label: "Next.js", keywords: ["react"] }, "Astro"] },
  ]}
/>`}
              lang="tsx"
              label="tools.tsx"
            />
          }
        >
          <Combobox label="Tool" placeholder="Pick your weapon" items={TOOLS} className="w-full max-w-80" />
        </Preview>
      </Subsection>
      <Subsection title="Error and disabled">
        <Preview
          label="Error and disabled example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<Combobox label="Country" items={countries} defaultValue="France" error="We don't ship there yet." />
<Combobox label="Country" items={countries} defaultValue="Japan" disabled />`}
              lang="tsx"
              label="address.tsx"
            />
          }
        >
          <Combobox label="Country" items={COUNTRIES} defaultValue="France" error="We don't ship there yet." className="w-full max-w-80" />
          <Combobox label="Country" items={COUNTRIES} defaultValue="Japan" disabled className="w-full max-w-80" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
