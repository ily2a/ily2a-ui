import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Actions behind a button, or behind holding something: with ticks, choices, and items that unfold."

export const metadata: Metadata = { title: "Dropdown menu for SwiftUI", description: DESCRIPTION }

export default function DropdownMenuSwiftPage() {
  return (
    <SwiftPage
      item="swift-dropdown-menu"
      web="/docs/components/dropdown-menu"
      title="Dropdown menu"
      description={DESCRIPTION}
      clip={{ name: "dropdown-menu", label: "The menu opens under its button. Show hidden files is ticked and unticked, Move to unfolds, and Drafts closes it. Then a row is held, and opens a menu of its own.", width: 1206, height: 1108 }}
      clipCode={`@State private var hidden = false
let bin = Glyph("M4 7H20M9 7V4H15V7M6 7L7 20H17L18 7")

DropdownMenu("File options") {
    DropdownSubmenu("Move to") {
        DropdownItem("Archive") { }
        DropdownItem("Drafts") { }
    }
    DropdownDivider()
    DropdownToggle("Show hidden files", isOn: $hidden)
    DropdownItem("Delete", icon: bin, role: .destructive) { }
} trigger: {
    Glyph.more.icon(20)
}
.buttonStyle(.ily2a(.glass, size: .icon))`}
      also="swift-button"
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        DropdownMenu("File options") {
            DropdownItem("Rename") { }
            DropdownItem("Delete", role: .destructive) { }
        } trigger: {
            Glyph.more.icon(20)
        }
        .buttonStyle(.ily2a(.glass, size: .icon))
    }
}`}
      examples={[
        {
          title: "Hold to open",
          lead: "On anything: a row, a picture, a message. A swipe that starts there still scrolls the page.",
          file: "Row.swift",
          code: `ItemRow("Ada Lovelace", description: "The notes are ready.")
    .dropdownMenu("Letter options") {
        DropdownItem("Pin") { }
        DropdownItem("Archive") { }
    }`,
        },
        {
          title: "One of several",
          lead: "Choices and ticks leave the menu open, so you see them change.",
          file: "Sort.swift",
          code: `@State private var sort = "name"

DropdownMenu("Sort") {
    DropdownLabel("Sort by")
    DropdownChoice("Name", value: "name", selection: $sort)
    DropdownChoice("Date", value: "date", selection: $sort)
} trigger: {
    Text("Sort")
}
.buttonStyle(.ily2a(.glass))`,
        },
      ]}
      propsLead="An action runs once the menu has closed, so it can open a dialog. What goes in a menu: DropdownItem, DropdownToggle, DropdownChoice, DropdownSubmenu, DropdownLabel, and DropdownDivider."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "Names the button and its menu for VoiceOver. It comes first, without a name. dropdownMenu takes it too, and says Options without it." },
        { name: "items", type: "() -> some View", default: "–", description: "What's in the menu." },
        { name: "trigger", type: "() -> some View", default: "–", description: "What the button shows. It takes any button style." },
        { name: "DropdownItem", type: "(_ title, icon:, role:, action:)", default: "–", description: "An action. The role .destructive colours it." },
        { name: "DropdownToggle", type: "(_ title, isOn:)", default: "–", description: "A setting that turns on and off." },
        { name: "DropdownChoice", type: "(_ title, value:, selection:)", default: "–", description: "One of several." },
        { name: "DropdownSubmenu", type: "(_ title, icon:, items:)", default: "–", description: "More items, which unfold under it." },
        { name: "DropdownLabel", type: "(_ title)", default: "–", description: "Names the items under it." },
        { name: "DropdownDivider", type: "()", default: "–", description: "A line between two groups." },
      ]}
      differences={
        <>
          <li>Holding opens it too, with <Code>.dropdownMenu</Code>. On the web, that&apos;s the Context menu.</li>
          <li>A submenu unfolds in the menu, where the web&apos;s opens beside it.</li>
          <li>There are no keyboard shortcuts beside the items.</li>
          <li>The icon is a <Code>Glyph</Code>, not any view.</li>
        </>
      }
      a11y={
        <>
          <li>The button and the menu are named by the label, and VoiceOver stays in the menu while it&apos;s open.</li>
          <li>What opens by holding is in VoiceOver&apos;s actions, by its label.</li>
          <li>A tick or a choice that&apos;s on is read as selected, and a submenu as expanded or collapsed.</li>
          <li>The two-finger scrub closes it.</li>
          <li>Too tall for the screen, as with very large text, it scrolls.</li>
          <li>With Reduce Motion on, it fades without growing, and ticks appear at once.</li>
        </>
      }
    />
  )
}
