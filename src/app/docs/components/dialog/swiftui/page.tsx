import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A glass panel for one task. On an iPhone it comes up from the bottom and you drag it down to close, and on an iPad it stands in the middle."

export const metadata: Metadata = { title: "Dialog for SwiftUI", description: DESCRIPTION }

export default function DialogSwiftPage() {
  return (
    <SwiftPage
      item="swift-dialog"
      web="/docs/components/dialog"
      title="Dialog"
      description={DESCRIPTION}
      clip={{ name: "dialog", label: "Rename project opens a glass panel from the bottom with a field and two buttons. It's dragged down, and closes.", width: 1206, height: 1406 }}
      clipCode={`@State private var isOpen = false
@State private var name = "Portfolio"

Button("Rename project") { isOpen = true }
    .buttonStyle(.ily2a(.surface))
    .dialog("Rename project", description: "Everyone on the team sees the new name.", isPresented: $isOpen) {
        Input("Project name", text: $name)
    } footer: {
        Button("Cancel") { isOpen = false }.buttonStyle(.ily2a(.surface))
        Button("Save") { isOpen = false }.buttonStyle(.ily2a)
    }`}
      usage={`import SwiftUI

struct ContentView: View {
    @State private var isOpen = false

    var body: some View {
        Button("What's new") { isOpen = true }
            .dialog("What's new", isPresented: $isOpen) {
                Text("Dark icons, and a faster search.")
            } footer: {
                Button("Got it") { isOpen = false }
            }
    }
}`}
      examples={[
        {
          title: "Long content",
          lead: "It's as tall as what's in it. When that's more than the screen, the middle scrolls, and the title and the buttons stay where they are.",
          file: "Terms.swift",
          code: `@State private var isOpen = false

Button("Read the terms") { isOpen = true }
    .dialog("Terms", isPresented: $isOpen) {
        Text(terms)
    } footer: {
        Button("Agree") { isOpen = false }.buttonStyle(.ily2a)
    }`,
        },
      ]}
      propsLead="It's a modifier, on any view. The install brings no fields or buttons: the example's are Input and Button."
      props={[
        { name: "title", type: "LocalizedStringKey", default: "–", description: "Its heading. It comes first, without a name." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the title." },
        { name: "isPresented", type: "Binding<Bool>", default: "–", description: "Whether it's open. Closing it any way sets it to false." },
        { name: "content", type: "() -> some View", default: "–", description: "The middle." },
        { name: "footer", type: "() -> some View", default: "–", description: "The buttons, at the end of the panel. Without room side by side, they stack, and ily2a's take the full width." },
      ]}
      differences={
        <>
          <li>It&apos;s a modifier with a binding, not a set of parts. There&apos;s no trigger: any button of yours can open it.</li>
          <li>The width decides between the two looks, and there&apos;s no <Code>presentation</Code> to force one.</li>
          <li>There&apos;s no <Code>dismissible</Code>. For a question that has to be answered, use the Alert dialog.</li>
          <li>The close button&apos;s name is Close. Add your language to your app&apos;s String Catalog to translate it.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver stays inside it while it&apos;s open, and its title is a heading.</li>
          <li>The two-finger scrub closes it, as does the close button, so nobody has to drag.</li>
          <li>With Reduce Motion on, it fades instead of sliding.</li>
          <li>With Reduce Transparency on, the glass turns into your solid card colour.</li>
        </>
      }
    />
  )
}
