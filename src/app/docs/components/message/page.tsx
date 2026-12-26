import type { Metadata } from "next"
import { EndingsDemo, MessageDemo } from "@/components/demos/chat-parts-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Avatar } from "@/registry/avatar/avatar"
import { Message } from "@/registry/message/message"

const DESCRIPTION = "One message in a chat. The answer's words come in evenly, behind a small light."

export const metadata: Metadata = { title: "Message", description: DESCRIPTION }

export default function MessagePage() {
  return (
    <ItemPage
      name="message"
      title="Message"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="Yours goes in a bubble. The assistant's is plain text, as wide as the chat: it's what people came to read. For a date or a note between messages, use the Marker."
      preview={<MessageDemo />}
      previewCode={`<Message from="user">How do your answers arrive?</Message>
<Message from="assistant" status={status}>{text}</Message>`}
      install="It lands in components/ily2a/message.tsx, with use-even-text.ts beside it and the Button, and installs UI SDK for you."
      usage={`import { Message, type MessageStatus } from "@/components/ily2a/message"

export function Answer({ text, status }: { text: string; status: MessageStatus }) {
  return <Message from="assistant" status={status}>{text}</Message>
}`}
      usageLabel="components/answer.tsx"
      propsLead="It also takes everything an article does."
      props={[
        { name: "from", type: '"user" | "assistant"', default: "–", description: "Whose it is." },
        { name: "children", type: "ReactNode", default: "–", description: "The words so far. A string fades in word by word." },
        { name: "status", type: '"thinking" | "writing" | "done" | "stopped" | "error"', default: '"done"', description: "Where the answer is. The light is there for the first two." },
        { name: "error", type: "ReactNode", default: '"The answer didn\'t come through."', description: "Why it failed, under what had arrived." },
        { name: "onRetry", type: "() => void", default: "–", description: "Offers another try after an error or a stop." },
        { name: "above", type: "ReactNode", default: "–", description: "What sits over the words: a Trace, or an AttachmentGroup." },
        { name: "actions", type: "ReactNode", default: "–", description: "Buttons under the answer, once it has ended." },
        { name: "avatar", type: "ReactNode", default: "–", description: "Somebody's Avatar, beside the words." },
        { name: "label", type: "string", default: '"You" or "Assistant"', description: "Who's talking, for screen readers." },
        { name: "retryLabel, stoppedLabel, thinkingLabel", type: "string", default: '"Try again", "Stopped", "Thinking…"', description: "The rest of its words." },
      ]}
      a11y={
        <>
          <li>Screen readers hear &quot;Thinking…&quot;, then the whole answer once, when it ends. Not every word as it comes.</li>
          <li>An error or a stop is read out too, after the words that had arrived.</li>
          <li>Each message is an article named after who wrote it, so people can move from one to the next.</li>
          <li>Try again moves the focus to its message, since the button goes away. After a key press, a ring shows it there.</li>
          <li>With reduced motion on, words appear without fading and the light holds still.</li>
        </>
      }
    >
      <Subsection title="How it can end" lead="What had arrived always stays. Say what happened, and offer a way on.">
        <Preview
          label="How it can end example"
          className="flex-col items-stretch gap-8"
          code={
            <CodeBlock
              code={`<Message from="assistant" status="thinking" />

<Message from="assistant" status="stopped" onRetry={retry}>
  The first step is to
</Message>

<Message
  from="assistant"
  status="error"
  error="The connection dropped."
  onRetry={retry}
>
  The first step is to
</Message>`}
              lang="tsx"
              label="endings.tsx"
            />
          }
        >
          <EndingsDemo />
        </Preview>
      </Subsection>
      <Subsection title="With an avatar" lead="For a chat with more than one person in it, or an assistant with a name.">
        <Preview
          label="With an avatar example"
          className="flex-col items-stretch gap-8"
          code={
            <CodeBlock
              code={`<Message from="user" avatar={<Avatar name="Mia Chen" alt="" size="sm" />}>
  Is it ready?
</Message>
<Message from="assistant" label="Otto" avatar={<Avatar name="Otto" alt="" size="sm" />}>
  Since this morning.
</Message>`}
              lang="tsx"
              label="people.tsx"
            />
          }
        >
          <Message from="user" avatar={<Avatar name="Mia Chen" alt="" size="sm" />}>Is it ready?</Message>
          <Message from="assistant" label="Otto" avatar={<Avatar name="Otto" alt="" size="sm" />}>Since this morning.</Message>
        </Preview>
      </Subsection>
      <Subsection
        title="With Markdown"
        lead="Bring the renderer you like and put it straight inside. The light follows its last block. The words don't fade one by one, since they're the renderer's."
      >
        <CodeBlock
          code={`import Markdown from "react-markdown"

<Message from="assistant" status={status}>
  {text && <Markdown>{text}</Markdown>}
</Message>`}
          lang="tsx"
          label="components/answer.tsx"
        />
      </Subsection>
    </ItemPage>
  )
}
