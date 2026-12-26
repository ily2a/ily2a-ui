import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION = "The assistant asks before it acts. Allow it once, always, or not at all, and the question folds into your answer."

export const metadata: Metadata = { title: "Approval for SwiftUI", description: DESCRIPTION }

export default function ApprovalSwiftPage() {
  return (
    <SwiftPage
      item="swift-approval"
      web="/docs/components/approval"
      title="Approval"
      description={DESCRIPTION}
      clip={{ name: "approval", label: "It asks to install Motion, with the command under the question. A tap on Allow once shows a spinner in the button, then it all folds into the answer, Allowed once, with a tick that draws itself. A tap on the answer opens the command again.", width: 1206, height: 838 }}
      clipCode={`Approval("Install Motion?", description: "The new card needs it to move.", alwaysLabel: "Always allow npm install") {
    CodeBlock("npm install motion", prompt: "$", copyLabel: "Copy command")
} onAnswer: { answer in
    try await send(answer)
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Approval("Run this command?") {
            CodeBlock("npm test", prompt: "$")
        } onAnswer: { answer in
            print(answer)
        }
    }
}`}
      also="swift-code-block"
      examples={[
        {
          title: "Can't be undone",
          lead: <>Set <Code>destructive</Code>, and leave <Code>alwaysLabel</Code> out: nobody should allow that ahead of time. When <Code>onAnswer</Code> throws, it says so and asks again.</>,
          file: "Delete.swift",
          code: `Approval(
    "Delete the staging database?", description: "There's no backup of it.", destructive: true,
    allowLabel: "Delete it", answerLabels: [.once: "Deleted"], error: "The server didn't answer. Try again."
) { answer in
    try await send(answer)
}`,
        },
        {
          title: "Opened again",
          lead: <>In a chat that was saved, give it the <Code>answer</Code> you got. Use <Code>.expired</Code> for one that nobody answered before the assistant stopped, so it doesn&apos;t look like it still waits.</>,
          file: "History.swift",
          code: `Approval("Install Motion?", answer: .always) {
    CodeBlock("npm install motion", prompt: "$")
} onAnswer: { _ in }
Approval("Push to main?", answer: .denied) { _ in }
Approval("Open a pull request?", answer: .expired) { _ in }`,
        },
        {
          title: "Always means your rule",
          lead: "It only tells you what was picked. Keeping the rule, and checking it before the next command runs, is your server's job. Check the answer there too: an app can be changed by whoever has it.",
          file: "Rule.swift",
          code: `Approval("Install Motion?", alwaysLabel: "Always allow npm install") { answer in
    if answer == .always { try await keepRule("npm install") }
    try await send(answer)
}`,
        },
        {
          title: "In a conversation",
          lead: <>Put it straight in a Conversation, after the Message that asks. Keep what&apos;s inside short, like a Diff with <Code>maxLines</Code>, so the question and its buttons show together.</>,
          file: "Chat.swift",
          code: `Conversation {
    Message("Can you fix my save button?", from: .user)
    Message("It says nothing while it saves. I'd change this.", from: .assistant)
    Approval("Change SaveButton.swift?") {
        Diff(before: before, after: after, title: "SaveButton.swift", maxLines: 8)
    } onAnswer: { answer in
        try await send(answer)
    }
}`,
        },
      ]}
      props={[
        { name: "title", type: "String", default: "–", description: "What it wants to do, as a question. It comes first, without a name." },
        { name: "onAnswer", type: "(ApprovalAnswer) async throws -> Void", default: "–", description: "Runs with .once, .always, or .denied. While it runs, the button you pressed waits, with a spinner once that takes 300ms. If it throws, it asks again." },
        { name: "content", type: "() -> some View", default: "–", description: "What it would do, in the braces. Once answered, it folds away and opens from the answer." },
        { name: "description", type: "String?", default: "nil", description: "Why, or what comes of it." },
        { name: "alwaysLabel", type: "LocalizedStringKey?", default: "nil", description: "The button that allows it from now on. Say what that covers. Without it, there's no such button." },
        { name: "destructive", type: "Bool", default: "false", description: "For what can't be undone: the button that allows it takes your destructive colour." },
        { name: "answer", type: ".once | .always | .denied | .expired", default: "nil", description: "The answer it already has: it shows that instead of asking." },
        { name: "error", type: "String", default: '"That didn\'t go through. Try again."', description: "Shown over the buttons when onAnswer throws." },
        { name: "allowLabel, denyLabel", type: "LocalizedStringKey", default: '"Allow once", "Deny"', description: "Its buttons." },
        { name: "answerLabels", type: "[ApprovalAnswer: LocalizedStringKey]", default: '"Allowed once", "Always allowed", "Denied", "Not answered"', description: "What it says once it's answered. Set the ones you want to change." },
      ]}
      differences={
        <>
          <li>The title, the description, and the error are plain text, not views.</li>
          <li><Code>ApprovalAnswer</Code> has a raw value, like <Code>once</Code>, so you can save it with the chat.</li>
        </>
      }
      a11y={
        <>
          <li>It never takes VoiceOver&apos;s focus when it appears, so a double tap meant for something else can&apos;t allow anything. The question is read out instead, once, after what VoiceOver was saying.</li>
          <li>Deny comes first. A yes is always one more step.</li>
          <li>It&apos;s a group named by its question. Once you answer, VoiceOver goes to your answer, and reads it with the question.</li>
          <li>While an answer is on its way, the other buttons wait and keep their place. If it fails, the reason is read out and the buttons come back.</li>
          <li>An answer that comes from somewhere else, like another phone, never moves VoiceOver.</li>
          <li>Where the buttons don&apos;t fit on one row, as with large text, they go on more.</li>
          <li>With Reduce Motion on, it changes at once, and nothing draws.</li>
        </>
      }
    />
  )
}
