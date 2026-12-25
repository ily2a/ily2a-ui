"use client"

import { useEffect, useRef, useState } from "react"
import { Approval } from "@/registry/approval/approval"
import { Attachment, AttachmentGroup } from "@/registry/attachment/attachment"
import { Button } from "@/registry/button/button"
import { Conversation } from "@/registry/conversation/conversation"
import { CopyButton } from "@/registry/copy-button/copy-button"
import { Diff } from "@/registry/diff/diff"
import { Message, type MessageStatus } from "@/registry/message/message"
import { PromptInput, type PromptMessage } from "@/registry/prompt-input/prompt-input"
import { Questionnaire } from "@/registry/questionnaire/questionnaire"
import { Trace, TraceStep } from "@/registry/trace/trace"
import { cn } from "@/lib/utils"
import { GREETING, NO_IDEA, pause, SCRIPTS, stream, work, type Script, type Step } from "./chat-script"

interface Turn {
  id: number
  from: "user" | "assistant"
  text: string
  status?: MessageStatus
  files?: File[]
  steps?: Step[]
  looking?: boolean
  script?: Script
  /** It isn't words: it asks this script's questions, or to make its change. */
  asks?: boolean
}

/** The whole set at work. Everything it says is in chat-script.ts, and nothing leaves the page. */
export function ChatDemo({ className, label = "Demo conversation", pinQuestion }: { className?: string; label?: string; pinQuestion?: boolean }) {
  const [turns, setTurns] = useState<Turn[]>([{ id: 0, from: "assistant", text: GREETING }])
  const [busy, setBusy] = useState(false)
  const run = useRef<AbortController | null>(null)
  const nextId = useRef(1)

  useEffect(() => () => run.current?.abort(), [])

  const change = (id: number, part: Partial<Turn>) =>
    setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...part } : turn)))

  const answer = async (id: number, script: Script, again = false) => {
    const controller = new AbortController()
    const { signal } = controller
    run.current = controller
    setBusy(true)
    let steps: Step[] = []
    change(id, { text: "", status: "thinking", steps: undefined, looking: false })
    try {
      await pause(900, signal)
      for (const { title, found } of script.steps ?? []) {
        steps = [...steps, { title, status: "running" }]
        change(id, { steps, looking: true })
        await work(signal)
        steps = steps.map((step) => (step.title === title ? { ...step, status: "done", description: found } : step))
        change(id, { steps })
      }
      if (steps.length > 0) {
        await pause(500, signal)
        change(id, { looking: false })
        await pause(400, signal)
      }
      for await (const { text, words } of stream(script.answer, signal)) {
        change(id, { text, status: "writing" })
        if (script.breaksAt && !again && words >= script.breaksAt) {
          await pause(700, signal)
          change(id, { status: "error" })
          return
        }
      }
      change(id, { status: "done" })
      if (script.questions || script.change) {
        await pause(500, signal)
        const asking = nextId.current++
        setTurns((all) => [...all, { id: asking, from: "assistant", text: "", asks: true, script }])
      }
    } catch {
      steps = steps.map((step) => (step.status === "running" ? { ...step, status: "error", description: "Stopped" } : step))
      change(id, { status: "stopped", looking: false, ...(steps.length > 0 && { steps }) })
    } finally {
      if (run.current === controller) setBusy(false)
    }
  }

  const ask = ({ text, files }: PromptMessage) => {
    const script = SCRIPTS.find(({ question }) => question.toLowerCase() === text.toLowerCase()) ?? { question: text, answer: NO_IDEA }
    const id = nextId.current
    nextId.current += 2
    setTurns((all) => [...all, { id, from: "user", text, files }, { id: id + 1, from: "assistant", text: "", status: "thinking", script }])
    void answer(id + 1, script)
  }

  // Its answer depends on yours, so it's written now.
  const reply = (text: string) => {
    const id = nextId.current++
    const script = { question: "", answer: text }
    setTurns((all) => [...all, { id, from: "assistant", text: "", status: "thinking", script }])
    void answer(id, script)
  }

  const asked = new Set(turns.filter(({ from }) => from === "user").map(({ text }) => text))
  // While it waits for an answer of yours, it has no questions to offer.
  const left = turns.at(-1)?.asks ? [] : SCRIPTS.filter(({ question }) => !asked.has(question))

  return (
    <div className={cn("flex h-130 w-full max-w-170 flex-col gap-3", className)}>
      <Conversation label={label} pinQuestion={pinQuestion} className="flex-1">
        {turns.map(({ id, from, text, status = "done", files = [], steps, looking = false, script, asks }) => asks && script?.questions ? (
          <Questionnaire
            key={id}
            aria-label="Questions from the assistant"
            questions={script.questions}
            onDone={(answers) => script.reply && reply(script.reply(answers))}
            className="max-w-130 shrink-0"
          />
        ) : asks && script?.change ? (
          <Approval
            key={id}
            title={script.change.title}
            onAnswer={(given) => script.change && reply(given === "denied" ? script.change.denied : script.change.allowed)}
            className="shrink-0"
          >
            <Diff title={script.change.file} before={script.change.before} after={script.change.after} maxLines={5} />
          </Approval>
        ) : (
          <Message
            key={id}
            from={from}
            status={status}
            error="The connection dropped, on purpose."
            onRetry={script && !busy ? () => void answer(id, script, true) : undefined}
            above={
              files.length > 0 ? (
                <AttachmentGroup aria-label="Files you sent" className="justify-end">
                  {files.map((file) => <Attachment key={`${file.name}${file.lastModified}`} file={file} />)}
                </AttachmentGroup>
              ) : steps ? (
                <Trace title={looking ? "Looking it up…" : (script?.looked ?? "Looked it up")} running={looking}>
                  {steps.map((step) => <TraceStep key={step.title} {...step} />)}
                </Trace>
              ) : undefined
            }
            actions={from === "assistant" && id > 0 && text !== "" ? <CopyButton iconOnly size="icon-sm" text={text} label="Copy the answer" /> : undefined}
          >
            {text}
          </Message>
        ))}
      </Conversation>
      {left.length > 0 && (
        <div role="group" aria-label="Questions to ask" className="flex flex-wrap gap-2 px-1">
          {left.map(({ question }) => (
            <Button key={question} size="sm" variant="glass" disabled={busy} focusableWhenDisabled onClick={() => ask({ text: question, files: [] })}>
              {question}
            </Button>
          ))}
        </div>
      )}
      <PromptInput onSend={ask} busy={busy} onStop={() => run.current?.abort()} attach maxFiles={4} placeholder="Ask about the library" />
      <p className="text-center text-caption text-muted-foreground">Scripted, no AI. Your files stay in this page.</p>
    </div>
  )
}
