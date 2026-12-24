import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "The Input's floating label and outline, on a box that grows with what's typed, then scrolls."

export const metadata: Metadata = { title: "Textarea for SwiftUI", description: DESCRIPTION }

export default function TextareaSwiftPage() {
  return (
    <SwiftPage
      item="swift-textarea"
      web="/docs/components/textarea"
      title="Textarea"
      description={DESCRIPTION}
      clip={{ name: "textarea", label: "The label floats up from the first line, and the box grows as a fifth line is typed, then shrinks back.", width: 1206, height: 442 }}
      clipCode={`@State private var message = ""

Textarea("Your message", text: $message, prompt: "What are you working on?")`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var message = ""

    var body: some View {
        Textarea("Your message", text: $message)
    }
}`}
      examples={[
        {
          title: "Its height",
          lead: "It starts four lines tall and grows to twelve. Give it a range of your own.",
          file: "Note.swift",
          code: `@State private var note = ""

Textarea("Note", text: $note, lines: 2...6)`,
        },
        {
          title: "With a description and an error",
          lead: "The same as the Input's.",
          file: "Apply.swift",
          code: `@State private var reason = "Because."

Textarea(
    "Why do you want in?", text: $reason,
    description: "Two or three lines is plenty.",
    error: reason.count < 20 ? "Tell us a bit more." : nil
)`,
        },
        {
          title: "Putting the keyboard away",
          lead: "Return starts a new line, so give people another way out. In a ScrollView or a Form, a drag can do it.",
          file: "Contact.swift",
          code: `@State private var message = ""

ScrollView {
    Textarea("Your message", text: $message)
        .padding()
}
.scrollDismissesKeyboard(.interactively)`,
        },
      ]}
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: "The floating label. It comes first, without a name." },
        { name: "text", type: "Binding<String>", default: "–", description: "What's typed." },
        { name: "lines", type: "ClosedRange<Int>", default: "4...12", description: "How many lines tall it starts, and how many it grows to before it scrolls." },
        { name: "prompt", type: "LocalizedStringKey?", default: "nil", description: "An example, shown on focus while the box is empty." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the box." },
        { name: "error", type: "String?", default: "nil", description: "What's wrong. The box shows as invalid while it's set." },
      ]}
      differences={
        <>
          <li>There&apos;s no grip in the corner to drag. The box follows the text, between the two heights in <Code>lines</Code>.</li>
          <li><Code>lines</Code> counts lines of text, so its tallest grows with the reader&apos;s text size. On the web that&apos;s 320px.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s Apple&apos;s text field, named by its label. The description, or the error when there is one, is its hint.</li>
          <li>VoiceOver reads an error out the moment it&apos;s set.</li>
          <li>The text grows with the reader&apos;s text size, and the box with it.</li>
          <li>With Reduce Motion on, the label moves without animating.</li>
        </>
      }
    />
  )
}
