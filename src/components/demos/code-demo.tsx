"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { CodeInput } from "@/registry/code-input/code-input"

const CODE = "424242"
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function verify(code: string) {
  await wait(900)
  return code === CODE
}

export function CodeDemo() {
  const [round, setRound] = useState(0)
  const [done, setDone] = useState(false)
  return (
    <div className="flex max-w-full flex-col items-start gap-3">
      <CodeInput
        key={round}
        label="The code we sent you"
        description={`It's ${CODE}. Try a wrong one too.`}
        onVerify={verify}
        onVerified={() => setDone(true)}
      />
      {done && (
        <Button
          variant="glass"
          onClick={() => {
            setDone(false)
            setRound((n) => n + 1)
          }}
        >
          Again
        </Button>
      )}
    </div>
  )
}
