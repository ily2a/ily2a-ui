import { useEffect, useRef, useState } from "react"

export type Upload = { state: "sending"; progress?: number } | { state: "done" } | { state: "failed" }

export interface UploadContext {
  /** Call it as bytes go out, from 0 to 1, and the ring fills. Never call it, and the ring spins. */
  onProgress: (progress: number) => void
  /** Aborts when the file is removed or the page leaves. Pass it to fetch. */
  signal: AbortSignal
}

/** Sends each file as it's added, and keeps where each one is. */
export function useUploads(onUpload?: (file: File, context: UploadContext) => Promise<unknown>) {
  const [uploads, setUploads] = useState<ReadonlyMap<File, Upload>>(new Map())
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

  const start = async (file: File) => {
    if (!onUpload) return
    const controller = new AbortController()
    running.current.set(file, controller)
    mark(file, { state: "sending" })
    try {
      await onUpload(file, {
        signal: controller.signal,
        onProgress: (progress) => {
          if (running.current.get(file) === controller) mark(file, { state: "sending", progress })
        },
      })
      if (!controller.signal.aborted) mark(file, { state: "done" })
    } catch {
      if (!controller.signal.aborted) mark(file, { state: "failed" })
    } finally {
      if (running.current.get(file) === controller) running.current.delete(file)
    }
  }

  const drop = (file: File) => {
    running.current.get(file)?.abort()
    running.current.delete(file)
    mark(file, null)
  }

  return { uploads, start, drop }
}
