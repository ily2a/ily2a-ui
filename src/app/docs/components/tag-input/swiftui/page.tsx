import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "What you type closes into a tag. For skills, filters, or the people you invite."

export const metadata: Metadata = { title: "Tag input for SwiftUI", description: DESCRIPTION }

export default function TagInputSwiftPage() {
  return (
    <SwiftPage
      item="swift-tag-input"
      web="/docs/components/tag-input"
      title="Tag input"
      description={DESCRIPTION}
      clip={{ name: "tag-input", label: "Figma is picked from the suggestions, Ink is typed and closes into a tag at a comma, then both are removed.", width: 1206, height: 756 }}
      clipCode={`@State private var skills = ["SwiftUI", "Motion"]

TagInput(
    "Skills", tags: $skills,
    suggestions: ["Figma", "Metal", "Motion", "React", "SwiftUI"],
    description: "Return or a comma adds one."
)`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var skills: [String] = []

    var body: some View {
        TagInput("Skills", tags: $skills)
    }
}`}
      examples={[
        {
          title: "Check each one",
          lead: "Return a reason from validate, and the text stays in the field to fix. Return nil when it's fine.",
          file: "Invite.swift",
          code: `@State private var people: [String] = []

TagInput("Invite", tags: $people) { person in
    person.contains("@") ? nil : "\\(person) isn't an email address."
}`,
        },
        {
          title: "Only from a list",
          lead: "With onlySuggestions, only what's in the list goes in. max sets how many.",
          file: "Genres.swift",
          code: `@State private var genres: [String] = []

TagInput("Genres", tags: $genres, suggestions: ["Ambient", "R&B", "Synthpop"], onlySuggestions: true, max: 2)`,
        },
      ]}
      propsLead="The suggestions unroll under the field, in the page. Put it in a ScrollView, so there's room for them."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "tags", type: "Binding<[String]>", default: "–", description: "The tags." },
        { name: "suggestions", type: "[String]", default: "[]", description: "Tags to pick from as you type." },
        { name: "onlySuggestions", type: "Bool", default: "false", description: "Only takes tags from the suggestions." },
        { name: "max", type: "Int", default: ".max", description: "The most tags it takes." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "Shown while it's focused and empty." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the field." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The field shows as invalid while it's set." },
        { name: "validate", type: "(String) -> String?", default: "none", description: "Says why a tag can't be added, or nil when it can." },
      ]}
      differences={
        <>
          <li>Tags are removed with their ✕.</li>
          <li>The words it says aloud, like Figma added, are translated in your app&apos;s String Catalog.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s a real text field, named by its label. Return, a comma, or leaving the field adds what you typed, and the keyboard stays up after Return.</li>
          <li>VoiceOver hears each tag as it&apos;s added and removed, and why one wasn&apos;t.</li>
          <li>Each ✕ is named for its tag, like Remove Figma.</li>
          <li>A tag that&apos;s already there isn&apos;t added twice, whatever its capitals: the first one nudges.</li>
          <li>With Reduce Motion on, tags fade, and nothing nudges.</li>
        </>
      }
    />
  )
}
