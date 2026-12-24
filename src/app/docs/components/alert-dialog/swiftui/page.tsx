import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A question that wants an answer. A tap outside makes it nudge, instead of going away, and it stays open if what it does fails."

export const metadata: Metadata = { title: "Alert dialog for SwiftUI", description: DESCRIPTION }

export default function AlertDialogSwiftPage() {
  return (
    <SwiftPage
      item="swift-alert-dialog"
      web="/docs/components/alert-dialog"
      title="Alert dialog"
      description={DESCRIPTION}
      clip={{ name: "alert-dialog", label: "Delete project opens a question. Delete it is pressed, its button spins for a moment, and the dialog closes.", width: 1206, height: 630 }}
      clipCode={`@State private var isAsking = false

Button("Delete project") { isAsking = true }
    .buttonStyle(.ily2a(.destructive))
    .alertDialog(
        "Delete this project?", description: "Its files go too, and there's no way back.",
        isPresented: $isAsking, confirm: "Delete it"
    ) {
        try await delete()
    }`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var isAsking = false

    var body: some View {
        Button("Delete") { isAsking = true }
            .alertDialog("Delete this note?", isPresented: $isAsking, confirm: "Delete it") {
                print("Gone")
            }
    }
}`}
      examples={[
        {
          title: "A harmless one",
          lead: "Yes is red unless you say otherwise. Name both buttons after what they do.",
          file: "Publish.swift",
          code: `@State private var isAsking = false

Button("Publish") { isAsking = true }
    .alertDialog(
        "Publish it now?", isPresented: $isAsking,
        confirm: "Publish", cancel: "Not yet", variant: .primary,
        error: "It didn't go out. Try again."
    ) {
        try await publish()
    }`,
        },
      ]}
      propsLead="It's a modifier, on any view. For what can be undone, do it and offer Undo in a Toast instead."
      props={[
        { name: "title", type: "LocalizedStringKey", default: "–", description: "The question. It comes first, without a name." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "What happens if they say yes." },
        { name: "isPresented", type: "Binding<Bool>", default: "–", description: "Whether it's open." },
        { name: "confirm", type: "LocalizedStringKey", default: "–", description: "The yes, named after what it does." },
        { name: "cancel", type: "LocalizedStringKey", default: "\"Cancel\"", description: "The way out." },
        { name: "variant", type: "Button's variants", default: ".destructive", description: "The yes button's look." },
        { name: "error", type: "String", default: "\"That didn't work. Try again.\"", description: "Shown over the buttons when the action throws." },
        { name: "action", type: "() async throws -> Void", default: "–", description: "What yes does. Its button spins until it's done, then the dialog closes." },
      ]}
      differences={
        <>
          <li>It&apos;s a modifier with a binding, not a set of parts.</li>
          <li>Cancel still works while the action runs, and cancels its task. On the web, nothing closes it until the promise settles.</li>
          <li>The buttons have one size.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver stays inside it while it&apos;s open, and its title is a heading.</li>
          <li>The way out comes first, and the two-finger scrub means no.</li>
          <li>If the action fails, the error is read out.</li>
          <li>With Reduce Motion on, it fades instead of growing, and doesn&apos;t nudge.</li>
        </>
      }
    />
  )
}
