import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A heading that comes in letter by letter, behind a small light."

export const metadata: Metadata = { title: "Text reveal for SwiftUI", description: DESCRIPTION }

export default function TextRevealSwiftPage() {
  return (
    <SwiftPage
      item="swift-text-reveal"
      web="/docs/components/text-reveal"
      title="Text reveal"
      description={DESCRIPTION}
      clip={{ name: "text-reveal", label: "A light crosses a heading and the letters come in behind it. It lands as the full stop and stays lit, then a smaller line follows.", width: 1206, height: 478 }}
      clipCode={`TextReveal("Light finds the words, one letter at a time.", lit: true)
    .font(.largeTitle.bold())
TextReveal("Then it waits for the next line.", delay: 1.2)`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        TextReveal("Say hello to your new home.")
            .font(.largeTitle.bold())
    }
}`}
      examples={[
        {
          title: "Play it again",
          lead: "Give it a new id, and it starts over. Do the same when the text changes.",
          file: "Replay.swift",
          code: `@State private var times = 0

TextReveal("One more time.", lit: true)
    .id(times)
Button("Play it again") { times += 1 }`,
        },
      ]}
      props={[
        { name: "text", type: "String", default: "–", description: "The text. It comes first, without a name." },
        { name: "delay", type: "Double", default: "0", description: "Seconds before the light sets off." },
        { name: "duration", type: "Double?", default: "nil", description: "Seconds the light takes to cross it all. By default 0.026 a letter, and 1.8 at most." },
        { name: "lit", type: "Bool", default: "false", description: "The light lands as the full stop at the end, and stays lit." },
      ]}
      differences={
        <>
          <li>It goes letter by letter, where the web goes word by word.</li>
          <li>It takes plain text, without links or bold words inside.</li>
          <li><Code>delay</Code> and <Code>duration</Code> are in seconds, not milliseconds.</li>
          <li>There&apos;s no <Code>immediate</Code>: it plays when it&apos;s on the screen.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the whole sentence, whether the light has passed or not.</li>
          <li>With Reduce Motion on, the words are simply there.</li>
          <li>Keep it for a heading or a line. Nobody wants to wait for a page of text.</li>
        </>
      }
    />
  )
}
