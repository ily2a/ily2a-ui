import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A style for SwiftUI's own Toggle: the thumb stretches while it's held, slides over, then draws its tick."

export const metadata: Metadata = { title: "Switch for SwiftUI", description: DESCRIPTION }

export default function SwitchSwiftPage() {
  return (
    <SwiftPage
      item="swift-switch"
      web="/docs/components/switch"
      title="Switch"
      description={DESCRIPTION}
      clip={{ name: "switch", label: "Weekly digest is switched on, Reduce the noise off and on again, and Weekly digest back off. Each thumb slides over and draws its tick.", width: 1206, height: 424 }}
      clipCode={`@State private var quiet = true
@State private var digest = false

VStack(spacing: 12) {
    Toggle(isOn: $quiet) {
        Text("Reduce the noise")
        Text("Only replies and mentions.")
    }
    Toggle("Weekly digest", isOn: $digest)
}
.toggleStyle(.ily2aSwitch)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var digest = false

    var body: some View {
        Toggle("Weekly digest", isOn: $digest)
            .toggleStyle(.ily2aSwitch)
    }
}`}
      examples={[
        {
          title: "Alone",
          lead: "Hide the label and it's just the switch. Keep the words: VoiceOver still reads them.",
          file: "Player.swift",
          code: `@State private var sound = true

Toggle("Sound", isOn: $sound)
    .labelsHidden()
    .toggleStyle(.ily2aSwitch)`,
        },
        {
          title: "Error and disabled",
          file: "Settings.swift",
          code: `@State private var backup = false
@State private var location = true

VStack {
    Toggle("Back up", isOn: $backup)
        .ily2aError("There's no room left.")
    Toggle("Location", isOn: $location)
        .disabled(true)
}
.toggleStyle(.ily2aSwitch)`,
        },
      ]}
      propsLead="Everything SwiftUI's Toggle takes still works."
      props={[
        { name: ".toggleStyle(.ily2aSwitch)", type: "ToggleStyle", default: "–", description: "On one Toggle, or once on the view around many. The label starts the row and the switch ends it." },
        { name: ".labelsHidden()", type: "modifier", default: "–", description: "SwiftUI's own: only the switch shows." },
        { name: ".ily2aError(_:)", type: "String?", default: "nil", description: "What's wrong. The switch shows as invalid while it's set, with the line under it." },
      ]}
      differences={
        <>
          <li>It&apos;s a style, not a component, so the label and the state are SwiftUI&apos;s.</li>
          <li>A description is a second <Code>Text</Code> in the label, and the error is a modifier.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the row as one toggle: its name, its line, and On or Off.</li>
          <li>The tick says on without the colour.</li>
          <li>The whole row is the tap, and it&apos;s never less than 44 points tall.</li>
          <li>An error is read out the moment it&apos;s set.</li>
          <li>With Reduce Motion on, it flips without stretching, sliding, or drawing.</li>
        </>
      }
    />
  )
}
