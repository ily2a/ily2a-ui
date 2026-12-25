import type { Metadata } from "next"
import { ChatDemo } from "@/components/demos/chat-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A chat that follows the answer as it's written, and lets go when you scroll up to read."

export const metadata: Metadata = { title: "Conversation", description: DESCRIPTION }

const WHOLE_SET = "npx shadcn add @ily2a/conversation @ily2a/message @ily2a/prompt-input @ily2a/attachment @ily2a/trace @ily2a/questionnaire @ily2a/approval @ily2a/sources"

const WHOLE_CHAT = `"use client"

import { useChat } from "@ai-sdk/react"
import { Conversation } from "@/components/ily2a/conversation"
import { CopyButton } from "@/components/ily2a/copy-button"
import { Message } from "@/components/ily2a/message"
import { PromptInput } from "@/components/ily2a/prompt-input"

export function Chat() {
  const { messages, sendMessage, regenerate, stop, status } = useChat()
  const busy = status === "submitted" || status === "streaming"
  const last = messages.at(-1)

  return (
    <div className="flex h-dvh flex-col gap-3 p-4">
      <Conversation className="flex-1">
        {messages.map((message) => {
          const text = message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")
          const writing = busy && message === last
          if (message.role === "user") {
            return <Message key={message.id} from="user">{text}</Message>
          }
          return (
            <Message
              key={message.id}
              from="assistant"
              status={writing ? "writing" : "done"}
              actions={<CopyButton iconOnly size="icon-sm" text={text} label="Copy the answer" />}
            >
              {text}
            </Message>
          )
        })}
        {status === "submitted" && last?.role === "user" && <Message from="assistant" status="thinking" />}
        {status === "error" && <Message from="assistant" status="error" onRetry={() => void regenerate()} />}
      </Conversation>
      <PromptInput
        busy={busy}
        onStop={() => void stop()}
        onSend={({ text }) => void sendMessage({ text })}
      />
    </div>
  )
}`

export default function ConversationPage() {
  return (
    <ItemPage
      name="conversation"
      title="Conversation"
      description={DESCRIPTION}
      lead="The whole chat set at work: a Conversation of Messages, with Attachments, a Trace, a Questionnaire, an Approval with a Diff in it, and a Prompt input. A Marker is the date or the note between them. This one is scripted, so there's no AI behind it. Try the last question."
      preview={<ChatDemo />}
      previewClassName="p-4"
      previewCode={`<Conversation className="h-96">
  <Message from="user">Will it match my theme?</Message>
  <Message from="assistant" status="writing">{text}</Message>
</Conversation>
<PromptInput busy={busy} onSend={send} onStop={stop} />`}
      install="It lands in components/ily2a/conversation.tsx with the Button, and installs UI SDK and Motion for you. The whole set is one command, further down."
      usage={`import { Conversation } from "@/components/ily2a/conversation"
import { Message } from "@/components/ily2a/message"

export function Log({ messages }: { messages: { id: string; text: string; mine: boolean }[] }) {
  return (
    <Conversation className="h-96">
      {messages.map(({ id, text, mine }) => (
        <Message key={id} from={mine ? "user" : "assistant"}>{text}</Message>
      ))}
    </Conversation>
  )
}`}
      usageLabel="components/log.tsx"
      propsLead="It also takes everything a div does. Give it a height, or flex-1 in a column that has one."
      props={[
        { name: "children", type: "ReactNode", default: "–", description: "The messages, straight inside. A Marker can sit between them." },
        { name: "label", type: "string", default: '"Conversation"', description: "What screen readers call it." },
        { name: "startAtEnd", type: "boolean", default: "true", description: "Opens at the latest message. Set it to false to open at the top." },
        { name: "pinQuestion", type: "boolean", default: "false", description: "Your message goes to the top when you send it, and the answer fills in under it." },
        { name: "onFollowingChange", type: "(following: boolean) => void", default: "–", description: "Runs when it starts or stops following the end." },
        { name: "jumpLabel", type: "string", default: '"Jump to latest"', description: "The name of the button back to the end." },
        { name: "unseenLabel", type: "string", default: '"new messages"', description: "Added to that name once something arrived below." },
        { name: "className", type: "string", default: "–", description: "Its size." },
        { name: "contentClassName", type: "string", default: "–", description: "The column the messages are in, like mx-auto max-w-2xl." },
      ]}
      a11y={
        <>
          <li>It&apos;s a log you can tab to and scroll with the arrow keys, Page Up, Page Down, Home and End.</li>
          <li>Scrolling up, with a key, a wheel or a finger, stops the following at once. Reaching the end starts it again.</li>
          <li>The button back down moves the focus to the log, so the keyboard keeps its place.</li>
          <li>Anything else you put in it is read out as it arrives. An answer in a Message is read once, when it ends.</li>
          <li>With reduced motion on, the button jumps instead of gliding, and messages are just there.</li>
        </>
      }
    >
      <Subsection title="The whole set" lead="Every part works alone. This brings all eight. For code in a chat, add the Code block and the Diff too.">
        <CodeBlock code={WHOLE_SET} lang="bash" label="Terminal" />
      </Subsection>
      <Subsection
        title="With your model"
        lead={<>Nothing here talks to a model, so any of them will do: give each Message its text and a status. This is the AI SDK&apos;s <Code>useChat</Code>, which needs a route of yours at <Code>/api/chat</Code>, and the <Code>@ily2a/copy-button</Code>.</>}
      >
        <CodeBlock code={WHOLE_CHAT} lang="tsx" label="components/chat.tsx" />
      </Subsection>
      <Subsection
        title="Where it scrolls"
        lead="Your own message always comes into view. While you read further up, the text stays still, and the button back down gets a dot when something new arrives. Older messages added at the top don't move what you're reading."
      />
      <Subsection
        title="Pin the question"
        lead={<>With <Code>pinQuestion</Code>, what you send glides to the top and the answer fills the room under it, so the words never move while you read. A longer answer goes on below, with the button to get there.</>}
      >
        <Preview
          label="Pinned question example"
          className="p-4"
          code={<CodeBlock code={`<Conversation pinQuestion className="h-96">\n  {messages}\n</Conversation>`} lang="tsx" label="chat.tsx" />}
        >
          <ChatDemo pinQuestion label="Demo conversation, pinned" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
