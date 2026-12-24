import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A style for SwiftUI's own ProgressView: a bar for how far a task has come, whose number turns into a tick at the end."

export const metadata: Metadata = { title: "Progress for SwiftUI", description: DESCRIPTION }

export default function ProgressSwiftPage() {
  return (
    <SwiftPage
      item="swift-progress"
      web="/docs/components/progress"
      title="Progress"
      description={DESCRIPTION}
      clip={{ name: "progress", label: "A bar goes to 25%, then 50%, then fills. Its number turns into a tick, and a reset takes it back to zero.", width: 1206, height: 450 }}
      clipCode={`@State private var done = 0.0

ProgressView("Exporting video", value: done)
    .progressViewStyle(.ily2a)
HStack(spacing: 12) {
    Button("Add 25%") { done = min(1, done + 0.25) }
    Button("Finish") { done = 1 }
    Button("Reset") { done = 0 }
}
.buttonStyle(.bordered)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var done = 0.4

    var body: some View {
        ProgressView("Exporting video", value: done)
            .progressViewStyle(.ily2a)
    }
}`}
      examples={[
        {
          title: "When it fails",
          lead: "Keep the value where it stopped and set an error. Clear it to carry on.",
          file: "Upload.swift",
          code: `ProgressView("Uploading", value: 0.6)
    .progressViewStyle(.ily2a)
    .ily2aError("The connection dropped.")`,
        },
        {
          title: "When nobody knows",
          lead: "Leave the value out, and a light crosses the track. As soon as you have one, it turns into the bar.",
          file: "Search.swift",
          code: `ProgressView("Looking for songs")
    .progressViewStyle(.ily2a)`,
        },
        {
          title: "Other numbers",
          lead: "ProgressView takes a total, and words of your own in place of the percentage.",
          file: "Files.swift",
          code: `ProgressView(value: 3, total: 12) {
    Text("Copying files")
} currentValueLabel: {
    Text("3 of 12")
}
.progressViewStyle(.ily2a)`,
        },
      ]}
      propsLead="The rest is SwiftUI's ProgressView: its label, value, total, and currentValueLabel."
      props={[
        { name: ".progressViewStyle(.ily2a)", type: "ProgressViewStyle", default: "–", description: "On one ProgressView, or once on the view around many." },
        { name: "value", type: "Double?", default: "nil", description: "How far it has come. The bar eases forward to it, and jumps back for a smaller one, like a reset." },
        { name: "total", type: "Double", default: "1", description: "Where it ends." },
        { name: "currentValueLabel", type: "() -> some View", default: "the percentage", description: "Words of your own, in place of the number." },
        { name: ".ily2aError(_:)", type: "String?", default: "nil", description: "It stopped: the bar turns red where it is, and this says why." },
      ]}
      differences={
        <>
          <li>It&apos;s a style, not a component, so the value and the label are SwiftUI&apos;s.</li>
          <li>The value goes from 0 to 1 unless you give a <Code>total</Code>. On the web it goes to 100.</li>
          <li>There&apos;s no <Code>getValueLabel</Code>: VoiceOver hears the percentage, whatever words you show.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver hears a progress bar with your label&apos;s name, and its percentage.</li>
          <li>An error is read out the moment it&apos;s set. Say what happened: red alone isn&apos;t enough.</li>
          <li>With Reduce Motion on, the bar jumps to each value, the tick is just there, and the crossing light stops: the whole bar is faintly lit instead.</li>
        </>
      }
    />
  )
}
