export const BEFORE = `"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

interface Props {
  label?: string
  save: () => Promise<void>
}

// Saves, and says when it's done.
export function SaveButton({ label, save }: Props) {
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  return (
    <Button disabled={busy} onClick={press}>
      {saved ? "Saved" : label}
    </Button>
  )
}
`

export const AFTER = `"use client"

import { useState } from "react"
import { Button } from "@/components/ily2a/button"

interface Props {
  label?: string
  save: () => Promise<void>
}

// Saves, and says when it's done.
export function SaveButton({ label, save }: Props) {
  const [saved, setSaved] = useState(false)

  // The button shows its own spinner.
  return (
    <Button onClick={() => save().then(() => setSaved(true))}>
      {saved ? "Saved" : label}
    </Button>
  )
}
`

export const PATCH = `diff --git a/package.json b/package.json
--- a/package.json
+++ b/package.json
@@ -12,6 +12,6 @@
   "dependencies": {
     "next": "16.5.3",
-    "motion": "^14.2.0",
+    "motion": "^15.0.2",
     "react": "19.2.0"
   },
   "devDependencies": {
@@ -31,3 +31,4 @@
   "scripts": {
     "dev": "next dev",
+    "test": "vitest run",
     "build": "next build"
`
