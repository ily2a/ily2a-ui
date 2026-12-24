import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A row with a picture, a title, a line of text, and actions behind a swipe."

export const metadata: Metadata = { title: "Item for SwiftUI", description: DESCRIPTION }

export default function ItemSwiftPage() {
  return (
    <SwiftPage
      item="swift-item"
      web="/docs/components/item"
      title="Item"
      description={DESCRIPTION}
      clip={{ name: "item", label: "Ada's row is swiped aside, which shows Archive and Delete, and a tap closes it. Grace's is swiped all the way the other way, which pins it, then again to unpin it.", width: 1206, height: 720 }}
      clipCode={`let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

ItemGroup("Inbox") {
    ItemRow("Ada Lovelace", description: "The notes are ready.") { Avatar("Ada Lovelace") }
        .onPress { }
        .swipeable(trailing: [ItemAction("Delete", icon: bin, tone: .destructive) { }])
    ItemRow("Grace Hopper", description: "Found the bug.") { Avatar("Grace Hopper") } end: { Badge("New") }
        .onPress { }
}`}
      also="swift-avatar"
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        ItemRow("Ada Lovelace", description: "The notes are ready.") {
            Avatar("Ada Lovelace")
        }
        .onPress { print("Opened") }
    }
}`}
      examples={[
        {
          title: "Actions behind a swipe",
          lead: "The outer one comes first, and a long swipe runs it. Keep fullSwipe off when that would be too easy.",
          file: "Letters.swift",
          code: `let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

ItemRow("Alan Turing", description: "Can we talk about the machine?")
    .swipeable(
        leading: [ItemAction("Pin", icon: .plus, tone: .primary) { }],
        trailing: [ItemAction("Delete", icon: bin, tone: .destructive) { }],
        fullSwipe: false
    )`,
        },
        {
          title: "Three looks",
          lead: "Plain for a list, a line or glass for a row on its own.",
          file: "Looks.swift",
          code: `ItemRow("Plain")
ItemRow("Storage", description: "4 GB left", variant: .outline) { EmptyView() } end: { Badge("Nearly full") }
ItemRow("Plan", variant: .glass)`,
        },
      ]}
      propsLead="onPress and swipeable go right after the ItemRow, before any other modifier. In an ItemGroup, swiping a row closes the one that was open."
      props={[
        { name: "title", type: "LocalizedStringKey", default: "–", description: "It comes first, without a name." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the title." },
        { name: "variant", type: ".plain | .outline | .glass", default: ".plain", description: "How it looks on its own." },
        { name: "media", type: "() -> some View", default: "–", description: "Before the words, like an Avatar." },
        { name: "end", type: "() -> some View", default: "–", description: "After the words, like a time, a Badge, or a button." },
        { name: "onPress", type: "(() -> Void) -> ItemRow", default: "–", description: "Makes the row a button." },
        { name: "swipeable", type: "(leading:, trailing:, fullSwipe:)", default: "–", description: "Actions behind a swipe: ItemAction(_ title, icon:, tone:, action:), with the tone .quiet, .primary, or .destructive. fullSwipe is true without it." },
        { name: "ItemGroup", type: "(_ label) { rows }", default: "–", description: "A list of rows, named for VoiceOver." },
      ]}
      differences={
        <>
          <li>It&apos;s called ItemRow, and its list ItemGroup.</li>
          <li>It swipes, for actions on either side. The web&apos;s shows its actions at the end.</li>
          <li>The parts are written in one call, not one inside the other.</li>
        </>
      }
      a11y={
        <>
          <li>A row is read in one go, and what a swipe hides is in its VoiceOver actions.</li>
          <li>The picture is skipped: the title says who or what it is.</li>
          <li>A swipe that starts up or down scrolls the page.</li>
          <li>With very large text, nothing is cut, and what&apos;s at the end goes under the words.</li>
          <li>With Reduce Motion on, a row opens and closes at once.</li>
        </>
      }
    />
  )
}
