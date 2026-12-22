"use client"

import { isComposing } from "@ui-sdk/core"
import { FileInput, FileInputDropzone, FileInputItem, FileInputItemRemove, FileInputList, FileInputTrigger } from "@ui-sdk/react/file-input"
import { Textarea } from "@ui-sdk/react/textarea"
import { motion, useReducedMotion } from "motion/react"
import { useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { Attachment, AttachmentRemove } from "@/components/ily2a/attachment"
import { Button } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"
import { useUploads, type UploadContext } from "./use-uploads"

export type { UploadContext }

const EASE_OUT = [0.23, 1, 0.32, 1] as const
// The Copy button's swap: one glyph erases along its outline, then the next draws on.
const ERASE = { pathLength: { duration: 0.16, ease: [0.55, 0, 1, 0.45] as const }, opacity: { duration: 0, delay: 0.16 } }
const DRAW = { pathLength: { duration: 0.28, ease: EASE_OUT, delay: 0.12 }, opacity: { duration: 0, delay: 0.12 } }
const FADE_IN = { duration: 0.2, pathLength: { duration: 0 } }
const FADE_OUT = { duration: 0.2, pathLength: { duration: 0, delay: 0.2 } }
const SHOWN = { pathLength: 1, pathSpacing: 1, opacity: 1 }
const GONE = { pathLength: 0, pathSpacing: 1, opacity: 0 }

// Hugeicons: arrow-up-02, and stop, a little smaller about its centre.
const ARROW = ["M12 5.5V19", "M18 11C18 11 13.5811 5.00001 12 5C10.4188 4.99999 6 11 6 11"]
const STOP = ["M5.2 12C5.2 9.213 5.2 7.819 5.892 6.831C6.148 6.466 6.466 6.148 6.831 5.892C7.819 5.2 9.213 5.2 12 5.2C14.787 5.2 16.181 5.2 17.169 5.892C17.534 6.148 17.852 6.466 18.108 6.831C18.8 7.819 18.8 9.213 18.8 12C18.8 14.787 18.8 16.181 18.108 17.169C17.852 17.534 17.534 17.852 17.169 18.108C16.181 18.8 14.787 18.8 12 18.8C9.213 18.8 7.819 18.8 6.831 18.108C6.466 17.852 6.148 17.534 5.892 17.169C5.2 16.181 5.2 14.787 5.2 12Z"]

function defaultRejectMessage(file: File, reason: string) {
  if (reason === "file-too-large") return `${file.name} is too big.`
  if (reason === "file-too-small") return `${file.name} is too small.`
  if (reason === "file-type") return `${file.name} isn't a kind of file we take.`
  if (reason === "too-many-files") return `${file.name} is one too many.`
  return `${file.name} can't be added.`
}

export interface PromptMessage {
  /** What was typed, trimmed. */
  text: string
  files: File[]
}

export type PromptInputProps = Omit<ComponentProps<"div">, "children" | "onChange" | "defaultValue"> & {
  /** Runs on Enter or Send. The box empties, unless you return false. */
  onSend: (message: PromptMessage) => boolean | void
  /** An answer is on its way: Send turns into Stop. You can keep typing meanwhile. */
  busy?: boolean
  /** Runs on Stop. Without it, the button waits. */
  onStop?: () => void
  /** The field's name, for screen readers. */
  label?: string
  placeholder?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  /** Takes files: from a button, a drop or a paste. */
  attach?: boolean
  /** The kinds it takes, like "image/*,.pdf". */
  accept?: string
  maxFiles?: number
  /** In bytes. */
  maxSize?: number
  /** Sends each file as soon as it's added, and Send waits for them. Without it, the files come with the message. */
  onUpload?: (file: File, context: UploadContext) => Promise<unknown>
  /** Says why a file was left out. */
  rejectMessage?: (file: File, reason: string) => string
  failedMessage?: ReactNode
  /** Your own buttons, beside the attach button. */
  tools?: ReactNode
  attachLabel?: string
  /** The name of the list of files. */
  filesLabel?: string
  sendLabel?: string
  stopLabel?: string
}

/** Where you write to the assistant: it grows with your words, takes files, and its arrow turns into a stop. */
export function PromptInput({
  onSend,
  busy = false,
  onStop,
  label = "Message",
  placeholder = "Ask anything",
  value,
  defaultValue = "",
  onValueChange,
  disabled = false,
  attach = false,
  accept,
  maxFiles,
  maxSize,
  onUpload,
  rejectMessage = defaultRejectMessage,
  failedMessage = "Didn't upload.",
  tools,
  attachLabel = "Attach files",
  filesLabel = "Attached files",
  sendLabel = "Send",
  stopLabel = "Stop",
  className,
  ...props
}: PromptInputProps) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [typed, setTyped] = useState(defaultValue)
  const [files, setFiles] = useState<File[]>([])
  const [rejected, setRejected] = useState<string[]>([])
  const { uploads, start, drop } = useUploads(onUpload)

  const text = value ?? typed
  const write = (next: string) => {
    setTyped(next)
    onValueChange?.(next)
  }
  const waiting = Boolean(onUpload) && files.some((file) => uploads.get(file)?.state !== "done")
  const canSend = !busy && !disabled && !waiting && (text.trim() !== "" || files.length > 0)

  const send = () => {
    if (!canSend) return
    if (onSend({ text: text.trim(), files }) === false) return
    write("")
    files.forEach(drop)
    setFiles([])
    setRejected([])
    field.current?.focus({ preventScroll: true })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.altKey || isComposing(event)) return
    // On a phone, Enter is how you get a new line: the button sends.
    if (!event.metaKey && !event.ctrlKey && window.matchMedia("(pointer: coarse)").matches) return
    event.preventDefault()
    send()
  }

  return (
    <div data-slot="prompt-input" {...props} className={cn("flex w-full flex-col gap-2", className)}>
      <FileInput
        multiple
        accept={accept}
        maxFiles={maxFiles}
        maxSize={maxSize}
        disabled={disabled || !attach}
        value={files}
        onValueChange={(next, details) => {
          setFiles(next)
          setRejected([])
          details.removed.forEach(drop)
          for (const file of details.added) void start(file)
        }}
        onReject={(left) => setRejected(left.map(({ file, reasons }) => rejectMessage(file, reasons[0] ?? "")))}
      >
        <FileInputDropzone
          pasteTarget={() => field.current}
          className={cn(
            "relative flex flex-col rounded-xl border border-(--glass-border) bg-(--surface-blur) backdrop-blur-xl transition-[border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:border-(--border-hover)",
            // The whole box is the field, so it shows the field's focus.
            "has-[textarea:focus-visible]:border-(--field-border-focus) has-[textarea:focus-visible]:shadow-[inset_0_0_0_1px_var(--field-border-focus)]",
            "data-dragging:border-primary data-drag-reject:border-destructive",
            disabled && "opacity-50",
          )}
        >
          <FileInputList aria-label={filesLabel} className="flex flex-wrap gap-2 px-3 pt-3 outline-none empty:hidden">
            <FileInputItem className="max-w-full min-w-0 rounded-lg outline-none transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none starting:translate-y-1 starting:opacity-0">
              {({ file }) => {
                const upload = uploads.get(file)
                return (
                  <Attachment
                    file={file}
                    progress={upload?.state === "sending" ? (upload.progress ?? null) : undefined}
                    done={upload?.state === "done"}
                    error={upload?.state === "failed" ? failedMessage : undefined}
                    onRetry={() => void start(file)}
                    action={<FileInputItemRemove render={<AttachmentRemove />} />}
                  />
                )
              }}
            </FileInputItem>
          </FileInputList>

          <Textarea
            ref={field}
            aria-label={label}
            placeholder={placeholder}
            value={text}
            onValueChange={write}
            onKeyDown={onKeyDown}
            disabled={disabled}
            rows={1}
            autoResize
            className="max-h-50 min-h-12 w-full resize-none border-0 bg-(--color-clear) px-4 pt-3.5 pb-2 text-base leading-normal text-foreground outline-none [scrollbar-width:thin] placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed"
          />

          <div className="flex items-center gap-1 p-2 pt-0">
            {attach && (
              <FileInputTrigger
                render={<Button variant="ghost" size="icon-sm" aria-label={attachLabel} className="overflow-visible after:absolute after:-inset-1" />}
              >
                {/* Hugeicons attachment. */}
                <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19.75 13.5L13.4069 19.8431C12.346 20.904 10.9071 21.5 9.40685 21.5C6.28266 21.5 3.75 18.9673 3.75 15.8431C3.75 14.3429 4.34599 12.904 5.40686 11.8431L13.6109 3.63909C14.3403 2.90974 15.3295 2.5 16.3609 2.5C18.5088 2.5 20.25 4.2412 20.25 6.38909C20.25 7.42054 19.8403 8.40974 19.1109 9.13909L11.3713 16.8787C10.9735 17.2765 10.4339 17.5 9.87132 17.5C8.69975 17.5 7.75 16.5503 7.75 15.3787C7.75 14.8161 7.9735 14.2765 8.37132 13.8787L14.25 8" />
                </svg>
              </FileInputTrigger>
            )}
            {tools}
            <Button
              size="icon-sm"
              aria-label={busy ? stopLabel : sendLabel}
              disabled={busy ? !onStop : !canSend}
              // It's the same button all along, so the keyboard never loses its place.
              focusableWhenDisabled
              // Pressing it leaves the caret, and a phone's keyboard, where they are.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => (busy ? onStop?.() : send())}
              className="ms-auto overflow-visible after:absolute after:-inset-1"
            >
              <SendGlyph busy={busy} />
            </Button>
          </div>
        </FileInputDropzone>
      </FileInput>
      {/* UI SDK already tells screen readers which files were left out. */}
      {rejected.map((message) => (
        <p key={message} className="px-4 text-xs leading-normal text-destructive">{message}</p>
      ))}
    </div>
  )
}

function SendGlyph({ busy }: { busy: boolean }) {
  const reduced = useReducedMotion()
  const draw = reduced ? FADE_IN : DRAW
  const erase = reduced ? FADE_OUT : ERASE
  const glyph = (paths: string[], on: boolean) =>
    paths.map((d) => <motion.path key={d} d={d} initial={false} animate={on ? SHOWN : GONE} transition={on ? draw : erase} />)
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {glyph(ARROW, !busy)}
      {glyph(STOP, busy)}
    </svg>
  )
}
