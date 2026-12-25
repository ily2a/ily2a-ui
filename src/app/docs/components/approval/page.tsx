import type { Metadata } from "next"
import { AnsweredApprovalsDemo, ApprovalDemo, DestructiveApprovalDemo } from "@/components/demos/approval-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "The assistant asks before it acts. Allow it once, always, or not at all, and the question folds into your answer."

export const metadata: Metadata = { title: "Approval", description: DESCRIPTION }

export default function ApprovalPage() {
  return (
    <ItemPage
      name="approval"
      title="Approval"
      description={DESCRIPTION}
      lead="For a step the assistant shouldn't take alone: a command, a change to a file, a payment. Put what it would do inside, so people see it before they answer. For questions about what they want, use the Questionnaire. For a confirmation of something they pressed themselves, use the Alert dialog."
      preview={<ApprovalDemo />}
      previewCode={`<Approval
  title="Install Motion?"
  description="The new card needs it to move."
  alwaysLabel="Always allow npm install"
  onAnswer={answer}
>
  <CodeBlock code="npm install motion" prompt="$" copyLabel="Copy command" />
</Approval>`}
      install="It lands in components/ily2a/approval.tsx with the Button and the Spinner, and installs UI SDK and Motion for you. The command in the preview is a Code block, which you add on its own."
      usage={`"use client"

import { Approval, type ApprovalAnswer } from "@/components/ily2a/approval"

export function AskToRun({ command, reply }: { command: string; reply: (answer: ApprovalAnswer) => Promise<void> }) {
  return (
    <Approval title="Run this command?" onAnswer={reply}>
      <code>{command}</code>
    </Approval>
  )
}`}
      usageLabel="components/ask-to-run.tsx"
      propsLead="It also takes everything a div does."
      props={[
        { name: "title", type: "ReactNode", default: "–", description: "What it wants to do, as a question." },
        { name: "onAnswer", type: '(answer: "once" | "always" | "denied") => unknown', default: "–", description: "Runs with the answer. Return a promise and it waits, with a spinner in the button once that takes 300ms. If the promise fails, it asks again." },
        { name: "description", type: "ReactNode", default: "–", description: "Why, or what comes of it." },
        { name: "children", type: "ReactNode", default: "–", description: "What it would do. Once answered, it folds away and opens from the answer." },
        { name: "alwaysLabel", type: "string", default: "–", description: "The button that allows it from now on. Say what that covers. Without it, there's no such button." },
        { name: "destructive", type: "boolean", default: "false", description: "For what can't be undone: the button that allows it takes your destructive colour." },
        { name: "answer", type: '"once" | "always" | "denied" | "expired"', default: "–", description: "The answer it already has: it shows that instead of asking." },
        { name: "error", type: "ReactNode", default: '"That didn\'t go through. Try again."', description: "Shown over the buttons when the promise fails." },
        { name: "allowLabel, denyLabel", type: "string", default: '"Allow once", "Deny"', description: "Its buttons." },
        { name: "answerLabels", type: "{ once, always, denied, expired }", default: '"Allowed once", "Always allowed", "Denied", "Not answered"', description: "What it says once it's answered. Set the ones you want to change." },
      ]}
      a11y={
        <>
          <li>It never takes the focus when it appears, so an Enter meant for the message you were writing can&apos;t allow anything.</li>
          <li>Deny comes first for the keyboard. A yes is always one more step.</li>
          <li>It&apos;s a group named by its question. Once you answer, the focus goes to it, and screen readers hear the question with your answer.</li>
          <li>While an answer is on its way, the other buttons wait and keep their place. If it fails, the reason is read out and the buttons come back.</li>
          <li>An answer that comes from somewhere else, like another window, never moves the focus.</li>
          <li>With reduced motion on, nothing slides or draws.</li>
        </>
      }
    >
      <Subsection
        title="Can't be undone"
        lead={<>Set <Code>destructive</Code>, and leave <Code>alwaysLabel</Code> out: nobody should allow that ahead of time. This one fails the first time, on purpose.</>}
      >
        <Preview
          label="Destructive example"
          code={
            <CodeBlock
              code={`<Approval
  title="Delete the staging database?"
  description="There's no backup of it."
  destructive
  allowLabel="Delete it"
  answerLabels={{ once: "Deleted" }}
  error="The server didn't answer. Try again."
  onAnswer={answer}
/>`}
              lang="tsx"
              label="delete.tsx"
            />
          }
        >
          <DestructiveApprovalDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="Opened again"
        lead={<>In a chat that was saved, give it the <Code>answer</Code> you got. Use <Code>expired</Code> for one that nobody answered before the assistant stopped, so it doesn&apos;t look like it still waits.</>}
      >
        <Preview
          label="Answered example"
          code={
            <CodeBlock
              code={`<Approval title="Install Motion?" answer="always" onAnswer={answer}>
  <CodeBlock code="npm install motion" prompt="$" copyLabel="Copy command" />
</Approval>
<Approval title="Push to main?" answer="denied" onAnswer={answer} />
<Approval title="Open a pull request?" answer="expired" onAnswer={answer} />`}
              lang="tsx"
              label="history.tsx"
            />
          }
        >
          <AnsweredApprovalsDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="Always means your rule"
        lead={<>It only tells you what was picked. Keeping the rule, and checking it before the next command runs, is your server&apos;s job. Check the answer there too: a page can be changed by whoever is looking at it.</>}
      />
      <Subsection
        title="In a conversation"
        lead={<>Put it straight in a <Code>Conversation</Code>, after the Message that asks. Keep what&apos;s inside short, like a Diff with <Code>maxLines</Code>, so the question and its buttons show together. The demo on the Conversation page has one with a Diff in it: press &quot;Can you fix my save button?&quot;.</>}
      />
    </ItemPage>
  )
}
