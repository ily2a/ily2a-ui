"use client"

import { useState } from "react"
import { CopyButton } from "@/registry/copy-button/copy-button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/input-group/input-group"

// Sits in the frame: the field keeps the outer stroke, and this one keeps the Copy button's confirm.
const COPY = "h-full rounded-l-none rounded-r-lg border-0 border-l border-(--field-border) bg-transparent px-4 shadow-none"

export function InputGroupDemo() {
  const [site, setSite] = useState("ily2a.net")
  return (
    <InputGroup className="max-w-sm">
      <InputGroupAddon>https://</InputGroupAddon>
      <InputGroupInput aria-label="Site" value={site} onValueChange={setSite} />
      <CopyButton variant="ghost" press="none" text={`https://${site}`} label="Copy" failedLabel="Copy" className={COPY} />
    </InputGroup>
  )
}
