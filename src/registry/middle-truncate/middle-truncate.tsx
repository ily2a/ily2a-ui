import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** How much of the end stays: the extension and the five characters before it, or the last eight. */
function endLength(text: string) {
  const dot = text.lastIndexOf(".")
  const extension = dot > 0 ? text.length - dot : 0
  return extension > 1 && extension <= 6 ? extension + 5 : 8
}

export type MiddleTruncateProps = Omit<ComponentProps<"span">, "children"> & {
  /** The whole text, like a file name. */
  text: string
  /** How many characters at the end always show. By default, a file's extension and the five before it. */
  end?: number
}

/**
 * Cuts a long name in the middle, invoice-2026…final.pdf, so both ends still show.
 * The whole name stays in the page as one piece of text: screen readers read it, and copying takes it all.
 */
export function MiddleTruncate({ text, end = endLength(text), title = text, className, ...props }: MiddleTruncateProps) {
  const cut = Math.max(0, text.length - end)
  const head = text.slice(0, cut)
  const tail = text.slice(cut)
  return (
    <span data-slot="middle-truncate" title={title} {...props} className={cn("flex min-w-0 max-w-full", className)}>
      {head ? (
        <>
          {/* The end is in this line too, at no size. Split over two boxes, browsers read the name with a
              space in it and copy it with a line break. */}
          <span className="truncate">
            {head}
            {tail && <span className="text-[0px] leading-none tracking-normal">{tail}</span>}
          </span>
          {/* The end people see is drawn by CSS, so it isn't read out or copied twice. */}
          {tail && <span aria-hidden="true" data-end={tail} className="shrink-0 whitespace-pre after:content-[attr(data-end)]" />}
        </>
      ) : (
        <span className="shrink-0 whitespace-pre">{text}</span>
      )}
    </span>
  )
}
