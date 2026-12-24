import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION =
  "Questions from the assistant, one at a time. You tap, and the light moves on."

export const metadata: Metadata = { title: "Questionnaire for SwiftUI", description: DESCRIPTION }

export default function QuestionnaireSwiftPage() {
  return (
    <SwiftPage
      item="swift-questionnaire"
      web="/docs/components/questionnaire"
      title="Questionnaire"
      description={DESCRIPTION}
      clip={{ name: "questionnaire", label: "A tap on A portfolio draws its tick and the next question slides in. Two answers are picked there, then the last one is sent and it all folds into a list of answers.", width: 1206, height: 1072 }}
      clipCode={`Questionnaire([
    Question(id: "kind", title: "What are you building?", options: ["A portfolio", "A shop", "An app"]),
    Question(
        id: "needs", title: "What does it need?", description: "Pick as many as you like.",
        options: ["Dark mode", "Motion", "Forms"], multiple: true
    ),
    Question(id: "when", title: "When does it launch?", options: ["This month", "This year"], optional: true),
]) { answers in
    print(answers["kind"] ?? [])
}`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Questionnaire([
            Question(id: "kind", title: "What are you building?", options: ["A portfolio", "A shop"]),
        ]) { answers in
            print(answers)
        }
    }
}`}
      examples={[
        {
          title: "In their own words",
          lead: "other adds a field after the options. This is its name.",
          file: "Other.swift",
          code: `Questionnaire([
    Question(id: "from", title: "How did you find us?", options: ["A friend", "A search"], other: "Something else"),
]) { answers in
    print(answers)
}`,
        },
        {
          title: "Opened again",
          lead: "In a chat that was saved, give it the answers you got. It shows them and asks nothing.",
          file: "Saved.swift",
          code: `Questionnaire(
    [Question(id: "kind", title: "What are you building?", options: ["A portfolio", "A shop"])],
    answers: ["kind": ["A shop"]]
) { _ in }`,
        },
      ]}
      propsLead="The first three are the Questionnaire's, and the rest a Question's."
      props={[
        { name: "questions", type: "[Question]", default: "–", description: "What it asks, in order. It comes first, without a name." },
        { name: "answers", type: "[String: [String]]?", default: "nil", description: "Answers it already has: it shows them instead of asking." },
        { name: "onDone", type: "([String: [String]]) -> Void", default: "–", description: "Runs once, with a list of answers under each question's id. The list is empty if it was skipped." },
        { name: "id", type: "String", default: "–", description: "Its key in the answers." },
        { name: "title", type: "String", default: "–", description: "The question." },
        { name: "description", type: "String?", default: "nil", description: "A line under it." },
        { name: "options", type: "[String]", default: "[]", description: "The answers to pick from." },
        { name: "multiple", type: "Bool", default: "false", description: "Takes more than one answer." },
        { name: "other", type: "String?", default: "nil", description: "Adds a field for their own words, with this name." },
        { name: "optional", type: "Bool", default: "false", description: "Can be skipped." },
      ]}
      differences={
        <>
          <li>A question&apos;s key is its <Code>id</Code>, not its <Code>name</Code>.</li>
          <li>Its words, like Next and Skipped, are translated in your app&apos;s String Catalog, not with a prop each.</li>
        </>
      }
      a11y={
        <>
          <li>A tap moves to the next question by itself. With VoiceOver it waits for Next, so you hear what you picked.</li>
          <li>The last question always waits for Send, so a tap never sends anything.</li>
          <li>When the question changes, VoiceOver goes to its title, which is a heading.</li>
          <li>Each answer is a button that says when it&apos;s selected.</li>
          <li>With Reduce Motion on, nothing slides or draws.</li>
        </>
      }
    />
  )
}
