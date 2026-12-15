"use client"

import { Button } from "@/registry/button/button"
import { toast, Toaster } from "@/registry/toast/toast"

const send = () => new Promise((resolve) => setTimeout(resolve, 1600))

export function ToastDemo() {
  return (
    <>
      <Button onClick={() => { toast.success("Changes saved") }}>Save</Button>
      <Button
        variant="glass"
        onClick={() => { toast.promise(send(), { loading: "Sending your message…", success: "Message sent", error: "It didn't send" }) }}
      >
        Send
      </Button>
      <Button
        variant="glass"
        onClick={() => {
          toast("Project deleted", {
            description: "It's gone from your list.",
            action: { label: "Undo", onAction: () => { toast.success("Project restored") } },
          })
        }}
      >
        Delete
      </Button>
      <Button variant="glass" onClick={() => { toast.error("Couldn't save", { description: "You're offline. Try again in a bit." }) }}>
        Fail
      </Button>
      <Toaster />
    </>
  )
}
