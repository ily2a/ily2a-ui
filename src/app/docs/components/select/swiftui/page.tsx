import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "The Input's floating label and outline, on a field whose list unrolls from it. For one pick, or several."

export const metadata: Metadata = { title: "Select for SwiftUI", description: DESCRIPTION }

export default function SelectSwiftPage() {
  return (
    <SwiftPage
      item="swift-select"
      web="/docs/components/select"
      title="Select"
      description={DESCRIPTION}
      clip={{ name: "select", label: "The list unrolls from the Role field. Engineer is picked and draws its tick, then Designer again.", width: 1206, height: 702 }}
      clipCode={`@State private var role: String? = "Designer"

Select(
    "Role", selection: $role,
    options: ["Designer", "Engineer", "Design engineer"],
    description: "What you do most days."
)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var role: String?

    var body: some View {
        Select("Role", selection: $role, options: ["Designer", "Engineer"])
    }
}`}
      examples={[
        {
          title: "Values of your own",
          lead: "A plain string is its own value. For anything else, give each option a label and a value. A disabled one stays in the list but can't be picked. The type is nonisolated because a new Xcode project puts everything on the main actor.",
          file: "Plan.swift",
          code: `nonisolated enum Plan {
    case free, pro, team
}

@State private var plan: Plan?

Select("Plan", selection: $plan, options: [
    SelectOption("Free", value: Plan.free),
    SelectOption("Pro", value: Plan.pro),
    SelectOption("Team", value: Plan.team, disabled: true),
])`,
        },
        {
          title: "Groups",
          lead: "Options under a name, with a line between. For a long list, use the Combobox.",
          file: "City.swift",
          code: `@State private var city: String?

Select("City", selection: $city, groups: [
    SelectGroup("Europe", options: ["Lisbon", "Paris"]),
    SelectGroup("Africa", options: ["Casablanca", "Tunis"]),
])`,
        },
        {
          title: "Several at once",
          lead: "Give it a Set, and the list stays open while you pick.",
          file: "Skills.swift",
          code: `@State private var skills: Set = ["Motion"]

Select("Skills", selection: $skills, options: ["Figma", "Motion", "SwiftUI"])`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "selection", type: "Binding<Value?> | Binding<Set<Value>>", default: "–", description: "The pick, or a Set for several at once." },
        { name: "options", type: "[SelectOption<Value>]", default: "–", description: "Strings, or SelectOption(_ label, value:, disabled:)." },
        { name: "groups", type: "[SelectGroup<Value>]", default: "–", description: "In place of options: SelectGroup(_ label, options:). Without a label, only a line sets it apart." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "Shown while the list is open and nothing is picked." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the field." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The field shows as invalid while it's set." },
      ]}
      differences={
        <>
          <li>Several at once is a Set, not a <Code>multiple</Code> option.</li>
          <li>The separator is a SelectGroup without a label.</li>
          <li>Opening it puts away a keyboard that&apos;s up in another field, so it can&apos;t cover the list.</li>
        </>
      }
      a11y={
        <>
          <li>The field is a button that reads its label, what&apos;s picked, and the description or the error.</li>
          <li>VoiceOver stays in the list while it&apos;s open, hears which option is selected, and can close it with the two-finger scrub.</li>
          <li>A long list opens on the pick.</li>
          <li>A pick that doesn&apos;t fit wraps at the largest text sizes, instead of being cut.</li>
          <li>With Reduce Motion on, the list fades instead of unrolling.</li>
        </>
      }
    />
  )
}
