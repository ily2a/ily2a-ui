import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A text box where @, /, or any character you choose brings up suggestions, and a pick lands in one piece."

export const metadata: Metadata = { title: "Mention input for SwiftUI", description: DESCRIPTION }

export default function MentionInputSwiftPage() {
  return (
    <SwiftPage
      item="swift-mention-input"
      web="/docs/components/mention-input"
      title="Mention input"
      description={DESCRIPTION}
      clip={{ name: "mention-input", label: "Typing @ko brings up Kofi Mensah. A tap puts the name in the text, in one coloured piece, and the sentence goes on.", width: 1206, height: 1060 }}
      clipCode={`@State private var text = AttributedString()

MentionInput("Comment", text: $text, triggers: [
    MentionTrigger("@", options: [
        MentionOption("Ada Lovelace", description: "Engineering"),
        MentionOption("Grace Hopper", description: "Navy"),
        MentionOption("Kofi Mensah", description: "Design"),
    ]),
], prompt: "Type @ to name someone")`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var text = AttributedString()

    var body: some View {
        MentionInput("Comment", text: $text, triggers: [
            MentionTrigger("@", options: [MentionOption("Ada Lovelace"), MentionOption("Grace Hopper")]),
        ])
    }
}`}
      examples={[
        {
          title: "Who was named",
          lead: "Each mention has its id, its label, and the character that brought it up.",
          file: "Named.swift",
          code: `@State private var text = AttributedString()

MentionInput("Comment", text: $text, triggers: [
    MentionTrigger("@", options: [MentionOption("Ada Lovelace", id: "ada")]),
])
Text(text.mentions.map(\\.label).joined(separator: ", "))`,
        },
        {
          title: "From your server, with their faces",
          lead: "It gets what's typed after the character, and gives back what matches. Each suggestion can have an icon.",
          file: "Team.swift",
          code: `@State private var text = AttributedString()

MentionInput("Comment", text: $text, triggers: [
    MentionTrigger("@") { query in try await people(query) },
], empty: "Nobody by that name.") { person in
    Avatar(person.label, size: .sm)
}`,
        },
      ]}
      propsLead="The suggestions unroll under the box, in the page. Put it in a ScrollView, so there's room for them."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "text", type: "Binding<AttributedString>", default: "–", description: "The text, with its mentions in it. Read them with text.mentions." },
        { name: "triggers", type: "[MentionTrigger]", default: "–", description: "Each character that brings up a list: MentionTrigger(_ character, options:, onPick:), or a function that loads them. Return false from onPick and nothing lands in the text." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "Shown on focus while the box is empty." },
        { name: "empty", type: "LocalizedStringKey?", default: "nil", description: "Shown when nothing matches. Without it, the list closes until something does." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the box." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The box shows as invalid while it's set." },
        { name: "icon", type: "(MentionOption) -> some View", default: "–", description: "What goes before a suggestion, like its Avatar. It can be left out." },
      ]}
      differences={
        <>
          <li>The value is an AttributedString, not a list of text and chips.</li>
          <li>The list unrolls under the box, not at the cursor.</li>
          <li>Return starts a new line. Send it with a button of your own.</li>
          <li>A trigger works at the start of any word. There&apos;s no <Code>boundary</Code> to keep / to the start of the text.</li>
          <li>A mention is coloured text, not a chip with a shape.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s a real text box, named by its label, with the description or the error as its hint.</li>
          <li>VoiceOver hears how many suggestions there are when they come up, and who was added.</li>
          <li>Delete a letter of a mention and all of it goes.</li>
          <li>An error is read out the moment it&apos;s set.</li>
          <li>With Reduce Motion on, the list fades instead of unrolling.</li>
        </>
      }
    />
  )
}
