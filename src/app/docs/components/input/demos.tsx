"use client"

import { useState, type FormEvent } from "react"
import { Button } from "@/registry/button/button"
import { Input } from "@/registry/input/input"

export function ValidationDemo() {
  const [sent, setSent] = useState("")
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSent(String(new FormData(event.currentTarget).get("email")))
  }
  return (
    <form onSubmit={submit} className="flex w-full max-w-90 flex-col gap-4">
      <Input label="Email" name="email" type="email" required autoComplete="email" onValueChange={() => setSent("")} />
      <Button type="submit" variant="sweep" className="w-full">Subscribe</Button>
      <p role="status" className="min-h-5 text-center text-meta text-muted-foreground">{sent && `Subscribed ${sent}`}</p>
    </form>
  )
}
