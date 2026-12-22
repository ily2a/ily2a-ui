import { Attachment } from "@/registry/attachment/attachment"
import { MiddleTruncate } from "@/registry/middle-truncate/middle-truncate"

export function MiddleTruncateDemo() {
  return (
    // Drag its corner to see the names give way in the middle.
    <div className="flex w-72 max-w-full min-w-40 resize-x flex-col gap-3 overflow-hidden rounded-xl border border-(--glass-border) p-4">
      <MiddleTruncate text="invoice-2026-03-quarterly-summary-final.pdf" className="text-sm leading-normal text-foreground" />
      <MiddleTruncate text="IMG_20261214_184512_hero_background.png" className="text-sm leading-normal text-muted-foreground" />
      <Attachment name="brand-guidelines-2027-colour-and-type-v12.pdf" size={2_400_000} className="w-full" />
    </div>
  )
}
