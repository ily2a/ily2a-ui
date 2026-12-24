import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { Subsection } from "@/components/docs/doc-page"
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
      examples={
        <>
          <Subsection title="Variants" lead="Seven looks. glass is Apple's Liquid Glass, tinted with your card colour. destructive is for the press that can't be undone.">
            <CodeBlock
              code={`Button("Primary") {}.buttonStyle(.ily2a)
Button("Dark") {}.buttonStyle(.ily2a(.dark))
Button("CTA") {}.buttonStyle(.ily2a(.cta))
Button("Glass") {}.buttonStyle(.ily2a(.glass))
Button("Surface") {}.buttonStyle(.ily2a(.surface))
Button("Delete") {}.buttonStyle(.ily2a(.destructive))
Button("Ghost") {}.buttonStyle(.ily2a(.ghost))`}
              lang="swift"
              label="Variants.swift"
            />
          </Subsection>
          <Subsection title="Sizes" lead="36, 44, or 56 points tall, and taller when the reader's text is larger. A small one still takes a 44-point tap. The icon sizes are square. The width is the label's, unless you ask for the full width.">
            <CodeBlock
              code={`Button("Small") {}.buttonStyle(.ily2a(size: .sm))
Button("Default") {}.buttonStyle(.ily2a)
Button("Large") {}.buttonStyle(.ily2a(size: .lg))

Button("Close", systemImage: "xmark") {}
    .labelStyle(.iconOnly)
    .buttonStyle(.ily2a(.ghost, size: .icon))

// As wide as its container:
Button("Continue") {}
    .buttonStyle(.ily2a)
    .environment(\\.ily2aFullWidth, true)`}
              lang="swift"
              label="Sizes.swift"
            />
          </Subsection>
          <Subsection title="Loading" lead="A TaskButton waits for its own work: a second press does nothing, and if it takes more than 300ms a spinner takes the label's place at the same width, for at least 500ms so it never flashes. For work that starts somewhere else, use .ily2aLoading.">
            <CodeBlock
              code={`TaskButton("Save") { await save() }
    .buttonStyle(.ily2a)

// Work you follow yourself:
Button("Send") { send() }
    .buttonStyle(.ily2a)
    .ily2aLoading(isSending)`}
              lang="swift"
              label="Loading.swift"
            />
          </Subsection>
          <Subsection title="Your colours" lead="Set yours once and the rest is made from them: the CTA's gradient, its glow, the dark fill.">
            <CodeBlock
              code={`ContentView()
    .ily2aTheme(Ily2aTheme(primary: .orange, primaryForeground: .black))`}
              lang="swift"
              label="App.swift"
            />
          </Subsection>
        </>
      }
      propsLead="The first two go in .ily2a(…). Everything SwiftUI's Button takes still works: a role, .disabled, a keyboard shortcut."
      props={[
        { name: "variant", type: ".primary | .dark | .cta | .glass | .surface | .destructive | .ghost", default: ".primary", description: "The look." },
        { name: "size", type: ".sm | .default | .lg | .iconSm | .icon | .iconLg", default: ".default", description: "36, 44, or 56 points tall." },
        { name: "TaskButton", type: "(_ title, role:, action: () async -> Void)", default: "–", description: "A Button that loads until its action is done. It takes a label of your own too." },
        { name: ".ily2aLoading(_:)", type: "Bool", default: "false", description: "Presses do nothing, and once it has taken 300ms a spinner shows, for at least 500ms." },
        { name: "\\.ily2aFullWidth", type: "Bool", default: "false", description: "In .environment(…): the button takes its container's width. Icon sizes stay square." },
      ]}
      differences={
        <>
          <li>There&apos;s no hover on a phone, so no lift, no sweep, and no spotlight. A press shrinks the button a little instead, and ghost, which has no fill at rest, gets one.</li>
          <li>back-to-top, sweep, and close aren&apos;t variants here. For an icon, use ghost, glass, or surface with an icon size.</li>
          <li>On the web, onClick can return a promise. Here that&apos;s a TaskButton.</li>
        </>
      }
      a11y={
        <>
          <li>It&apos;s Apple&apos;s Button, so VoiceOver, Voice Control, and a keyboard already know it.</li>
          <li>The label grows with the reader&apos;s text size, and the button with it.</li>
          <li>While it loads it keeps its name, and VoiceOver adds &quot;Loading&quot;.</li>
          <li>With Reduce Motion on, a press dims the button instead of shrinking it. With Increase Contrast on, the glass and surface edges get stronger.</li>
          <li>Give an icon button a title, like Close above: VoiceOver reads it.</li>
        </>
      }
    />
  )
}
