"use client"

import { useState } from "react"
import { Approval } from "@/registry/approval/approval"
import { Button } from "@/registry/button/button"
import { CodeBlock } from "@/registry/code-block/code-block"

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function ApprovalDemo() {
  const [round, setRound] = useState(0)
  const [done, setDone] = useState(false)
  return (
    <div className="flex w-full max-w-110 flex-col items-center gap-4">
      <Approval
        key={round}
        title="Install Motion?"
        description="The new card needs it to move."
        alwaysLabel="Always allow npm install"
        onAnswer={async (answer) => {
          // As long as a server would take.
          if (answer !== "denied") await wait(700)
          setDone(true)
        }}
      >
        <CodeBlock code="npm install motion" prompt="$" copyLabel="Copy command" />
      </Approval>
      {done && (
        <Button
          size="sm"
          variant="glass"
          onClick={() => {
            setDone(false)
            setRound((last) => last + 1)
          }}
        >
          Ask again
        </Button>
      )}
    </div>
  )
}

/** For what can't be undone. It fails the first time, on purpose. */
export function DestructiveApprovalDemo() {
  const [tries, setTries] = useState(0)
  return (
    <Approval
      title="Delete the staging database?"
      description="There's no backup of it."
      destructive
      allowLabel="Delete it"
      answerLabels={{ once: "Deleted" }}
      error="The server didn't answer. Try again."
      onAnswer={async (answer) => {
        if (answer === "denied") return
        await wait(700)
        setTries((last) => last + 1)
        if (tries === 0) throw new Error("On purpose")
      }}
      className="max-w-110"
    />
  )
}

/** Opened again later: the answers are already there. */
export function AnsweredApprovalsDemo() {
  return (
    <div className="flex w-full max-w-110 flex-col gap-3">
      <Approval title="Install Motion?" answer="always" onAnswer={() => {}}>
        <CodeBlock code="npm install motion" prompt="$" copyLabel="Copy command" />
      </Approval>
      <Approval title="Push to main?" answer="denied" onAnswer={() => {}} />
      <Approval title="Open a pull request?" answer="expired" onAnswer={() => {}} />
    </div>
  )
}
