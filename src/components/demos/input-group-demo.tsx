"use client"

import { useState } from "react"
import { CopyButton } from "@/registry/copy-button/copy-button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/input-group/input-group"

// Sits in the frame: the field keeps the stroke, and this one keeps the Copy button's confirm.
const COPY = "h-full rounded-s-none rounded-e-lg border-0 bg-transparent px-4 shadow-none"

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

const CODES = ["LUMEN-7Q2F", "LUMEN-4KX9", "LUMEN-M31D", "LUMEN-8RTW"]

/** A plain button in the frame. */
export function InputGroupButtonDemo() {
  const [code, setCode] = useState(CODES[0]!)
  return (
    <InputGroup className="max-w-sm">
      <InputGroupInput aria-label="Invite code" value={code} onValueChange={setCode} />
      <InputGroupButton onClick={() => setCode(CODES[(CODES.indexOf(code) + 1) % CODES.length]!)}>New code</InputGroupButton>
    </InputGroup>
  )
}
