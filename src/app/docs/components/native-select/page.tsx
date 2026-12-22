import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { NativeSelect } from "@/registry/native-select/native-select"

const DESCRIPTION = "The browser's own select in the Input's field. On a phone, it opens the phone's own picker."

export const metadata: Metadata = { title: "Native select", description: DESCRIPTION }

export default function NativeSelectPage() {
  return (
    <ItemPage
      name="native-select"
      title="Native select"
      description={DESCRIPTION}
      tags={["UI SDK", "Motion 15", "shadcn registry"]}
      lead="The field looks like the Select's, but the list is the browser's: the wheel on an iPhone, the sheet on Android. It works before scripts load, and in any form. For a list in your theme, with groups you style, use the Select."
      preview={
        <NativeSelect label="Country" name="country" className="w-full max-w-80">
          <option value="" />
          <option value="fr">France</option>
          <option value="ma">Morocco</option>
          <option value="pt">Portugal</option>
          <option value="es">Spain</option>
        </NativeSelect>
      }
      previewCode={`<NativeSelect label="Country" name="country">
  <option value="" />
  <option value="fr">France</option>
  <option value="ma">Morocco</option>
  <option value="pt">Portugal</option>
</NativeSelect>`}
      install="It lands in components/ily2a/native-select.tsx and brings the Input along, whose label and outline it shares."
      usage={`import { NativeSelect } from "@/components/ily2a/native-select"

export default function Page() {
  return (
    <form action="/api/address">
      <NativeSelect label="Country" name="country" required>
        <option value="" />
        <option value="fr">France</option>
        <option value="ma">Morocco</option>
      </NativeSelect>
    </form>
  )
}`}
      usageLabel="app/address/page.tsx"
      propsLead="Also takes a select's own props: name, value, defaultValue, onChange, required, form, autoComplete…"
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "The floating label. It rests in the field while the picked option is empty." },
        { name: "children", type: "ReactNode", default: "–", description: "<option> and <optgroup>, as in any select. Start with <option value=\"\" /> to leave the field empty until something is picked." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the field." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The field shows as invalid while it's set." },
        { name: "disabled", type: "boolean", default: "false", description: "Dims the field. It can't be picked, and the form leaves it out." },
      ]}
      a11y={
        <>
          <li>A real select, named by its label. Every browser and screen reader already knows it.</li>
          <li>Arrow keys, typing, and Enter work as the system has them. On a phone, the system picker opens.</li>
          <li>The error is tied to the field with aria-describedby, and the field is marked invalid while it shows.</li>
          <li>A form reset puts the label back where it belongs.</li>
        </>
      }
    >
      <Subsection title="Groups and a picked option" lead="optgroup names a set of options. A defaultValue starts with the label floated.">
        <Preview
          label="Groups example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<NativeSelect label="Time zone" defaultValue="Europe/Lisbon">
  <optgroup label="Europe">
    <option value="Europe/Lisbon">Lisbon</option>
    <option value="Europe/Paris">Paris</option>
  </optgroup>
  <optgroup label="Africa">
    <option value="Africa/Casablanca">Casablanca</option>
  </optgroup>
</NativeSelect>`}
              lang="tsx"
              label="time-zone.tsx"
            />
          }
        >
          <NativeSelect label="Time zone" defaultValue="Europe/Lisbon" className="w-full max-w-80">
            <optgroup label="Europe">
              <option value="Europe/Lisbon">Lisbon</option>
              <option value="Europe/Paris">Paris</option>
              <option value="Europe/Berlin">Berlin</option>
            </optgroup>
            <optgroup label="Africa">
              <option value="Africa/Casablanca">Casablanca</option>
              <option value="Africa/Lagos">Lagos</option>
            </optgroup>
          </NativeSelect>
        </Preview>
      </Subsection>
      <Subsection title="Error and disabled">
        <Preview
          label="Error and disabled example"
          className="flex-col gap-6"
          code={
            <CodeBlock
              code={`<NativeSelect label="Size" defaultValue="xl" error="Sold out in this size.">…</NativeSelect>
<NativeSelect label="Size" defaultValue="m" disabled>…</NativeSelect>`}
              lang="tsx"
              label="size.tsx"
            />
          }
        >
          <NativeSelect label="Size" defaultValue="xl" error="Sold out in this size." className="w-full max-w-80">
            <option value="s">Small</option>
            <option value="m">Medium</option>
            <option value="xl">Extra large</option>
          </NativeSelect>
          <NativeSelect label="Size" defaultValue="m" disabled className="w-full max-w-80">
            <option value="s">Small</option>
            <option value="m">Medium</option>
            <option value="xl">Extra large</option>
          </NativeSelect>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
