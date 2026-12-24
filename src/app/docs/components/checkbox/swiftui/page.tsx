import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A style for SwiftUI's own Toggle: a box whose tick draws itself on and erases itself off, with a mixed state and groups."

export const metadata: Metadata = { title: "Checkbox for SwiftUI", description: DESCRIPTION }

export default function CheckboxSwiftPage() {
  return (
    <SwiftPage
      item="swift-checkbox"
      web="/docs/components/checkbox"
      title="Checkbox"
      description={DESCRIPTION}
      clip={{ name: "checkbox", label: "Everything ticks all three boxes under it, then two are cleared, and its own mark goes from a tick to a dash.", width: 1206, height: 658 }}
      clipCode={`@State private var topics = [Topic(id: "Replies", isOn: true), Topic(id: "Releases"), Topic(id: "Tips")]

CheckboxGroup("Email me about") {
    Toggle("Everything", sources: $topics, isOn: \\.isOn)
    ForEach($topics) { $topic in
        Toggle(topic.id, isOn: $topic.isOn)
            .padding(.leading, 32)
    }
}`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var copy = true

    var body: some View {
        Toggle("Send me a copy", isOn: $copy)
            .toggleStyle(.ily2aCheckbox)
    }
}`}
      examples={[
        {
          title: "A line under the label",
          lead: "A second Text in the label is its description.",
          file: "Releases.swift",
          code: `@State private var releases = false

Toggle(isOn: $releases) {
    Text("Releases")
    Text("Once a month at most.")
}
.toggleStyle(.ily2aCheckbox)`,
        },
        {
          title: "A group with a select-all",
          lead: "CheckboxGroup names its boxes, and gives them the style. SwiftUI's Toggle with sources is the select-all: it turns them all on or off, and shows a dash while only some are on.",
          file: "Notifications.swift",
          code: `struct Topic: Identifiable {
    let id: String
    var isOn = false
}

@State private var topics = [Topic(id: "Replies"), Topic(id: "Releases"), Topic(id: "Tips")]

CheckboxGroup("Email me about") {
    Toggle("Everything", sources: $topics, isOn: \\.isOn)
    ForEach($topics) { $topic in
        Toggle(topic.id, isOn: $topic.isOn)
            .padding(.leading, 32)
    }
}`,
        },
        {
          title: "Error and disabled",
          lead: "Your own error turns the box and its message red.",
          file: "SignUp.swift",
          code: `@State private var agreed = false
@State private var beta = false

VStack(alignment: .leading) {
    Toggle("I've read the terms", isOn: $agreed)
        .ily2aError(agreed ? nil : "Tick this one to go on.")
    Toggle("Beta features", isOn: $beta)
        .disabled(true)
}
.toggleStyle(.ily2aCheckbox)`,
        },
      ]}
      propsLead="Everything SwiftUI's Toggle takes still works."
      props={[
        { name: ".toggleStyle(.ily2aCheckbox)", type: "ToggleStyle", default: "–", description: "On one Toggle, or once on the view around many." },
        { name: "CheckboxGroup", type: "(_ label, content:)", default: "–", description: "Checkboxes under one name. It sets the style for them." },
        { name: ".ily2aError(_:)", type: "String?", default: "nil", description: "What's wrong. The box shows as invalid while it's set, with the line under it." },
      ]}
      differences={
        <>
          <li>It&apos;s a style, not a component, so the label, the state, and the select-all are SwiftUI&apos;s.</li>
          <li>A description is a second <Code>Text</Code> in the label, and the error is a modifier.</li>
          <li>CheckboxGroup has no description, no error, and no list of picked values: each Toggle has its own.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the row as one toggle: its name, its line, and Checked, Not checked, or Mixed.</li>
          <li>The whole row is the tap, and it&apos;s never less than 44 points tall.</li>
          <li>A group is named by its label, and an error is read out the moment it&apos;s set.</li>
          <li>The box grows with the reader&apos;s text size, up to half as big again.</li>
          <li>With Reduce Motion on, the mark appears without drawing.</li>
        </>
      }
    />
  )
}
