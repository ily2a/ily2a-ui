import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Tabs that switch what's under them or beside them. A thumb slides to the one you pick."

export const metadata: Metadata = { title: "Tabs for SwiftUI", description: DESCRIPTION }

export default function TabsSwiftPage() {
  return (
    <SwiftPage
      item="swift-tabs"
      web="/docs/components/tabs"
      title="Tabs"
      description={DESCRIPTION}
      clip={{ name: "tabs", label: "The thumb slides from Design to Build it, then Ship, and back. The line under the tabs changes with it.", width: 1206, height: 342 }}
      clipCode={`@State private var step = "design"

Tabs("Process", selection: $step) {
    Text("Design").tag("design")
    Text("Build it").tag("build")
    Text("Ship").tag("ship")
} panel: { step in
    Text(step == "design" ? "Draw it until it's obvious." : step == "build" ? "Then make it move like it should." : "Then let people break it.")
}`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var tab = "code"

    var body: some View {
        Tabs("Example", selection: $tab) {
            Text("Preview").tag("preview")
            Text("Code").tag("code")
        } panel: { tab in
            Text(tab == "code" ? "The code." : "The preview.")
        }
    }
}`}
      examples={[
        {
          title: "Down the side",
          lead: "With axis: .vertical they stand beside what they switch.",
          file: "Settings.swift",
          code: `@State private var page = "you"

Tabs("Settings", selection: $page, axis: .vertical) {
    Text("You").tag("you")
    Text("Alerts").tag("alerts")
} panel: { page in
    Text(page == "you" ? "Your name and photo." : "When to bother you.")
}`,
        },
        {
          title: "Only the tabs",
          lead: "Leave the panel out when what they switch is somewhere else.",
          file: "Feed.swift",
          code: `@State private var feed = "all"

Tabs("Feed", selection: $feed) {
    Text("All").tag("all")
    Text("Following").tag("following")
}`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names the tabs for VoiceOver. It isn't shown. It comes first, without a name." },
        { name: "selection", type: "Binding<Value>", default: "–", description: "The picked tab's tag." },
        { name: "axis", type: "Axis", default: ".horizontal", description: "Side by side, or one under the other." },
        { name: "content", type: "() -> some View", default: "–", description: "The tabs. Tag each with its value." },
        { name: "panel", type: "(Value) -> some View", default: "–", description: "What the picked tab shows. It can be left out." },
      ]}
      differences={
        <>
          <li>One closure makes the panel from the picked value, where the web has a TabsPanel for each.</li>
          <li>There&apos;s no <Code>activation</Code>: there are no arrow keys to wait after.</li>
          <li>To dim one tab, there&apos;s nothing of its own here. <Code>.disabled</Code> works on them all.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver hears a tab bar with your label&apos;s name, and which tab is selected.</li>
          <li>Too wide for its place, the row scrolls and keeps the pick in view.</li>
          <li>At the largest text sizes, tabs down the side go back on top, where there&apos;s room to read.</li>
          <li>With Reduce Motion on, the thumb jumps instead of sliding.</li>
        </>
      }
    />
  )
}
