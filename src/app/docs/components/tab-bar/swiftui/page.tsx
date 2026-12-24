import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Your app's pages under a glass bar that floats over them, and makes way for the keyboard."

export const metadata: Metadata = { title: "Tab bar for SwiftUI", description: DESCRIPTION }

export default function TabBarSwiftPage() {
  return (
    <SwiftPage
      item="swift-tab-bar"
      web="/docs/components/tab-bar"
      title="Tab bar"
      description={DESCRIPTION}
      clip={{ name: "tab-bar", label: "The thumb glides from Home to Search, Inbox, and You as each is tapped, and the page above changes with it. Then back to Home.", width: 1206, height: 1440 }}
      clipCode={`@State private var page = "home"
let home = Glyph("M4 11L12 4L20 11V20H4Z")

FloatingTabBar("Main", selection: $page, items: [
    TabBarItem("Home", icon: home, value: "home"),
    TabBarItem("Inbox", icon: .inbox, value: "inbox", badge: 3),
]) { page in
    switch page {
    case "home": Text("Home")
    default: Text("Inbox")
    }
}`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var page = "home"
    let home = Glyph("M4 11L12 4L20 11V20H4Z")

    var body: some View {
        FloatingTabBar("Main", selection: $page, items: [
            TabBarItem("Home", icon: home, value: "home"),
            TabBarItem("Inbox", icon: .inbox, value: "inbox"),
        ]) { page in
            ScrollView { Text(page) }
        }
    }
}`}
      examples={[
        {
          title: "With Apple's navigation",
          lead: "A NavigationStack doesn't pass the bar's room on to its pages. Put aboveTabBar() on each one, and its end clears the bar.",
          file: "Inbox.swift",
          code: `NavigationStack {
    List(1..<21) { Text("Letter \\($0)") }
        .navigationTitle("Inbox")
        .aboveTabBar()
}`,
        },
        {
          title: "Back to the top",
          lead: "A tap on the page you're already on calls onReselect.",
          file: "Feed.swift",
          code: `@State private var page = "home"
@State private var place = ScrollPosition()
let home = Glyph("M4 11L12 4L20 11V20H4Z")

FloatingTabBar("Main", selection: $page, items: [TabBarItem("Home", icon: home, value: "home")]) { _ in
    ScrollView { Text("A long page") }.scrollPosition($place)
} onReselect: { _ in
    withAnimation { place.scrollTo(edge: .top) }
}`,
        },
        {
          title: "A button beside the pages",
          lead: "What you put in end sits in the bar, after the pages.",
          file: "Write.swift",
          code: `@State private var page = "home"
let home = Glyph("M4 11L12 4L20 11V20H4Z")

FloatingTabBar("Main", selection: $page, items: [TabBarItem("Home", icon: home, value: "home")]) { page in
    Text(page)
} end: {
    Button { } label: { Glyph.plus.icon(20) }
        .buttonStyle(.ily2a(size: .icon))
        .accessibilityLabel("Write a note")
}`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names the bar for VoiceOver. It comes first, without a name." },
        { name: "selection", type: "Binding<Value>", default: "–", description: "The page that's open." },
        { name: "items", type: "[TabBarItem]", default: "–", description: "The pages: TabBarItem(_ title, icon:, value:, badge:). Three to five fit on a phone. A badge of zero shows nothing." },
        { name: "page", type: "(Value) -> some View", default: "–", description: "What each one shows. It's made the first time it's opened, and stays as you left it." },
        { name: "end", type: "() -> some View", default: "–", description: "After the pages, like a button to write something new." },
        { name: "onReselect", type: "((Value) -> Void)?", default: "nil", description: "Runs when the page you're on is tapped again." },
      ]}
      a11y={
        <>
          <li>VoiceOver reads it as a tab bar, says which page is on, and reads a badge as 3 new.</li>
          <li>The bar keeps its size when the text grows, as Apple&apos;s does. Hold an item then, and it shows big in the middle of the screen.</li>
          <li>A page that isn&apos;t open is out of VoiceOver&apos;s way.</li>
          <li>With Reduce Transparency on, the glass is a solid card. With Increase Contrast on, its edge is stronger.</li>
          <li>With Reduce Motion on, the thumb moves without gliding.</li>
        </>
      }
    />
  )
}
