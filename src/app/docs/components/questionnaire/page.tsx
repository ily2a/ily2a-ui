import type { Metadata } from "next"
import { AnsweredDemo, QuestionnaireDemo } from "@/components/demos/questionnaire-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Questions from the assistant, one at a time. You tap, and the light moves on."

export const metadata: Metadata = { title: "Questionnaire", description: DESCRIPTION }

export default function QuestionnairePage() {
  return (
    <ItemPage
      name="questionnaire"
      title="Questionnaire"
      description={DESCRIPTION}
      lead="For when the assistant needs something from you before it can answer. Tap your way through it, then send it: it folds into your answers."
      preview={<QuestionnaireDemo />}
      previewCode={`<Questionnaire questions={questions} onDone={send} />`}
      install="It lands in components/ily2a/questionnaire.tsx with the Button, and installs UI SDK for you."
      usage={`"use client"

import { Questionnaire, type Question } from "@/components/ily2a/questionnaire"

const questions: Question[] = [
  {
    name: "where",
    title: "Where should we go?",
    options: [
      { value: "sea", label: "The sea", description: "Two hours by train" },
      { value: "hills", label: "The hills", description: "An hour by car" },
    ],
    other: "Somewhere else",
  },
  {
    name: "bring",
    title: "What should we bring?",
    multiple: true,
    optional: true,
    options: [
      { value: "lunch", label: "Lunch" },
      { value: "camera", label: "A camera" },
    ],
  },
]

export function DayOut({ onPlan }: { onPlan: (where: string, bring: string[]) => void }) {
  return (
    <Questionnaire
      aria-label="Plan a day out"
      questions={questions}
      onDone={({ where = [], bring = [] }) => onPlan(where[0] ?? "", bring)}
    />
  )
}`}
      usageLabel="components/day-out.tsx"
      propsLead="It also takes everything a form does. Give it an aria-label."
      props={[
        { name: "questions", type: "Question[]", default: "–", description: "What it asks, in order." },
        { name: "onDone", type: "(answers) => void", default: "–", description: "Runs once, with a list of answers under each question's name. The list is empty if it was skipped." },
        { name: "answers", type: "Record<string, string[]>", default: "–", description: "Answers it already has: it shows them instead of asking." },
        { name: "positionLabel", type: "(current, total) => string", default: '"1 of 3"', description: "Says where you are." },
        { name: "nextLabel, backLabel, skipLabel, doneLabel", type: "string", default: '"Next", "Back", "Skip", "Send"', description: "Its buttons." },
        { name: "skippedLabel", type: "string", default: '"Skipped"', description: "Stands for a question nobody answered." },
      ]}
      a11y={
        <>
          <li>A tap moves to the next question by itself. From the keyboard, the arrow keys pick and Enter moves on, so you can look through the answers first.</li>
          <li>The last question always waits for Send, so a tap never sends anything.</li>
          <li>When the question changes, the focus goes to its first answer, or to the one you had picked. It never takes the focus when it appears.</li>
          <li>Once it&apos;s sent, the focus goes to the card with your answers. After a key press, a ring shows it there.</li>
          <li>Each question is a radio group or a group of checkboxes, named by its title. Screen readers also hear where you are, like 2 of 3.</li>
          <li>With reduced motion on, nothing slides or draws.</li>
        </>
      }
    >
      <Subsection
        title="A question"
        lead={<>Each one has a <Code>name</Code>, its key in the answers, and a <Code>title</Code>. Set <Code>multiple</Code> to take more than one answer, <Code>optional</Code> to let people skip it, and <Code>other</Code> to add a field for their own words.</>}
      >
        <CodeBlock
          code={`interface Question {
  name: string
  title: ReactNode
  description?: ReactNode
  options?: { value: string; label: ReactNode; description?: ReactNode }[]
  multiple?: boolean
  other?: string
  optional?: boolean
}`}
          lang="tsx"
          label="Question"
        />
      </Subsection>
      <Subsection
        title="Opened again"
        lead={<>In a chat that was saved, give it the <Code>answers</Code> you got. It shows them and asks nothing.</>}
      >
        <Preview
          label="Answered example"
          code={
            <CodeBlock
              code={`<Questionnaire
  questions={questions}
  answers={{ where: ["sea"], bring: [], when: ["late"] }}
  onDone={send}
/>`}
              lang="tsx"
              label="history.tsx"
            />
          }
        >
          <AnsweredDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="In a conversation"
        lead={<>Put it straight in a <Code>Conversation</Code>, after the Message that asks. The demo on the Conversation page does: press &quot;Which components do I need?&quot;.</>}
      />
    </ItemPage>
  )
}
