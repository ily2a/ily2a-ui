import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A number you type or step, with digits that roll when it changes."

export const metadata: Metadata = { title: "Number input for SwiftUI", description: DESCRIPTION }

export default function NumberInputSwiftPage() {
  return (
    <SwiftPage
      item="swift-number-input"
      web="/docs/components/number-input"
      title="Number input"
      description={DESCRIPTION}
      clip={{ name: "number-input", label: "Guests goes from 2 to 5 with the plus button, then back down. Only the digit rolls.", width: 1206, height: 324 }}
      clipCode={`@State private var guests: Double? = 2

NumberInput("Guests", value: $guests, in: 1...8, description: "Eight at most.")`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var guests: Double? = 2

    var body: some View {
        NumberInput("Guests", value: $guests, in: 1...8)
    }
}`}
      examples={[
        {
          title: "Fractions",
          lead: "fraction is how many digits it keeps after the point.",
          file: "Weight.swift",
          code: `@State private var weight: Double?

NumberInput("Weight in kilos", value: $weight, in: 0...50, step: 0.5, fraction: 1, prompt: "2.5")`,
        },
      ]}
      propsLead="The number pads have no return key, so give people a way to put them away, like .scrollDismissesKeyboard(.interactively)."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "value", type: "Binding<Double?>", default: "–", description: "The number. It's nil while the field is empty." },
        { name: "in", type: "ClosedRange<Double>", default: "0...1_000_000", description: "The least and the most it takes. What's typed past them comes back when the field is left." },
        { name: "step", type: "Double", default: "1", description: "How far one press goes. Held down, it goes on." },
        { name: "fraction", type: "Int", default: "0", description: "How many digits it keeps after the point." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "An example, shown on focus while it's empty." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the field." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The field shows as invalid while it's set." },
      ]}
      differences={
        <>
          <li>There&apos;s no <Code>format</Code> for a price or a percent. Say the unit in the label.</li>
          <li>It always has a least and a most.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver hears a text field named by its label, and a swipe up or down steps it.</li>
          <li>The buttons are named Decrease and Increase, with the label after, and each one takes a 44-point tap.</li>
          <li>The keyboard is the phone&apos;s number pad, with a point when it takes fractions.</li>
          <li>An error is read out the moment it&apos;s set.</li>
          <li>With Reduce Motion on, the number just changes.</li>
        </>
      }
    />
  )
}
