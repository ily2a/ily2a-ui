import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "One message in a chat. The answer's words come in evenly, behind a small light."

export const metadata: Metadata = { title: "Message for SwiftUI", description: DESCRIPTION }

export default function MessageSwiftPage() {
  return (
    <SwiftPage
      item="swift-message"
      web="/docs/components/message"
      title="Message"
      description={DESCRIPTION}
      clip={{ name: "message", label: "A question sits in a bubble. The light breathes under it while the answer is on its way, then its words come in behind it.", width: 1206, height: 568 }}
      clipCode={`Message("What's a view in SwiftUI?", from: .user)
Message("A view is a value, so it's cheap to make again.", from: .assistant, status: .writing)`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Message("Does it follow my theme?", from: .user)
        Message("Yes. It reads your colours.", from: .assistant)
    }
}`}
      examples={[
        {
          title: "How it can end",
          lead: "What had arrived always stays. Say what happened, and offer a way on.",
          file: "Failed.swift",
          code: `Message("It reads your", from: .assistant, status: .failed("The answer didn't come through."), onRetry: {
    print("Trying again")
})
Message("It reads your colours, your", from: .assistant, status: .stopped, onRetry: {
    print("Trying again")
})`,
        },
        {
          title: "What it did first, and what to do next",
          lead: "A Trace goes above the words. Buttons go under them, once the answer has ended.",
          file: "Answer.swift",
          code: `Message(answer, from: .assistant) {
    Trace("Looked in 2 places") {
        TraceStep("Read the question")
        TraceStep("Search the docs", description: "Found 4 pages.")
    }
} actions: {
    CopyButton(text: answer, iconOnly: true)
}`,
        },
        {
          title: "Markdown and an avatar",
          lead: "It reads bold, links, and code inside a paragraph.",
          file: "Named.swift",
          code: `Message("Set **primary** in your \`Ily2aTheme\`.", from: .assistant, markdown: true, avatar: {
    Avatar("Ada Lovelace", size: .sm)
})`,
        },
      ]}
      props={[
        { name: "text", type: "String", default: "–", description: "The words so far. It comes first, without a name." },
        { name: "from", type: ".user | .assistant", default: "–", description: "Whose it is." },
        { name: "markdown", type: "Bool", default: "false", description: "Reads bold, links, and code in the text." },
        { name: "status", type: ".thinking | .writing | .done | .stopped | .failed(String)", default: ".done", description: "Where the answer is. The light is there for the first two. A failed one says why, under what had arrived." },
        { name: "above", type: "() -> some View", default: "–", description: "What sits over the words: a Trace, or the files you sent." },
        { name: "actions", type: "() -> some View", default: "–", description: "Buttons under the answer, once it has ended." },
        { name: "avatar", type: "() -> some View", default: "–", description: "Somebody's Avatar, beside the words." },
        { name: "words", type: "(String) -> some View", default: "–", description: "Draws the words that have arrived so far your way, like a CitedText. They come in evenly, without the fade, and the light stays under them until the last one." },
        { name: "onRetry", type: "(() -> Void)?", default: "nil", description: "Offers another try after an error or a stop." },
      ]}
      differences={
        <>
          <li>The error is part of the status: <Code>.failed(&quot;Why&quot;)</Code>.</li>
          <li><Code>markdown</Code> reads what&apos;s inside a line: bold, links, and code. For headings, lists, and code blocks, draw the answer yourself, in <Code>words</Code>.</li>
          <li>The words fade in with Markdown too, since they&apos;re its own.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver hears Thinking…, then the whole answer once, when it ends. Not every word as it comes.</li>
          <li>An error or a stop is read out too, after the words that had arrived.</li>
          <li>Each message is a group named You or Assistant.</li>
          <li>With Reduce Motion on, words appear without fading.</li>
        </>
      }
    />
  )
}
