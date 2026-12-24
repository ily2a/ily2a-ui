import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Rows that open and close smoothly to the height of what's in them. Good for questions and answers."

export const metadata: Metadata = { title: "Accordion for SwiftUI", description: DESCRIPTION }

export default function AccordionSwiftPage() {
  return (
    <SwiftPage
      item="swift-accordion"
      web="/docs/components/accordion"
      title="Accordion"
      description={DESCRIPTION}
      clip={{ name: "accordion", label: "Three questions. Each one opens as the one before it closes, and their chevrons turn.", width: 1206, height: 720 }}
      clipCode={`Accordion(open: "yours") {
    AccordionItem("Is the code mine?", id: "yours") {
        Text("Yes. It's copied into your app, and it's yours to change.")
    }
    AccordionItem("Will it match my app?") {
        Text("Yes. It follows your theme's colours and corners.")
    }
    AccordionItem("What about updates?") {
        Text("Add it again, and it asks before it writes over your changes.")
    }
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Accordion {
            AccordionItem("Is the code mine?") {
                Text("Yes. It's copied into your app.")
            }
            AccordionItem("What about updates?") {
                Text("Add it again.")
            }
        }
    }
}`}
      examples={[
        {
          title: "Several at once",
          lead: "One row is open at a time, unless you say otherwise.",
          file: "Help.swift",
          code: `Accordion(open: "ship", multiple: true) {
    AccordionItem("Shipping", id: "ship") { Text("Two days, or three.") }
    AccordionItem("Returns") { Text("Within a month.") }
}`,
        },
      ]}
      propsLead="The first two are Accordion's, and the rest an AccordionItem's."
      props={[
        { name: "open", type: "AnyHashable?", default: "nil", description: "The id of the row that starts open." },
        { name: "multiple", type: "Bool", default: "false", description: "Lets several be open at once." },
        { name: "title", type: "LocalizedStringKey", default: "–", description: "The row that opens and closes. It comes first, without a name." },
        { name: "id", type: "AnyHashable?", default: "nil", description: "Names the row, for open." },
        { name: "content", type: "() -> some View", default: "–", description: "What's in the row." },
      ]}
      differences={
        <>
          <li><Code>open</Code> starts one row open. On the web, <Code>defaultValue</Code> can start several.</li>
          <li>The accordion looks after what&apos;s open by itself: there&apos;s no binding.</li>
          <li>There&apos;s no <Code>headingLevel</Code>, and no find in page to look inside closed rows.</li>
        </>
      }
      a11y={
        <>
          <li>Each title is a button and a heading that says Expanded or Collapsed, so VoiceOver can jump from one to the next.</li>
          <li>The titles grow with the reader&apos;s text size.</li>
          <li>With Reduce Motion on, rows open at once.</li>
        </>
      }
    />
  )
}
