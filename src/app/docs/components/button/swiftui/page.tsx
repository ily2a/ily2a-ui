import type { Metadata } from "next"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A style for SwiftUI's own Button: seven looks, three heights, a press you can see, and a spinner while it works. Your buttons stay Apple's, with ily2a's look on them."

export const metadata: Metadata = { title: "Button for SwiftUI", description: DESCRIPTION }

export default function ButtonSwiftPage() {
  return (
    <SwiftPage
      item="swift-button"
      web="/docs/components/button"
      title="Button"
      description={DESCRIPTION}
      clip={{ name: "button", label: "The primary, CTA, glass, and ghost buttons pressed one after the other, then Send message showing its spinner.", width: 1206, height: 468 }}
      clipCode={`Button("Primary") {}.buttonStyle(.ily2a)
Button("CTA") {}.buttonStyle(.ily2a(.cta))
Button("Glass") {}.buttonStyle(.ily2a(.glass))
Button("Ghost") {}.buttonStyle(.ily2a(.ghost))

TaskButton("Send message") { await send() }
    .buttonStyle(.ily2a(size: .lg))`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Button("Get started") { print("Hi") }
            .buttonStyle(.ily2a)
    }
}`}
      examples={[
        {
          title: "Variants",
          lead: "Seven looks. glass is Apple's Liquid Glass, tinted with your card colour. destructive is for the press that can't be undone.",
          file: "Variants.swift",
          code: `Button("Primary") {}.buttonStyle(.ily2a)
Button("Dark") {}.buttonStyle(.ily2a(.dark))
Button("CTA") {}.buttonStyle(.ily2a(.cta))
Button("Glass") {}.buttonStyle(.ily2a(.glass))
Button("Surface") {}.buttonStyle(.ily2a(.surface))
Button("Delete") {}.buttonStyle(.ily2a(.destructive))
Button("Ghost") {}.buttonStyle(.ily2a(.ghost))`,
        },
        {
          title: "Sizes",
          lead: "36, 44, or 56 points tall, and taller when the reader's text is larger. A small one still takes a 44-point tap. The icon sizes are square. The width is the label's, unless you ask for the full width.",
          file: "Sizes.swift",
          code: `Button("Small") {}.buttonStyle(.ily2a(size: .sm))
Button("Default") {}.buttonStyle(.ily2a)
Button("Large") {}.buttonStyle(.ily2a(size: .lg))

Button("Close", systemImage: "xmark") {}
    .labelStyle(.iconOnly)
    .buttonStyle(.ily2a(.ghost, size: .icon))

// As wide as its container:
Button("Continue") {}
    .buttonStyle(.ily2a)
    .environment(\\.ily2aFullWidth, true)`,
        },
        {
          title: "Loading",
          lead: "A TaskButton waits for its own work: a second press does nothing, and if it takes more than 300ms a spinner takes the label's place at the same width, for at least 500ms so it never flashes. For work that starts somewhere else, use .ily2aLoading.",
          file: "Loading.swift",
          code: `TaskButton("Save") { await save() }
    .buttonStyle(.ily2a)

// Work you follow yourself:
Button("Send") { send() }
    .buttonStyle(.ily2a)
    .ily2aLoading(isSending)`,
        },
        {
          title: "Your colours",
          lead: "Set yours once and the rest is made from them: the CTA's gradient, its glow, the dark fill.",
          file: "App.swift",
          code: `ContentView()
    .ily2aTheme(Ily2aTheme(primary: .orange, primaryForeground: .black))`,
        },
      ]}
      propsLead="The first two go in .ily2a(…). Everything SwiftUI's Button takes still works: a role, .disabled, a keyboard shortcut."
      props={[
        { name: "variant", type: ".primary | .dark | .cta | .glass | .surface | .destructive | .ghost", default: ".primary", description: "The look." },
        { name: "size", type: ".sm | .default | .lg | .iconSm | .icon | .iconLg", default: ".default", description: "36, 44, or 56 points tall." },
        { name: "TaskButton", type: "(_ title, role:, action: () async -> Void)", default: "–", description: "A Button that loads until its action is done. It takes a label of your own too." },
        { name: ".ily2aLoading(_:)", type: "Bool", default: "false", description: "Presses do nothing, and once it has taken 300ms a spinner shows, for at least 500ms." },
        { name: "\\.ily2aFullWidth", type: "Bool", default: "false", description: "In .environment(…): the button takes its container's width. Icon sizes stay square." },
      ]}
      more={[
        {
          id: "copy-button",
          title: "Copy button",
          item: "swift-copy-button",
          lead: "A Button that copies its text. The label rolls to Copied, the edge lights up, and the icon turns into a tick.",
          clip: { name: "copy-button", label: "Copy the link is pressed: its label rolls to Copied and its icon turns into a tick. Then the one that's only an icon does the same.", width: 1206, height: 270 },
          code: `CopyButton("Copy the link", text: "https://ui.ily2a.net")
CopyButton("Copy the address", text: "https://ui.ily2a.net", iconOnly: true)`,
          props: [
            { name: "label", type: "LocalizedStringKey", default: "\"Copy\"", description: "The resting label. With iconOnly, what VoiceOver says. It comes first, without a name." },
            { name: "text", type: "String", default: "–", description: "What a press copies." },
            { name: "copiedLabel", type: "LocalizedStringKey", default: "\"Copied\"", description: "The label once it's copied." },
            { name: "iconOnly", type: "Bool", default: "false", description: "Just the icon and its animation, like under a message." },
            { name: "onCopy", type: "() -> Void", default: "{}", description: "Runs once it's copied." },
          ],
        },
      ]}
      differences={
        <>
          <li>There&apos;s no hover on a phone, so no lift, no sweep, and no spotlight. A press shrinks the button a little instead, and ghost, which has no fill at rest, gets one.</li>
          <li>back-to-top, sweep, and close aren&apos;t variants here. For an icon, use ghost, glass, or surface with an icon size.</li>
          <li>On the web, onClick can return a promise. Here that&apos;s a TaskButton.</li>
          <li>The back to top, booking, and contact buttons are only on the web.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s Apple&apos;s Button, so VoiceOver, Voice Control, and a keyboard already know it.</li>
          <li>The label grows with the reader&apos;s text size, and the button with it.</li>
          <li>While it loads it keeps its name, and VoiceOver adds &quot;Loading&quot;.</li>
          <li>With Reduce Motion on, a press dims the button instead of shrinking it. With Increase Contrast on, the glass and surface edges get stronger.</li>
          <li>The Copy button says &quot;Copied to the clipboard&quot; out loud. With Reduce Motion on, its label and icon fade instead of moving.</li>
          <li>Give an icon button a title, like Close above: VoiceOver reads it.</li>
        </>
      }
    />
  )
}
