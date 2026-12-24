import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION = "A panel that grows out of its button and holds anything: a form, a few settings, a note."

export const metadata: Metadata = { title: "Popover for SwiftUI", description: DESCRIPTION }

export default function PopoverSwiftPage() {
  return (
    <SwiftPage
      item="swift-popover"
      web="/docs/components/popover"
      title="Popover"
      description={DESCRIPTION}
      clip={{ name: "popover", label: "Invite opens a panel under it. An email is typed, and Send it closes the panel. Then the button on the right opens a few settings, a switch is turned on and off, and a tap outside closes them.", width: 1206, height: 856 }}
      clipCode={`@State private var email = ""
@State private var replies = true
@State private var releases = false

HStack {
    Popover("Invite somebody", description: "They get a link by email.") {
        Input("Email", text: $email)
        PopoverClose("Send it") { email = "" }
            .buttonStyle(.ily2a)
    } trigger: {
        Text("Invite")
    }
    .buttonStyle(.ily2a(.glass))

    Spacer()

    Popover("Notify me about", showsTitle: false, width: 224) {
        Toggle("Replies", isOn: $replies).toggleStyle(.ily2aSwitch)
        Toggle("Releases", isOn: $releases).toggleStyle(.ily2aSwitch)
    } trigger: {
        Glyph.more.icon(20)
    }
    .buttonStyle(.ily2a(.glass, size: .icon))
    .accessibilityLabel("Notify me about")
}`}
      also="swift-button"
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Popover("Threads", description: "You can now answer a comment under the comment.") {
            PopoverClose("Got it")
                .buttonStyle(.ily2a)
        } trigger: {
            Text("What's new")
        }
        .buttonStyle(.ily2a(.glass))
    }
}`}
      examples={[
        {
          title: "Opened from your code",
          lead: "Give it isOpen, and set it wherever you like.",
          file: "Tip.swift",
          code: `@State private var tip = false

Popover("Drafts", description: "What you don't send stays here.", isOpen: $tip) {
    PopoverClose("Got it")
        .buttonStyle(.ily2a)
} trigger: {
    Text("Drafts")
}
.buttonStyle(.ily2a(.glass))
.task {
    try? await Task.sleep(for: .seconds(1))
    tip = true
}`,
        },
      ]}
      propsLead="For a list of actions use the Dropdown menu, and for a bigger job the Dialog."
      props={[
        { name: "title", type: "LocalizedStringKey", default: "–", description: "Names the panel, at its top and for VoiceOver. It comes first, without a name." },
        { name: "description", type: "LocalizedStringKey?", default: "nil", description: "A line under the title." },
        { name: "showsTitle", type: "Bool", default: "true", description: "Turned off, only VoiceOver gets the title." },
        { name: "width", type: "CGFloat", default: "288", description: "In points. It's never wider than the screen." },
        { name: "isOpen", type: "Binding<Bool>?", default: "nil", description: "Opens and closes it from your code. Without it, it looks after itself." },
        { name: "content", type: "() -> some View", default: "–", description: "What's in it. Give its parts their styles here: one set outside the Popover, like .toggleStyle, doesn't reach them." },
        { name: "trigger", type: "() -> some View", default: "–", description: "What the button shows. It takes any button style. With only an icon, put .accessibilityLabel on the Popover." },
        { name: "PopoverClose", type: "(_ title, action:)", default: "–", description: "A button that closes the panel. Its action runs once the panel has left, so it can open a dialog. It takes any button style, and any view in place of the title." },
      ]}
      differences={
        <>
          <li>It has no <Code>side</Code> or <Code>align</Code>. It opens under its button, or over it where there&apos;s more room, and lines up with the button&apos;s nearer side.</li>
          <li>Nothing behind it can be used while it&apos;s open. There&apos;s no <Code>dismissible</Code>: a tap outside always closes it.</li>
          <li>The title and the description are given to the Popover, not put in it.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver stays in the panel while it&apos;s open, and the title names it, shown or not.</li>
          <li>The two-finger scrub closes it, as a tap outside does.</li>
          <li>With very large text it gets wider, and too tall for the screen, it scrolls.</li>
          <li>With Reduce Motion on, it fades without growing.</li>
        </>
      }
    />
  )
}
