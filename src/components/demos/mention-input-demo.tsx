"use client"

import { createTokenInputController } from "@ui-sdk/react/token-input"
import { useState } from "react"
import { MentionInput, toLabel, type MentionTrigger } from "@/registry/mention-input/mention-input"

const PEOPLE: MentionTrigger = {
  char: "@",
  items: [
    { value: "ines", label: "Inès Moreau", description: "Design" },
    { value: "kofi", label: "Kofi Mensah", description: "Engineering" },
    { value: "wren", label: "Wren Takahashi", description: "Research" },
    { value: "tomasz", label: "Tomasz Wójcik", description: "Support" },
  ],
}

const COMMANDS: MentionTrigger = {
  char: "/",
  type: "command",
  boundary: "start",
  items: [
    { value: "status", label: "status", description: "Say you're away or busy" },
    { value: "remind", label: "remind", description: "Bring this back later" },
    { value: "assign", label: "assign", description: "Give it to someone" },
  ],
}

export function MentionInputDemo() {
  return (
    <MentionInput
      label="Comment"
      placeholder="Type @ to mention someone, or / for a command"
      triggers={[PEOPLE, COMMANDS]}
      className="w-full max-w-96"
    />
  )
}

const CHANNELS = ["announcements", "design", "design-reviews", "engineering", "general", "launches", "support"]

export function MentionSendDemo() {
  const [sent, setSent] = useState("")
  const [message] = useState(createTokenInputController)
  return (
    <div className="flex w-full max-w-96 flex-col gap-3">
      <MentionInput
        label="Message"
        placeholder="Write, then press Enter"
        triggers={[PEOPLE, { char: "#", type: "channel", items: CHANNELS }]}
        empty="Nothing matches."
        controller={message}
        onSubmit={(value) => {
          if (!toLabel(value).trim()) return
          setSent(toLabel(value))
          message.clear()
        }}
      />
      {/* In the page from the start, so screen readers hear what lands in it. */}
      <p role="status" className="min-h-6 text-sm leading-normal text-muted-foreground">
        {sent && `Sent: ${sent}`}
      </p>
    </div>
  )
}
