import type { Metadata } from "next"
import { VoiceInputDemo, VoiceOffDemo } from "@/components/demos/voice-input-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Speak, and it's written down. The bars follow your voice, and the words come in over them."

export const metadata: Metadata = { title: "Voice input", description: DESCRIPTION }

export default function VoiceInputPage() {
  return (
    <ItemPage
      name="voice-input"
      title="Voice input"
      description={DESCRIPTION}
      lead="Press it, talk, and press Done: what you said goes at the end of your text. Here the voice is scripted, as this site keeps your microphone off."
      preview={<VoiceInputDemo />}
      previewCode={`const [note, setNote] = useState("")

<VoiceInput value={note} onValueChange={setNote} />
<p>{note}</p>`}
      install="It lands in components/ily2a/voice-input.tsx, with voice-source.ts and the Button, and installs UI SDK and Motion for you."
      usage={`"use client"

import { useState } from "react"
import { VoiceInput } from "@/components/ily2a/voice-input"

export function Note() {
  const [note, setNote] = useState("")

  return (
    <>
      <textarea aria-label="Note" value={note} onChange={(event) => setNote(event.target.value)} />
      <VoiceInput value={note} onValueChange={setNote} />
    </>
  )
}`}
      usageLabel="components/note.tsx"
      propsLead={
        <>
          It uses the browser&apos;s own speech recognition, which Chrome, Edge, and Safari have. Some of them, Chrome for one, send the sound to a service of theirs, so say so in your privacy policy.
          The page has to be on https or localhost, and if your site sends a <Code>Permissions-Policy</Code> header, it has to allow the microphone: <Code>microphone=(self)</Code>.
        </>
      }
      props={[
        { name: "value", type: "string", default: '""', description: "The text it adds to." },
        { name: "onValueChange", type: "(value: string, said: string) => void", default: "–", description: "Runs when it's done, with the whole text, then what was said alone." },
        { name: "prompt", type: "string", default: '"Press to speak"', description: "Shown while it waits. It names the button too." },
        { name: "source", type: "VoiceSource", default: "the browser's", description: "What listens, when you use another service." },
        { name: "lang", type: "string", default: "the page's", description: "The language to listen for, like fr-FR." },
        { name: "disabled", type: "boolean", default: "false", description: "It can't be pressed." },
        { name: "listeningLabel", type: "string", default: '"Listening…"', description: "Shown until the first words come." },
        { name: "doneLabel, cancelLabel", type: "string", default: '"Done", "Cancel"', description: "The names of the two buttons." },
        { name: "messages", type: "{ not-allowed, unavailable, failed }", default: "in English", description: "What it says when it can't listen, or didn't hear." },
        { name: "className", type: "string", default: "–", description: "For its width or its place." },
      ]}
      a11y={
        <>
          <li>The focus goes from the microphone to Done as it starts, and back as it ends. Escape cancels.</li>
          <li>Screen readers hear what was written once, at the end, and not word by word over your own voice.</li>
          <li>When you leave the tab, or lock your phone, it stops listening and keeps what you said.</li>
          <li>On a phone, and in Safari, the browser says when it hears a voice but not how loud it is, so there the bars only show that it hears you.</li>
          <li>With reduced motion on, a still light replaces the bars.</li>
        </>
      }
    >
      <Subsection
        title="When it can't listen"
        lead={<>It says why under the box: the microphone is off, there&apos;s nothing here to listen with, or it heard nothing. Write your own words with <Code>messages</Code>.</>}
      >
        <Preview
          label="Microphone off example"
          code={
            <CodeBlock
              code={`<VoiceInput
  value={note}
  onValueChange={setNote}
  messages={{ "not-allowed": "Turn the microphone on for this page, then try again." }}
/>`}
              lang="tsx"
              label="note.tsx"
            />
          }
        >
          <VoiceOffDemo />
        </Preview>
      </Subsection>
      <Subsection
        title="Your own service"
        lead={<>A <Code>source</Code> is a function that listens until <Code>signal</Code> stops it, or until its promise ends. Tell it everything said so far each time, and how loud it is, from 0 to 1.</>}
      >
        <CodeBlock
          code={`import type { VoiceSource } from "@/components/ily2a/voice-input"

export const myService: VoiceSource = async ({ lang, signal, onWords, onLevel }) => {
  const socket = new WebSocket(\`wss://example.com/listen?lang=\${lang}\`)
  signal.addEventListener("abort", () => socket.close())

  socket.addEventListener("message", (event) => {
    const { words, level } = JSON.parse(event.data)
    onWords(words)
    onLevel(level)
  })

  await new Promise((resolve) => socket.addEventListener("close", resolve))
}`}
          lang="tsx"
          label="my-service.ts"
        />
      </Subsection>
    </ItemPage>
  )
}
