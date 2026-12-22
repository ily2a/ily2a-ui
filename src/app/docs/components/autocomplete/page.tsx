import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Autocomplete, type AutocompleteEntry } from "@/registry/autocomplete/autocomplete"

const DESCRIPTION = "A text field that suggests as you type. Pick a suggestion to fill it in, or keep what you typed."

export const metadata: Metadata = { title: "Autocomplete", description: DESCRIPTION }

const CITIES = [
  "Amsterdam", "Athens", "Barcelona", "Berlin", "Brussels", "Casablanca", "Copenhagen", "Dublin", "Edinburgh", "Lisbon", "London",
  "Lyon", "Madrid", "Marrakesh", "Milan", "Montréal", "Oslo", "Paris", "Porto", "Prague", "Rabat", "Rome", "Seville", "Stockholm",
  "Tangier", "Tokyo", "Vienna", "Zürich",
]

const SEARCHES: AutocompleteEntry[] = [
  { type: "group", label: "Recent", items: ["date picker", "floating label"] },
  {
    type: "group",
    label: "Popular",
    items: [{ value: "dark mode", keywords: ["theme", "colours"] }, { value: "reduced motion", keywords: ["animation"] }, "focus ring"],
  },
]

export default function AutocompletePage() {
  return (
    <ItemPage
      name="autocomplete"
      title="Autocomplete"
      description={DESCRIPTION}
      popup
      lead="For a city, a search, a tag: anything where the list helps but doesn't decide. The Combobox only takes what's in its list; this one takes what you type."
      preview={<Autocomplete label="City" items={CITIES} className="w-full max-w-80" />}
      previewCode={`<Autocomplete label="City" items={["Amsterdam", "Athens", "Barcelona"]} />`}
      previewClassName="min-h-100 items-start"
      install="It lands in components/ily2a/autocomplete.tsx, brings the Input for its field, and installs Motion and UI SDK for you."
      usage={`import { Autocomplete } from "@/components/ily2a/autocomplete"

export default function Page() {
  return (
    <Autocomplete
      label="City"
      name="city"
      items={["Lisbon", "London", { value: "Rabat", keywords: ["Morocco"] }]}
    />
  )
}`}
      usageLabel="app/trip/page.tsx"
      propsLead={<>Also takes UI SDK&apos;s Autocomplete props: value, defaultValue, onValueChange, name, required, filter, inlineComplete, openOnFocus, onSubmit…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label." },
        { name: "items", type: "AutocompleteEntry[]", default: "–", description: "Strings, or { value, label, disabled, keywords }, with groups and separators between them." },
        { name: "placeholder", type: "string", default: "–", description: "Shown once the label has moved out of its way." },
        { name: "empty", type: "ReactNode", default: '"No suggestions."', description: "Shown when nothing matches. What was typed still counts." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
        { name: "clearLabel", type: "string", default: '"Clear"', description: "Names the button that empties the field, in your language." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA combobox pattern: focus stays in the field, the arrow keys move through the suggestions, Enter picks and Escape closes.</li>
          <li>Screen readers hear how many suggestions are left as you type.</li>
          <li>What you type stays when you leave, even when it matches nothing: it&apos;s a text field first.</li>
          <li>The cross that empties it is a named button, and shows only while there&apos;s text.</li>
          <li>With reduced motion on, the list fades instead of unrolling.</li>
        </>
      }
    >
      <Subsection title="Groups and other words" lead='keywords find a suggestion by words it doesn&apos;t show: try "theme" or "animation".'>
        <Preview
          label="Groups example"
          className="min-h-90 items-start"
          code={
            <CodeBlock
              code={`<Autocomplete
  label="Search the docs"
  items={[
    { type: "group", label: "Recent", items: ["date picker", "floating label"] },
    { type: "group", label: "Popular", items: [{ value: "dark mode", keywords: ["theme"] }, "focus ring"] },
  ]}
/>`}
              lang="tsx"
              label="search.tsx"
            />
          }
        >
          <Autocomplete label="Search the docs" items={SEARCHES} className="w-full max-w-80" />
        </Preview>
      </Subsection>
      <Subsection title="Error and disabled">
        <Preview
          label="Error and disabled example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<Autocomplete label="City" items={cities} defaultValue="Atlantis" error="We can't find that city." />
<Autocomplete label="City" items={cities} defaultValue="Lisbon" disabled />`}
              lang="tsx"
              label="trip.tsx"
            />
          }
        >
          <Autocomplete label="City" items={CITIES} defaultValue="Atlantis" error="We can't find that city." className="w-full max-w-80" />
          <Autocomplete label="City" items={CITIES} defaultValue="Lisbon" disabled className="w-full max-w-80" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
