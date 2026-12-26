"use client"

import { useState } from "react"
import { VoiceInput, type VoiceSource } from "@/registry/voice-input/voice-input"

const LINES = ["Pick up the keys at six, and call Noor about the lease.", "Ask if the cat can come too."]

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** A voice that reads a line: this site keeps the microphone off. */
function speaks(line: string): VoiceSource {
  const words = line.split(" ")
  return async ({ signal, onWords, onLevel }) => {
    for (let beat = 0; beat < words.length * 3 + 16 && !signal.aborted; beat++) {
      const said = Math.floor((beat - 6) / 3)
      if (said > 0) onWords(words.slice(0, said).join(" "))
      onLevel(said >= 0 && said < words.length ? 0.3 + 0.6 * Math.abs(Math.sin(beat * 1.7)) : 0.05)
      await wait(100)
    }
  }
}

export function VoiceInputDemo() {
  const [note, setNote] = useState("")
  const [turn, setTurn] = useState(0)
  return (
    <div className="flex w-full max-w-100 flex-col gap-4">
      <VoiceInput
        value={note}
        source={speaks(LINES[turn % LINES.length]!)}
        onValueChange={(text) => {
          // After both lines, it starts a new note.
          setNote(turn % LINES.length === 0 ? text.slice(note.length).trim() : text)
          setTurn(turn + 1)
        }}
      />
      <p className="min-h-12 px-4 text-16 leading-150 text-foreground">{note || <span className="text-muted-foreground">Your note goes here.</span>}</p>
    </div>
  )
}

export function VoiceOffDemo() {
  return (
    <div className="w-full max-w-100">
      <VoiceInput source={() => Promise.reject(new DOMException("The microphone is off.", "NotAllowedError"))} />
    </div>
  )
}
