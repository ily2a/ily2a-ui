import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A style for SwiftUI's own Toggle: a button that stays on until it's pressed again. And groups, with a thumb that slides to the pick."

export const metadata: Metadata = { title: "Toggle for SwiftUI", description: DESCRIPTION }

export default function ToggleSwiftPage() {
  return (
    <SwiftPage
      item="swift-toggle"
      web="/docs/components/toggle"
      title="Toggle"
      description={DESCRIPTION}
      clip={{ name: "toggle", label: "Italic and Wrap lines are pressed on, then the thumb of a text alignment group slides from Left to Right, Center, and back.", width: 1206, height: 450 }}
      clipCode={`@State private var bold = true
@State private var wraps = false
@State private var alignment: String? = "left"

HStack(spacing: 12) {
    Toggle(isOn: $bold) {
        Label("Bold", systemImage: "bold").labelStyle(.iconOnly)
    }
    Toggle("Wrap lines", isOn: $wraps)
}
.toggleStyle(.ily2a)

ToggleGroup("Text alignment", selection: $alignment) {
    Text("Left").tag("left")
    Text("Center").tag("center")
    Text("Right").tag("right")
}`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var pinned = false

    var body: some View {
        Toggle("Pin", isOn: $pinned)
            .toggleStyle(.ily2a)
    }
}`}
      examples={[
        {
          title: "One out of a few",
          lead: "Tag each one with its value. Pressing the pick lets it go, so the selection is optional. For tabs that change what's on the page, use Tabs.",
          file: "ViewSwitch.swift",
          code: `@State private var view: String? = "grid"

ToggleGroup("View", selection: $view) {
    Text("Grid").tag("grid")
    Text("List").tag("list")
}`,
        },
        {
          title: "Several at once",
          lead: "Give it a Set, and each one keeps its own fill.",
          file: "Days.swift",
          code: `@State private var days: Set = ["Mon", "Tue", "Thu"]

ToggleGroup("Days I work", selection: $days) {
    ForEach(["Mon", "Tue", "Wed", "Thu", "Fri"], id: \\.self) { day in
        Text(day).tag(day)
    }
}`,
        },
        {
          title: "Sizes",
          lead: "36, 44, or 56 points tall. A small one still takes a 44-point tap.",
          file: "Sizes.swift",
          code: `@State private var pinned = false

HStack {
    Toggle("Pin", isOn: $pinned).toggleStyle(.ily2a(size: .sm))
    Toggle("Pin", isOn: $pinned).toggleStyle(.ily2a)
    Toggle("Pin", isOn: $pinned).toggleStyle(.ily2a(size: .lg))
}`,
        },
      ]}
      props={[
        { name: ".toggleStyle(.ily2a)", type: "ToggleStyle", default: "–", description: "The look, for SwiftUI's Toggle. .ily2a(size:) sets its height." },
        { name: "ToggleGroup", type: "(_ label, selection:, size:, content:)", default: "–", description: "Toggles that share a value. The label names it for VoiceOver." },
        { name: "selection", type: "Binding<Value?> | Binding<Set<Value>>", default: "–", description: "The pick, or a Set for several at once." },
        { name: "size", type: ".sm | .default | .lg", default: ".default", description: "36, 44, or 56 points tall." },
      ]}
      differences={
        <>
          <li>A group&apos;s selection is one optional value, or a Set, where the web always has a list.</li>
          <li>There&apos;s no <Code>deselectable</Code>: pressing the pick always lets it go. To keep one on, put the old value back in your binding.</li>
          <li>Groups only run across. Too wide for its place, a group scrolls sideways.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver hears a Toggle as a switch, on or off, and a group&apos;s pick as selected.</li>
          <li>With only an icon, use a Label with .iconOnly, so it still has a name.</li>
          <li>With Increase Contrast on, the edges get stronger.</li>
          <li>With Reduce Motion on, the thumb jumps instead of sliding, and nothing dips under a press.</li>
        </>
      }
    />
  )
}
