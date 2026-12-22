import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Fieldset, FieldsetRow } from "@/registry/fieldset/fieldset"
import { Input } from "@/registry/input/input"
import { NativeSelect } from "@/registry/native-select/native-select"

const DESCRIPTION = "Fields that belong together, under one name. Turn the set off and every field in it goes off too."

export const metadata: Metadata = { title: "Fieldset", description: DESCRIPTION }

export default function FieldsetPage() {
  return (
    <ItemPage
      name="fieldset"
      title="Fieldset"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For an address, a card, a set of preferences: fields that only make sense together. The legend names the set, and a row puts two fields side by side where there's room."
      preview={
        <Fieldset legend="Shipping address" description="Where the parcel goes. We don't share it." className="w-full max-w-md">
          <Input label="Street" name="street" autoComplete="street-address" />
          <FieldsetRow>
            <Input label="City" name="city" autoComplete="address-level2" />
            <Input label="Postcode" name="postcode" autoComplete="postal-code" />
          </FieldsetRow>
          <NativeSelect label="Country" name="country" autoComplete="country" defaultValue="PT">
            <option value="FR">France</option>
            <option value="MA">Morocco</option>
            <option value="PT">Portugal</option>
          </NativeSelect>
        </Fieldset>
      }
      previewCode={`<Fieldset legend="Shipping address" description="Where the parcel goes. We don't share it.">
  <Input label="Street" name="street" autoComplete="street-address" />
  <FieldsetRow>
    <Input label="City" name="city" autoComplete="address-level2" />
    <Input label="Postcode" name="postcode" autoComplete="postal-code" />
  </FieldsetRow>
  <NativeSelect label="Country" name="country" defaultValue="PT">…</NativeSelect>
</Fieldset>`}
      install="It lands in components/ily2a/fieldset.tsx and installs UI SDK for you. Bring the fields you put in it."
      usage={`import { Fieldset, FieldsetRow } from "@/components/ily2a/fieldset"
import { Input } from "@/components/ily2a/input"

export function CardFields() {
  return (
    <Fieldset legend="Card">
      <Input label="Card number" name="card" autoComplete="cc-number" inputMode="numeric" />
      <FieldsetRow>
        <Input label="Expiry" name="expiry" autoComplete="cc-exp" placeholder="MM/YY" />
        <Input label="CVC" name="cvc" autoComplete="cc-csc" inputMode="numeric" />
      </FieldsetRow>
    </Fieldset>
  )
}`}
      usageLabel="components/card-fields.tsx"
      propsLead="Also takes a fieldset's own props, like name and form. FieldsetRow is a div."
      props={[
        { name: "legend", type: "ReactNode", default: "–", description: "Names the set. Screen readers read it as focus enters." },
        { name: "description", type: "ReactNode", default: "–", description: "A line under the legend, read with it." },
        { name: "disabled", type: "boolean", default: "false", description: "Turns off every field in the set, and leaves them out of the form." },
        { name: "className", type: "string", default: "–", description: "On the set, like a width. A FieldsetRow puts its fields side by side once the set is 28rem wide." },
      ]}
      a11y={
        <>
          <li>A real fieldset with its legend first, so the set is named before scripts run.</li>
          <li>The description is tied to the set, and read after the legend.</li>
          <li>disabled reaches every field inside, the browser&apos;s own way, and the legend dims with them.</li>
          <li>A row stacks its fields where the set is narrow, whatever the window, so the tab order and the reading order stay the same.</li>
        </>
      }
    >
      <Subsection title="Disabled" lead="One prop on the set turns every field in it off, and the form leaves them out.">
        <Preview
          label="Disabled example"
          code={
            <CodeBlock
              code={`<Fieldset legend="Billing address" description="The same as shipping." disabled>
  <Input label="Street" name="billing-street" defaultValue="Rua das Flores 12" />
  <Input label="City" name="billing-city" defaultValue="Porto" />
</Fieldset>`}
              lang="tsx"
              label="billing.tsx"
            />
          }
        >
          <Fieldset legend="Billing address" description="The same as shipping." disabled className="w-full max-w-md">
            <Input label="Street" name="billing-street" defaultValue="Rua das Flores 12" />
            <Input label="City" name="billing-city" defaultValue="Porto" />
          </Fieldset>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
