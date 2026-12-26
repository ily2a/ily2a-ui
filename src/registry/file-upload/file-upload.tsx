"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize,
} from "@ui-sdk/react/file-input"
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { MiddleTruncate } from "@/components/ily2a/middle-truncate"
import { Spinner, holdSpinner, useShowSpinner } from "@/components/ily2a/spinner"
import { cn } from "@/lib/utils"

const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const MESSAGE = "text-xs leading-normal"
const STROKE = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

type Upload = { state: "sending"; progress?: number } | { state: "done" } | { state: "failed" }

export interface UploadContext {
  /** Call it as bytes go out, from 0 to 1, and the ring fills. Never call it, and the ring spins. */
  onProgress: (progress: number) => void
  /** Aborts when the file is removed or the page leaves. Pass it to fetch. */
  signal: AbortSignal
}

// Hugeicons file-01.
function FileGlyph({ className }: { className: string }) {
  return (
    <svg {...STROKE} aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      <path d="M8 7L16 7M8 11L12 11" />
      <path d="M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z" />
    </svg>
  )
}

/** The file's glyph until it has been sending a moment, then the ring that fills as it goes and closes into a tick. */
function UploadMark({ upload }: { upload: Upload | undefined }) {
  const sending = upload?.state === "sending"
  const done = upload?.state === "done"
  // The ring is there unseen before that, so a quick upload still closes it into its tick.
  const ring = useShowSpinner(sending) || done
  if (upload?.state === "failed") return <FileGlyph className="text-destructive" />
  return (
    <span className="grid shrink-0 *:col-start-1 *:row-start-1">
      {!ring && <FileGlyph className="text-muted-foreground" />}
      {(sending || ring) && <Spinner progress={sending ? upload.progress : undefined} done={done} className={cn(!ring && "opacity-0")} />}
    </span>
  )
}

function defaultRejectMessage(file: File, reason: string) {
  if (reason === "file-too-large") return `${file.name} is too big.`
  if (reason === "file-too-small") return `${file.name} is too small.`
  if (reason === "file-type") return `${file.name} isn't a kind of file we take.`
  if (reason === "too-many-files") return `${file.name} is one too many.`
  return `${file.name} can't be added.`
}

export type FileUploadProps = Omit<
  ComponentProps<typeof FileInput>,
  "className" | "style" | "render" | "children" | "directory" | "capture"
> & {
  label: ReactNode
  /** Sends one file. Its ring fills, then turns into a tick; if it throws, the row offers another try. Without it, the files wait for the form. */
  onUpload?: (file: File, context: UploadContext) => Promise<unknown>
  /** The drop zone's words, and its button's. */
  prompt?: ReactNode
  browseLabel?: ReactNode
  retryLabel?: ReactNode
  /** Says why a file was left out. `reason` is file-type, file-too-large, file-too-small, too-many-files, or your validate's. */
  rejectMessage?: (file: File, reason: string) => string
  /** What screen readers hear when a file is up, or didn't make it. */
  uploadedMessage?: (file: File) => string
  failedMessage?: (file: File) => string
  /** A line under the drop zone, like what you take. */
  description?: ReactNode
  /** Your own error, like one from the server: it shows as invalid while it's set. */
  error?: ReactNode
  className?: string
}

