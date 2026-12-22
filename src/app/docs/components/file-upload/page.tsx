import type { Metadata } from "next"
import { FlakyUploadDemo, UploadDemo } from "@/components/demos/upload-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A place to drop files. Each one's ring fills as it goes up, then closes into a tick."

export const metadata: Metadata = { title: "File upload", description: DESCRIPTION }

export default function FileUploadPage() {
  return (
    <ItemPage
      name="file-upload"
      title="File upload"
      description={DESCRIPTION}
      lead="Drop files on it, click anywhere in it, or paste a screenshot while it has focus."
      preview={<UploadDemo />}
      previewCode={`<FileUpload
  label="Attachments"
  description="Up to 5 MB each."
  multiple
  maxFiles={4}
  maxSize={5_000_000}
  onUpload={(file, { onProgress, signal }) => upload(file, onProgress, signal)}
/>`}
      install="It lands in components/ily2a/file-upload.tsx, brings the Spinner, and installs Motion and UI SDK for you."
      usage={`"use client"

import { FileUpload } from "@/components/ily2a/file-upload"

export function Attachments() {
  return (
    <FileUpload
      label="Attachments"
      multiple
      onUpload={async (file, { signal }) => {
        const response = await fetch("/api/files", { method: "POST", body: file, signal })
        if (!response.ok) throw new Error("Upload failed")
      }}
    />
  )
}`}
      usageLabel="components/attachments.tsx"
      propsLead={<>Also takes UI SDK&apos;s File Input props: multiple, minSize, value, onValueChange, name, required, validate…</>}
      props={[
        { name: "label", type: "ReactNode", default: "–", description: "Above the drop zone. Clicking it opens the file picker." },
        { name: "onUpload", type: "(file, { onProgress, signal }) => Promise", default: "–", description: "Sends one file. A ring shows once it has taken 300ms: call onProgress with 0 to 1 to fill it; without it, the ring spins. signal aborts if the file is removed." },
        { name: "accept", type: "string | string[]", default: "–", description: 'What it takes, like "image/*" or ".pdf".' },
        { name: "maxSize", type: "number", default: "–", description: "The biggest file it takes, in bytes." },
        { name: "maxFiles", type: "number", default: "–", description: "How many it holds, with multiple." },
        { name: "prompt", type: "ReactNode", default: '"Drop a file here, or"', description: "The drop zone's words. browseLabel is the part you press." },
        { name: "rejectMessage", type: "(file, reason) => string", default: "–", description: "Says why a file was left out, in your words or language." },
        { name: "error", type: "ReactNode", default: "–", description: "Your own error, like the server's. The drop zone shows as invalid while it's set." },
      ]}
      a11y={
        <>
          <li>A real button opens the file picker, so nobody has to drag.</li>
          <li>The files are one stop for Tab: arrow keys move through them and Delete removes one.</li>
          <li>Screen readers hear what was added, left out, and finished.</li>
          <li>A long name is cut in the middle so its extension stays, and it&apos;s still read and copied whole.</li>
          <li>A failed file says so and offers another try in words, not only in red.</li>
          <li>With reduced motion on, the ring jumps to where it is and the tick just appears.</li>
        </>
      }
    >
      <Subsection title="When it fails" lead="If onUpload throws, the row offers another try with the same file.">
        <Preview
          label="Failed upload example"
          code={
            <CodeBlock
              code={`<FileUpload label="Photo" accept="image/*" onUpload={upload} />`}
              lang="tsx"
              label="photo.tsx"
            />
          }
        >
          <FlakyUploadDemo />
        </Preview>
      </Subsection>
      <Subsection title="In a form" lead="Leave onUpload out and give it a name. The files wait in the field and go with the form.">
        <CodeBlock
          code={`<form action={send}>
  <FileUpload label="Attachments" name="files" multiple />
  <Button type="submit">Send</Button>
</form>`}
          lang="tsx"
          label="app/contact/page.tsx"
        />
      </Subsection>
      <Subsection title="Real progress" lead="fetch can't say how much it has sent yet. XMLHttpRequest can, in a few lines.">
        <CodeBlock
          code={`import type { UploadContext } from "@/components/ily2a/file-upload"

export function upload(file: File, { onProgress, signal }: UploadContext) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.upload.onprogress = (event) => onProgress(event.loaded / event.total)
    request.onload = () => (request.status < 400 ? resolve() : reject(new Error(request.statusText)))
    request.onerror = () => reject(new Error("No connection"))
    signal.addEventListener("abort", () => request.abort())
    request.open("POST", "/api/files")
    request.send(file)
  })
}`}
          lang="tsx"
          label="lib/upload.ts"
        />
      </Subsection>
    </ItemPage>
  )
}
