"use client"

import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { CopyButton } from "@/registry/copy-button/copy-button"

/** Copies the page as Markdown, for a chat or a coding agent. The clipboard has to be written in the press, so it's fetched first. */
export function CopyPage() {
  const pathname = usePathname()
  const [markdown, setMarkdown] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${pathname}.md`, { signal: controller.signal })
      .then((response) => (response.ok ? response.text() : ""))
      .then(setMarkdown)
      .catch(() => {})
    return () => controller.abort()
  }, [pathname])

  return (
    <CopyButton
      size="sm"
      className="shrink-0"
      text={markdown}
      label="Copy page"
      copiedMessage="Page copied as Markdown"
      failedLabel="Couldn't copy"
      failedMessage="Couldn't copy the page. Add .md to its address to read it as Markdown."
      disabled={!markdown}
      focusableWhenDisabled
    />
  )
}
