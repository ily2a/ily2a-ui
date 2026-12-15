"use client"

import { useState } from "react"
import { PasswordPage } from "@/registry/password-page/password-page"

const DEMO_PASSWORD = "please"

export function PasswordDemo() {
  // Once open, a real page takes its place. Here it locks again.
  const [round, setRound] = useState(0)
  return (
    <PasswordPage
      key={round}
      headingLevel={3}
      className="min-h-0 bg-clear px-0 py-4"
      onUnlock={async (password) => {
        await new Promise((resolve) => setTimeout(resolve, 700))
        return password === DEMO_PASSWORD
      }}
      onUnlocked={() => setTimeout(() => setRound((n) => n + 1), 1200)}
    >
      Here it&apos;s &quot;{DEMO_PASSWORD}&quot;. Try a wrong one too.
    </PasswordPage>
  )
}