/** A place to drop files, and a row for each with its progress. */
export function FileUpload({
  label,
  onUpload,
  prompt = "Drop a file here, or",
  browseLabel = "pick one",
  retryLabel = "Try again",
  rejectMessage = defaultRejectMessage,
  uploadedMessage = (file) => `${file.name} uploaded`,
  failedMessage = (file) => `${file.name} didn't upload`,
  description,
  error,
  className,
  disabled,
  defaultValue,
  onValueChange,
  onReject,
  ...rest
}: FileUploadProps) {
  const [uploads, setUploads] = useState<ReadonlyMap<File, Upload>>(new Map())
  const [rejected, setRejected] = useState<string[]>([])
  const [news, setNews] = useState("")
  const running = useRef(new Map<File, AbortController>())

  useEffect(() => {
    const all = running.current
    return () => all.forEach((upload) => upload.abort())
  }, [])

  const mark = (file: File, upload: Upload | null) =>
    setUploads((before) => {
      const next = new Map(before)
      if (upload) next.set(file, upload)
      else next.delete(file)
      return next
    })

  const send = async (file: File) => {
    if (!onUpload) return
    const controller = new AbortController()
    running.current.set(file, controller)
    mark(file, { state: "sending" })
    setNews("")
    let sent = false
    try {
      // A ring that has shown stays long enough to be seen before the tick or the retry takes its place.
      await holdSpinner(
        onUpload(file, {
          signal: controller.signal,
          onProgress: (progress) => {
            if (running.current.get(file) === controller) mark(file, { state: "sending", progress })
          },
        }),
      )
      sent = true
    } catch {
      // It shows as failed below.
    }
    if (running.current.get(file) === controller) running.current.delete(file)
    if (controller.signal.aborted) return
    mark(file, { state: sent ? "done" : "failed" })
    setNews(sent ? uploadedMessage(file) : failedMessage(file))
  }

  return (
    <Field disabled={disabled} invalid={error ? true : undefined} className={cn("flex w-full flex-col gap-2 data-[disabled]:opacity-50", className)}>
      <FieldLabel className="w-fit text-base leading-normal text-foreground select-none">{label}</FieldLabel>
      <FileInput
        {...rest}
        disabled={disabled}
        defaultValue={defaultValue}
        onValueChange={(files, details) => {
          onValueChange?.(files, details)
          if (details.canceled) return
          setRejected([])
          for (const file of details.removed) {
            running.current.get(file)?.abort()
            running.current.delete(file)
            mark(file, null)
          }
          for (const file of details.added) void send(file)
        }}
        onReject={(files, details) => {
          onReject?.(files, details)
          setRejected(files.map(({ file, reasons }) => rejectMessage(file, reasons[0] ?? "")))
        }}
        className="relative flex flex-col gap-2"
      >
        <FileInputDropzone
          className={cn(
            "group relative flex flex-col items-center gap-2 rounded-lg border border-dashed bg-(--field) px-4 py-7 text-center text-sm leading-normal text-muted-foreground transition-colors",
            error ? "border-destructive" : "border-(--field-border)",
            "data-dragging:border-solid data-dragging:border-primary data-dragging:text-foreground data-drag-reject:border-destructive",
            "has-focus-visible:outline-hidden has-focus-visible:ring-2 has-focus-visible:ring-ring [@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[disabled]:hover:border-(--field-border-focus)",
            EASE,
          )}
        >
          {/* Hugeicons upload-04. The arrow lifts when a file is held over it. */}
          <svg {...STROKE} aria-hidden="true" className="size-6 text-primary group-data-drag-reject:text-destructive">
            <path d="M5.25 21H18.75C18.9822 21 19.0983 21 19.196 20.9904C20.1456 20.8968 20.8968 20.1456 20.9904 19.196C21 19.0983 21 18.9822 21 18.75C21 18.5178 21 18.4017 20.9904 18.304C20.8968 17.3544 20.1456 16.6032 19.196 16.5096C19.0983 16.5 18.9822 16.5 18.75 16.5H17.0607C16.8324 16.5 16.7182 16.5 16.6087 16.5121C16.2317 16.5538 15.8742 16.7018 15.5781 16.939C15.4921 17.0079 15.4114 17.0886 15.25 17.25C15.0886 17.4114 15.0079 17.4921 14.9219 17.561C14.6258 17.7982 14.2683 17.9462 13.8913 17.9879C13.7818 18 13.6676 18 13.4393 18H10.5607C10.3324 18 10.2182 18 10.1087 17.9879C9.73165 17.9462 9.37423 17.7982 9.07814 17.561C8.99213 17.4921 8.91142 17.4114 8.75 17.25C8.58858 17.0886 8.50787 17.0079 8.42186 16.939C8.12577 16.7018 7.76835 16.5538 7.3913 16.5121C7.28177 16.5 7.16763 16.5 6.93934 16.5H5.25C5.01783 16.5 4.90175 16.5 4.80397 16.5096C3.85441 16.6032 3.10315 17.3544 3.00963 18.304C3 18.4017 3 18.5178 3 18.75C3 18.9822 3 19.0983 3.00963 19.196C3.10315 20.1456 3.85441 20.8968 4.80397 20.9904C4.90175 21 5.01783 21 5.25 21Z" />
            <path
              d="M16.5 7.49996C16.5 7.49996 13.1858 3.00001 12 3C10.8141 2.99999 7.5 7.5 7.5 7.5M12 4V15"
              className={cn("transition-transform group-data-dragging:-translate-y-0.75", EASE)}
            />
          </svg>
          <p>
            {prompt}{" "}
            {/* The whole zone is the button: its ::after covers it. */}
            <FileInputTrigger className="cursor-pointer font-bold text-foreground outline-none after:absolute after:inset-0 data-[disabled]:cursor-not-allowed">
              {browseLabel}
            </FileInputTrigger>
          </p>
        </FileInputDropzone>

        <FileInputList aria-label={typeof label === "string" ? label : undefined} className="flex flex-col gap-2 outline-none empty:hidden">
          <FileInputItem
            className={cn(
              "flex min-w-0 items-center gap-3 rounded-lg bg-(--field) py-2.5 pr-3 pl-3.5 outline-none transition-[opacity,translate] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring starting:-translate-y-1 starting:opacity-0",
              EASE,
            )}
          >
            {({ file }) => {
              const upload = uploads.get(file)
              return (
                <>
                  <UploadMark upload={upload} />
                  <MiddleTruncate text={file.name} className="flex-1 text-sm leading-normal text-foreground" />
                  {upload?.state === "failed" ? (
                    <button
                      type="button"
                      onClick={(event) => {
                        // This button is about to go: keep the keyboard on its row.
                        event.currentTarget.closest<HTMLElement>("[data-slot=file-input-item]")?.focus()
                        void send(file)
                      }}
                      className={cn(MESSAGE, "relative shrink-0 cursor-pointer rounded-sm font-bold text-destructive outline-none after:absolute after:-inset-3 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring")}
                    >
                      {retryLabel}{" "}
                      <span className="sr-only">{file.name}</span>
                    </button>
                  ) : (
                    <span className={cn(MESSAGE, "shrink-0 text-muted-foreground tabular-nums")}>
                      {upload?.state === "sending" && upload.progress !== undefined
                        ? `${Math.round(upload.progress * 100)}%`
                        : formatFileSize(file.size)}
                    </span>
                  )}
                  <FileInputItemRemove className="relative shrink-0 cursor-pointer rounded-sm text-muted-foreground outline-none after:absolute after:-inset-3 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                    <svg {...STROKE} aria-hidden="true" className="size-4.5">
                      <path d="M19 5L5 19M5 5L19 19" />
                    </svg>
                  </FileInputItemRemove>
                </>
              )
            }}
          </FileInputItem>
        </FileInputList>
      </FileInput>

      {/* UI SDK already tells screen readers which files were left out. */}
      {rejected.map((message) => (
        <p key={message} className={cn(MESSAGE, "text-destructive")}>{message}</p>
      ))}
      {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
      {error ? (
        <div aria-live="polite">
          <FieldError match className={cn(MESSAGE, "text-destructive")}>{error}</FieldError>
        </div>
      ) : (
        <FieldError className={cn(MESSAGE, "text-destructive")} />
      )}
      <p role="status" className="sr-only">{news}</p>
    </Field>
  )
}
