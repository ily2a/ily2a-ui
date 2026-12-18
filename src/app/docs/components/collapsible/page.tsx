import type { Metadata } from "next"
import { CollapsibleDemo } from "@/components/demos/collapsible-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "One panel that opens and closes to the height of what's in it."

export const metadata: Metadata = { title: "Collapsible", description: DESCRIPTION }

export default function CollapsiblePage() {
  return (
    <ItemPage
      name="collapsible"
      title="Collapsible"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For a single stretch of detail under a button. For a set of them, use the Accordion."
      preview={<CollapsibleDemo />}
      previewCode={`<Collapsible>
  <CollapsibleTrigger>Show the files</CollapsibleTrigger>
  <CollapsiblePanel>The files land in your project, and you can change them.</CollapsiblePanel>
</Collapsible>`}
      install="It lands in components/ily2a/collapsible.tsx and installs UI SDK for you."
      usage={`import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ily2a/collapsible"

export function Files() {
  return (
    <Collapsible>
      <CollapsibleTrigger>Show the files</CollapsibleTrigger>
      <CollapsiblePanel>The files land in your project, and you can change them.</CollapsiblePanel>
    </Collapsible>
  )
}`}
      usageLabel="components/files.tsx"
      propsLead="defaultOpen, open and onOpenChange go on Collapsible. keepMounted and hiddenUntilFound go on the panel."
      props={[
        { name: "defaultOpen", type: "boolean", default: "false", description: "Open on the first render." },
        { name: "disabled", type: "boolean", default: "false", description: "The trigger stays in the tab order and does nothing." },
        { name: "keepMounted", type: "boolean", default: "false", description: "On the panel. Keeps what was typed in it while it is closed." },
        { name: "hiddenUntilFound", type: "boolean", default: "false", description: "On the panel. Lets find in page look inside, and opens it on a match." },
      ]}
      a11y={
        <>
          <li>The trigger is a button, and it says whether the panel is open.</li>
          <li>A closed panel cannot be tabbed into, unless keepMounted is set.</li>
          <li>The chevron is hidden. With reduced motion on, the panel opens at once.</li>
          <li>If the title belongs in the page outline, wrap the trigger in a heading.</li>
        </>
      }
    />
  )
}
