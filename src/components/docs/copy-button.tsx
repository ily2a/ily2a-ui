"use client"

import { CopyButton as LibraryCopyButton } from "@/registry/copy-button/copy-button"
import { NO_BOX } from "@/components/docs/icon-button"

export function CopyButton({ text, label = "Copy code" }: { text: string; label?: string }) {
  return (
    <LibraryCopyButton
      iconOnly
      text={text}
      label={label}
      press="scale"
      className={NO_BOX}
      failedMessage="Couldn't copy it. Select the text and copy it yourself."
    />
  )
}
