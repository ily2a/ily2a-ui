import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "For one value or a range. The thumb opens round its number while you drag it, and the track gives a little when you pull past an end."

export const metadata: Metadata = { title: "Slider for SwiftUI", description: DESCRIPTION }

export default function SliderSwiftPage() {
  return (
    <SwiftPage
      item="swift-slider"
      web="/docs/components/slider"
      title="Slider"
      description={DESCRIPTION}
      clip={{ name: "slider", label: "A volume thumb is dragged up and back, opening round its number. Then both thumbs of a price range move, in euros.", width: 1206, height: 550 }}
      clipCode={`@State private var volume = 40.0
@State private var price = 40.0...120.0

Ily2aSlider("Volume", value: $volume)
Ily2aSlider("Price", range: $price, in: 0...200, step: 5, thumbLabels: ("Lowest price", "Highest price")) {
    $0.formatted(.currency(code: "EUR").precision(.fractionLength(0)))
}`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var volume = 40.0

    var body: some View {
        Ily2aSlider("Volume", value: $volume)
    }
}`}
      examples={[
        {
          title: "A range",
          lead: "Two thumbs that stop at each other. Name each one for VoiceOver.",
          file: "Price.swift",
          code: `@State private var price = 40.0...120.0

Ily2aSlider("Price", range: $price, in: 0...200, thumbLabels: ("Lowest price", "Highest price"))`,
        },
        {
          title: "Your own units",
          lead: "The last closure writes the number: beside the label, in the thumb, and for VoiceOver.",
          file: "Zoom.swift",
          code: `@State private var zoom = 1.0

Ily2aSlider("Zoom", value: $zoom, in: 0.5...4, step: 0.1) {
    $0.formatted(.percent.precision(.fractionLength(0)))
}`,
        },
        {
          title: "Error and disabled",
          file: "Storage.swift",
          code: `@State private var storage = 90.0

VStack(spacing: 24) {
    Ily2aSlider("Storage", value: $storage, error: "You've got 80 GB left.")
    Ily2aSlider("Bass", value: $storage).disabled(true)
}`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Above the track, and its name. It comes first, without a name." },
        { name: "value", type: "Binding<Double>", default: "–", description: "For one thumb." },
        { name: "range", type: "Binding<ClosedRange<Double>>", default: "–", description: "In place of value, for two." },
        { name: "in", type: "ClosedRange<Double>", default: "0...100", description: "Its two ends." },
        { name: "step", type: "Double?", default: "1", description: "The values it stops at, counted from the start. With nil, it stops anywhere." },
        { name: "thumbLabels", type: "(LocalizedStringKey, LocalizedStringKey)", default: "(\"Minimum\", \"Maximum\")", description: "Tells a range's two thumbs apart for VoiceOver." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the track." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The slider shows as invalid while it's set." },
        { name: "format", type: "(Double) -> String", default: "up to two decimals", description: "How the number reads." },
      ]}
      differences={
        <>
          <li>It&apos;s called Ily2aSlider: a type named Slider would replace Apple&apos;s everywhere in your app.</li>
          <li>A range has two thumbs. On the web there can be more.</li>
          <li>A swipe up or down that starts on it scrolls the page.</li>
          <li>There&apos;s no <Code>onValueCommit</Code>: the binding follows the finger.</li>
          <li>In a language that reads from right to left, its start stays on the left.</li>
        </>
      }
      a11y={
        <>
          <li>Each thumb is a value VoiceOver changes with a swipe up or down, by a step, or a tenth of the way when there&apos;s no step.</li>
          <li>VoiceOver hears your format, like €40.</li>
          <li>A thumb takes a 44-point touch, and the whole track can be dragged.</li>
          <li>The number and the label stack when a large text size leaves no room for both.</li>
          <li>With Reduce Motion on, the thumb opens without stretching, and the ends don&apos;t give.</li>
        </>
      }
    />
  )
}
