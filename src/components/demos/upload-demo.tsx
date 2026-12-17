"use client"

import { FileUpload, type UploadContext } from "@/registry/file-upload/file-upload"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Nothing leaves the page: it only pretends to send.
async function pretend(_file: File, { onProgress, signal }: UploadContext) {
  for (let step = 1; step <= 12; step++) {
    await wait(120 + Math.random() * 120)
    if (signal.aborted) return
    onProgress(step / 12)
  }
}

export function UploadDemo() {
  return (
    <FileUpload
      label="Attachments"
      description="Up to 5 MB each. This demo doesn't send them anywhere."
      multiple
      maxFiles={4}
      maxSize={5_000_000}
      onUpload={pretend}
      className="max-w-100"
    />
  )
}

const tried = new WeakSet<File>()

// Fails once per file, so its second try works.
async function flaky(file: File, context: UploadContext) {
  if (!tried.has(file)) {
    tried.add(file)
    await wait(1200)
    throw new Error("The train went into a tunnel")
  }
  await pretend(file, context)
}

export function FlakyUploadDemo() {
  return <FileUpload label="Photo" accept="image/*" description="One image. It fails the first time, on purpose." onUpload={flaky} className="max-w-100" />
}
