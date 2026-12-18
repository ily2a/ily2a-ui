import type { Metadata } from "next"
import { ItemPage } from "@/components/docs/component-page"
import { Accordion, AccordionItem } from "@/registry/accordion/accordion"

const DESCRIPTION = "Rows that open and close smoothly to the height of what's in them."

export const metadata: Metadata = { title: "Accordion", description: DESCRIPTION }

export default function AccordionPage() {
  return (
    <ItemPage
      name="accordion"
      title="Accordion"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="Good for questions and answers. One row is open at a time, unless you say otherwise. For a single panel, use the Collapsible."
      previewClassName="min-h-80 items-start"
      preview={
        <Accordion defaultValue={["yours"]} className="max-w-110">
          <AccordionItem value="yours" title="Is the code mine?" headingLevel={3}>
            Yes. The CLI copies it into your project, and it&apos;s MIT.
          </AccordionItem>
          <AccordionItem value="theme" title="Will it match my app?" headingLevel={3}>
            It reads your shadcn theme, light and dark. Change --primary and everything follows.
          </AccordionItem>
          <AccordionItem value="updates" title="What about updates?" headingLevel={3}>
            Run the same command again. It shows you what changed before it overwrites anything.
          </AccordionItem>
        </Accordion>
      }
      previewCode={`<Accordion defaultValue={["yours"]}>
  <AccordionItem value="yours" title="Is the code mine?">
    Yes. The CLI copies it into your project, and it's MIT.
  </AccordionItem>
  <AccordionItem value="theme" title="Will it match my app?">
    It reads your shadcn theme, light and dark.
  </AccordionItem>
  <AccordionItem value="updates" title="What about updates?">
    Run the same command again.
  </AccordionItem>
</Accordion>`}
      install="It lands in components/ily2a/accordion.tsx and installs UI SDK for you."
      usage={`import { Accordion, AccordionItem } from "@/components/ily2a/accordion"

export default function Page() {
  return (
    <Accordion multiple hiddenUntilFound>
      <AccordionItem title="How long does it take?">Two weeks.</AccordionItem>
      <AccordionItem title="How much is it?">It depends.</AccordionItem>
    </Accordion>
  )
}`}
      usageLabel="app/faq/page.tsx"
      propsLead="title and headingLevel go on AccordionItem, the rest on Accordion. Both take UI SDK's other Accordion props."
      props={[
        { name: "title", type: "ReactNode", default: "–", description: "The row that opens and closes." },
        { name: "headingLevel", type: "2 to 6", default: "3", description: "The heading the title is in, to fit your page's outline." },
        { name: "defaultValue", type: "string[]", default: "–", description: "The items open at first." },
        { name: "multiple", type: "boolean", default: "false", description: "Lets several be open at once." },
        { name: "hiddenUntilFound", type: "boolean", default: "false", description: "Lets the browser's find in page look inside closed rows, and opens the one it finds." },
      ]}
      a11y={
        <>
          <li>Each title is a button inside a heading, and says whether its row is open.</li>
          <li>The content of a closed row can&apos;t be tabbed into.</li>
          <li>With reduced motion on, rows open at once.</li>
        </>
      }
    />
  )
}
