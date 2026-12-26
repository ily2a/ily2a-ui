import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A button for what can't be undone: it fills while you hold it, and acts once it's full."

export const metadata: Metadata = { title: "Hold to confirm for SwiftUI", description: DESCRIPTION }

export default function HoldButtonSwiftPage() {
  return (
    <SwiftPage
      item="swift-hold-button"
      web="/docs/components/hold-button"
      title="Hold to confirm"
      description={DESCRIPTION}
      clip={{ name: "hold-button", label: "A quick tap on Hold to delete only shows Keep holding. Held, it fills with red and ends on a tick. Hold to pay does the same in the theme's colour.", width: 1206, height: 252 }}
      clipCode={`HoldButton("Hold to delete") { }
HoldButton("Hold to pay", tone: .primary) { }`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        HoldButton("Hold to delete") {
            print("Deleted")
        }
    }
}`}
      examples={[
        {
          title: "Your own words and time",
          lead: "The hint shows after a quick tap. Keep the hold long enough to change your mind in.",
          file: "Pay.swift",
          code: `HoldButton("Hold to send", hint: "A little longer", tone: .primary, seconds: 0.8) {
    print("Sent")
}`,
        },
        {
          title: "Full width",
          lead: "As wide as what it's in, like a Button in a Dialog.",
          file: "Delete.swift",
          code: `HoldButton("Hold to delete the project") { }
    .environment(\\.ily2aFullWidth, true)`,
        },
      ]}
      props={[
        { name: "title", type: "LocalizedStringKey", default: "–", description: "What it says. It comes first, without a name." },
        { name: "hint", type: "LocalizedStringKey", default: "\"Keep holding\"", description: "Shown for a moment after a quick tap." },
        { name: "tone", type: ".destructive | .primary", default: ".destructive", description: "Its colour." },
        { name: "seconds", type: "Double", default: "1.2", description: "How long to hold it." },
        { name: "action", type: "() -> Void", default: "–", description: "Runs once it's full." },
      ]}
      differences={
        <>
          <li>It doesn&apos;t wait for your work: the tick comes as soon as it&apos;s full. On the web, a promise gets a spinner first.</li>
          <li>It has one height, and <Code>tone</Code> in place of <Code>variant</Code>.</li>
          <li>VoiceOver asks for the second tap out loud. On the web, the button shows it too.</li>
        </>
      }
      a11y={
        <>
          <li>With VoiceOver or Switch Control, there&apos;s no holding: the first tap asks to tap again, and the second acts.</li>
          <li>Confirm now is in VoiceOver&apos;s actions, for one step.</li>
          <li>The fill isn&apos;t the only sign: it ends on a tick, and a tap you can feel.</li>
          <li>With Reduce Motion on, it doesn&apos;t shrink under the finger, and the tick appears at once.</li>
        </>
      }
    />
  )
}
