"use client"

import { useState } from "react"
import { Alert } from "@/registry/alert/alert"
import { Button } from "@/registry/button/button"

// Notes: they're there when the page loads, so there's no news to read out.
export function AlertDemo() {
  return (
    <div className="flex w-full max-w-140 flex-col gap-3">
      <Alert role="note" title="Editing is off until Monday">We&apos;re moving the files. You can still read them.</Alert>
      <Alert role="note" type="success" title="Your domain is connected" />
      <Alert role="note" type="warning" title="Your trial ends in three days">Add a card to keep your projects.</Alert>
      <Alert role="note" type="error" title="The payment didn't go through">Your bank said no. Try another card.</Alert>
    </div>
  )
}

export function ClosingAlertDemo() {
  const [open, setOpen] = useState(true)
  if (!open) return <Button variant="glass" onClick={() => setOpen(true)}>Show it again</Button>
  return (
    <Alert
      type="warning"
      title="Your trial ends in three days"
      className="max-w-140"
      action={<Button size="sm">Add a card</Button>}
      onClose={() => setOpen(false)}
    >
      Your projects stay for a month after that.
    </Alert>
  )
}
