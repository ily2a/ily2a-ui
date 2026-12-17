"use client"

import { useEffect, useRef, useState } from "react"
import { Attachment, AttachmentGroup } from "@/registry/attachment/attachment"
import { Button } from "@/registry/button/button"
import { CopyButton } from "@/registry/copy-button/copy-button"
import { Message, type MessageStatus } from "@/registry/message/message"
import { PromptInput, type UploadContext } from "@/registry/prompt-input/prompt-input"
import { Trace, TraceStep } from "@/registry/trace/trace"
import { pause, stream, type Step } from "./chat-script"

const ANSWER = "A light thinks first, then leads the words. They come in bursts from the model, and evenly to you. When the last one lands, the light goes out."

/** One run at a time: starting another, or leaving, ends the one before. */
function useRun() {
  const run = useRef<AbortController | null>(null)
  useEffect(() => () => run.current?.abort(), [])
  return {
    start(work: (signal: AbortSignal) => Promise<void>) {
      run.current?.abort()
      run.current = new AbortController()
      return work(run.current.signal).catch(() => {})
    },
    stop: () => run.current?.abort(),
  }
}

export function MessageDemo() {
  const [text, setText] = useState(ANSWER)
  const [status, setStatus] = useState<MessageStatus>("done")
  const { start } = useRun()
  const ask = () =>
    start(async (signal) => {
      setText("")
      setStatus("thinking")
      await pause(1400, signal)
      setStatus("writing")
      for await (const part of stream(ANSWER, signal)) setText(part.text)
      setStatus("done")
    })
  return (
    <div className="flex w-full max-w-130 flex-col gap-8">
      <Message from="user">How do your answers arrive?</Message>
      {/* Tall enough for the whole answer, so the button stays put. */}
      <div className="min-h-36">
        <Message from="assistant" status={status} actions={<CopyButton iconOnly size="icon-sm" text={ANSWER} label="Copy the answer" />}>{text}</Message>
      </div>
      <Button size="sm" variant="glass" className="self-center" onClick={() => void ask()}>Ask again</Button>
    </div>
  )
}

const DONE: Step[] = [
  { title: "Searched the docs", description: "12 pages", status: "done" },
  { title: "Read the three closest", description: "Button, Toggle, Tabs", status: "done" },
  { title: "Checked the examples", description: "All of them run", status: "done" },
]

export function TraceDemo() {
  const [steps, setSteps] = useState(DONE)
  const [running, setRunning] = useState(false)
  // Open at first, so there's something to see.
  const [open, setOpen] = useState(true)
  const { start } = useRun()
  const play = () =>
    start(async (signal) => {
      setRunning(true)
      setOpen(true)
      for (let at = 0; at < DONE.length; at++) {
        setSteps(DONE.map(({ title, description }, index) =>
          index < at ? { title, description, status: "done" } : { title, status: index === at ? "running" : "pending" }))
        await pause(1300, signal)
      }
      setSteps(DONE)
      await pause(700, signal)
      setRunning(false)
      setOpen(false)
    })
  return (
    <div className="flex w-full max-w-90 flex-col gap-6">
      <div className="min-h-52">
        <Trace title={running ? "Looking it up…" : "Looked in 3 places"} running={running} open={open} onOpenChange={setOpen}>
          {steps.map((step) => <TraceStep key={step.title} {...step} />)}
        </Trace>
      </div>
      <Button size="sm" variant="glass" className="self-center" disabled={running} focusableWhenDisabled onClick={() => void play()}>Run it</Button>
    </div>
  )
}

// Nothing leaves the page: it only pretends to send.
async function pretend(_file: File, { onProgress, signal }: UploadContext) {
  for (let step = 1; step <= 10; step++) {
    await pause(100 + Math.random() * 140, signal)
    onProgress(step / 10)
  }
}

export function PromptDemo({ upload = false }: { upload?: boolean }) {
  const [busy, setBusy] = useState(false)
  const { start, stop } = useRun()
  const send = () => {
    setBusy(true)
    void start((signal) => pause(4000, signal)).then(() => setBusy(false))
  }
  return <PromptInput onSend={send} busy={busy} onStop={stop} attach maxSize={5_000_000} maxFiles={upload ? 4 : undefined} onUpload={upload ? pretend : undefined} className="max-w-130" />
}

export function AttachmentDemo() {
  const [progress, setProgress] = useState(0.4)
  const [failed, setFailed] = useState(true)
  const { start } = useRun()
  const retry = () => {
    setFailed(false)
    setProgress(0)
    void start(async (signal) => {
      for (let step = 1; step <= 10; step++) {
        await pause(160, signal)
        setProgress(step / 10)
      }
    })
  }
  return (
    <AttachmentGroup aria-label="Files" className="max-w-122 justify-center">
      <Attachment name="brief.pdf" size={184_000} />
      <Attachment name="icon.png" size={2_400} src="/favicons/favicon-96x96.png" />
      <Attachment name="interview.m4a" size={8_200_000} progress={0.4} />
      <Attachment name="notes.md" size={3_100} progress={progress} done={!failed && progress === 1} error={failed ? "Didn't upload." : undefined} onRetry={retry} />
    </AttachmentGroup>
  )
}

/** Thinking, stopped, failed. A try writes the rest. */
export function EndingsDemo() {
  return (
    <>
      <Message from="assistant" status="thinking" />
      <Ending status="stopped" />
      <Ending status="error" />
    </>
  )
}

const HALF = "The first step is to"

function Ending({ status: first }: { status: "stopped" | "error" }) {
  const [text, setText] = useState(HALF)
  const [status, setStatus] = useState<MessageStatus>(first)
  const { start } = useRun()
  const retry = () =>
    void start(async (signal) => {
      setText("")
      setStatus("thinking")
      await pause(1000, signal)
      setStatus("writing")
      for await (const part of stream(`${HALF} ask again. The second is to read the answer.`, signal)) setText(part.text)
      setStatus("done")
    })
  return <Message from="assistant" status={status} error="The connection dropped." onRetry={retry}>{text}</Message>
}
