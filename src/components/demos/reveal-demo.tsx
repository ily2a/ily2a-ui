"use client"

import { useState, type ReactNode } from "react"
import { Button } from "@/registry/button/button"
import { TextLink } from "@/registry/text-link/text-link"
import { TextReveal } from "@/registry/text-reveal/text-reveal"

function Replay({ children }: { children: (key: number) => ReactNode }) {
  const [key, setKey] = useState(0)
  return (
    <div className="flex w-full flex-col items-center gap-8">
      {children(key)}
      <Button variant="glass" onClick={() => setKey(key + 1)}>Play again</Button>
    </div>
  )
}

export function RevealDemo() {
  return (
    <Replay>
      {(key) => (
        <TextReveal key={key} lit className="max-w-120 text-center heading-page text-foreground">
          Every word comes in behind the light.
        </TextReveal>
      )}
    </Replay>
  )
}

export function RevealParagraphDemo() {
  return (
    <Replay>
      {(key) => (
        <TextReveal key={key} className="max-w-120 text-md text-foreground">
          It goes through <strong>bold words</strong> and{" "}
          <TextLink variant="content" href="#text-reveal">links</TextLink> without breaking them, wraps where the text
          wraps, and goes faster when there&apos;s more to read.
        </TextReveal>
      )}
    </Replay>
  )
}
