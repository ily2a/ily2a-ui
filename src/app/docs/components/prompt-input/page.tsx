import type { Metadata } from "next"
import { PromptDemo } from "@/components/demos/chat-parts-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Where you write to the assistant. It grows, takes files, and its arrow turns into a stop."

export const metadata: Metadata = { title: "Prompt input", description: DESCRIPTION }

export default function PromptInputPage() {
  return (
    <ItemPage
      name="prompt-input"
      title="Prompt input"
      description={DESCRIPTION}
      lead="Send something: the demo pretends to answer for four seconds. Drop a file on it, or paste a picture: up to 5 MB each, and it says so when one is too big."
      preview={<PromptDemo />}
      previewCode={`<PromptInput attach maxSize={5_000_000} busy={busy} onSend={send} onStop={stop} />`}
      install="It lands in components/ily2a/prompt-input.tsx, with use-uploads.ts beside it, the Button and the Attachment, and installs UI SDK and Motion for you."
      usage={`"use client"

import { PromptInput } from "@/components/ily2a/prompt-input"

interface AskProps {
  busy: boolean
  onAsk: (text: string) => void
  onStop: () => void
}

export function Ask({ busy, onAsk, onStop }: AskProps) {
  return <PromptInput busy={busy} onSend={({ text }) => onAsk(text)} onStop={onStop} />
}`}
      usageLabel="components/ask.tsx"
      propsLead="It also takes everything a div does."
      props={[
        { name: "onSend", type: "({ text, files }) => boolean | void", default: "–", description: "Runs on Enter or Send. The box empties, unless you return false." },
        { name: "busy", type: "boolean", default: "false", description: "An answer is on its way: Send turns into Stop." },
        { name: "onStop", type: "() => void", default: "–", description: "Runs on Stop." },
        { name: "value, defaultValue, onValueChange", type: "string, string, (value) => void", default: "–", description: "The text, if you want to hold it or fill it in." },
        { name: "label", type: "string", default: '"Message"', description: "The field's name, for screen readers." },
        { name: "placeholder", type: "string", default: '"Ask anything"', description: "What it says while it's empty." },
        { name: "attach", type: "boolean", default: "false", description: "Takes files, from a button, a drop or a paste." },
        { name: "accept, maxFiles, maxSize", type: "string, number, number", default: "–", description: "What it takes, how many, and how big, in bytes." },
        { name: "onUpload", type: "(file, { onProgress, signal }) => Promise", default: "–", description: "Sends each file as it's added. Without it, the files come with the message." },
        { name: "rejectMessage", type: "(file, reason) => string", default: "–", description: "Says why a file was left out." },
        { name: "failedMessage", type: "ReactNode", default: '"Didn\'t upload."', description: "What a file says when onUpload throws." },
        { name: "tools", type: "ReactNode", default: "–", description: "Your own buttons, beside the attach button." },
        { name: "disabled", type: "boolean", default: "false", description: "Nobody can write in it." },
        { name: "sendLabel, stopLabel, attachLabel, filesLabel", type: "string", default: '"Send", "Stop", "Attach files", "Attached files"', description: "The names of its buttons and of the list of files." },
      ]}
      a11y={
        <>
          <li>Enter sends, and Shift+Enter starts a new line. On a phone Enter starts a new line, and the button sends.</li>
          <li>Enter that confirms a word in Japanese or Chinese doesn&apos;t send.</li>
          <li>You can keep typing while an answer comes. It sends once the answer has ended.</li>
          <li>Send and Stop are one button, so the keyboard stays on it when it changes.</li>
          <li>The files are a list: arrow keys move in it, and Backspace takes one away.</li>
          <li>With reduced motion on, the arrow and the stop fade instead of drawing.</li>
        </>
      }
    >
      <Subsection title="Sending files first" lead="Give it onUpload and each file goes up as it's added. Send waits for them. If it throws, the file offers another try.">
        <Preview
          label="Sending files first example"
          code={
            <CodeBlock
              code={`<PromptInput
  attach
  maxFiles={4}
  maxSize={5_000_000}
  onUpload={async (file, { onProgress, signal }) => {
    await upload(file, { onProgress, signal })
  }}
  onSend={send}
/>`}
              lang="tsx"
              label="uploads.tsx"
            />
          }
        >
          <PromptDemo upload />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
