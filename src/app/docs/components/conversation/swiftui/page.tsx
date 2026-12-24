import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "A chat that follows the answer as it's written, and lets go when you scroll up to read."

export const metadata: Metadata = { title: "Conversation for SwiftUI", description: DESCRIPTION }

export default function ConversationSwiftPage() {
  return (
    <SwiftPage
      item="swift-conversation"
      web="/docs/components/conversation"
      title="Conversation"
      description={DESCRIPTION}
      clip={{ name: "conversation", label: "A question is sent from the Prompt input. The answer comes in word by word, and the chat follows it.", width: 1206, height: 1448 }}
      clipCode={`@State private var asked: [String] = []

Conversation(sent: asked.count) {
    Message("Does it follow my theme?", from: .user)
    Message("Yes. It reads your colours, your corners, and the reader's text size.", from: .assistant)
    ForEach(asked.indices, id: \\.self) { Message(asked[$0], from: .user) }
}
.safeAreaInset(edge: .bottom) {
    PromptInput { text, files in
        asked.append(text)
    }
    .padding()
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Conversation {
            Message("What can you do?", from: .user)
            Message("Plan, write, and check your work.", from: .assistant)
        }
    }
}`}
      examples={[
        {
          title: "Pin the question",
          lead: "What you send glides to the top and the answer fills the room under it, so the words never move while you read.",
          file: "Chat.swift",
          code: `struct Line: Identifiable {
    let id = UUID()
    let text: String
    let from: MessageSender
}
@State private var lines = [Line(text: "What can you do?", from: .user)]

Conversation(sent: lines.count(where: { $0.from == .user }), pinQuestion: true) {
    ForEach(lines) { Message($0.text, from: $0.from) }
}`,
        },
      ]}
      propsLead="Give it the room it can have, with the Prompt input in a safeAreaInset under it. Nothing here talks to a model, so any of them will do: give each Message its text and a status."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "\"Conversation\"", description: "What VoiceOver calls it. It comes first, without a name." },
        { name: "sent", type: "Int", default: "0", description: "How many messages you've sent. When it goes up, yours comes into view, wherever you had scrolled to." },
        { name: "pinQuestion", type: "Bool", default: "false", description: "Your message goes to the top when you send it, and the answer fills in under it." },
        { name: "startAtEnd", type: "Bool", default: "true", description: "Opens at the latest message. Set it to false to open at the top." },
        { name: "content", type: "() -> some View", default: "–", description: "The messages." },
        { name: "onFollowingChange", type: "((Bool) -> Void)?", default: "nil", description: "Runs when it starts or stops following the end." },
      ]}
      differences={
        <>
          <li>You say how many messages you&apos;ve sent, with <Code>sent</Code>. The web finds it out by itself.</li>
          <li>There&apos;s no Marker in SwiftUI yet. A line of text between two messages does it.</li>
        </>
      }
      a11y={
        <>
          <li>The messages are one group, named by the label.</li>
          <li>A finger that scrolls stops the following at once, and reaching the end starts it again.</li>
          <li>The button back down is named Jump to latest, and says when there are new messages.</li>
          <li>An answer is read out once, when it ends.</li>
          <li>With Reduce Motion on, it jumps instead of gliding.</li>
        </>
      }
    />
  )
}
