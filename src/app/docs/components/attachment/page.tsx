import type { Metadata } from "next"
import { AttachmentDemo } from "@/components/demos/chat-parts-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"

const DESCRIPTION = "A file in a chat: its picture or a glyph, its name, and how far it has come."

export const metadata: Metadata = { title: "Attachment", description: DESCRIPTION }

export default function AttachmentPage() {
  return (
    <ItemPage
      name="attachment"
      title="Attachment"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="The Prompt input uses it for the files you add, and a Message for the ones you sent. For a place to drop files in a form, use the File upload."
      preview={<AttachmentDemo />}
      previewCode={`<AttachmentGroup aria-label="Files">
  <Attachment name="brief.pdf" size={184_000} />
  <Attachment name="icon.png" size={2_400} src="/icon.png" />
  <Attachment name="interview.m4a" progress={0.4} />
  <Attachment name="notes.md" error="Didn't upload." onRetry={retry} />
</AttachmentGroup>`}
      install="It lands in components/ily2a/attachment.tsx with the Spinner, and installs UI SDK and Motion for you."
      usage={`import { Attachment, AttachmentGroup } from "@/components/ily2a/attachment"

export function Files({ files }: { files: File[] }) {
  return (
    <AttachmentGroup aria-label="Files">
      {files.map((file) => <Attachment key={file.name} file={file} />)}
    </AttachmentGroup>
  )
}`}
      usageLabel="components/files.tsx"
      propsLead="It also takes everything a div does."
      props={[
        { name: "file", type: "File", default: "–", description: "A file the browser holds. Its name, size and picture come from it, and nothing is sent." },
        { name: "name, size", type: "string, number", default: "the file's", description: "Its name, and its size in bytes. A long name is cut in the middle, so its extension stays." },
        { name: "src", type: "string", default: "–", description: "A picture of it, in place of the glyph." },
        { name: "description", type: "ReactNode", default: "the size", description: "The line under the name." },
        { name: "progress", type: "number | null", default: "–", description: "It's on its way. Once that has taken 300ms the ring takes the picture's place: from 0 to 1 it fills, and null spins it." },
        { name: "done", type: "boolean", default: "false", description: "It has arrived: the ring closes into a tick." },
        { name: "error", type: "ReactNode", default: "–", description: "It didn't make it, and why." },
        { name: "onRetry, retryLabel", type: "() => void, string", default: '–, "Try again"', description: "Another try, beside the error." },
        { name: "onRemove, removeLabel", type: "() => void, string", default: '–, "Remove" and its name', description: "A button that takes it away." },
        { name: "action", type: "ReactNode", default: "–", description: "A control of your own, after the rest." },
      ]}
      a11y={
        <>
          <li>The name and the state are text, so the picture and the ring are hidden from screen readers.</li>
          <li>A name that&apos;s cut is still read and copied whole.</li>
          <li>AttachmentGroup is a list. Name it with aria-label.</li>
          <li>Say what went wrong in the error: red alone isn&apos;t enough.</li>
          <li>Both buttons are named after the file, and have a target bigger than they look.</li>
        </>
      }
    >
      <Subsection title="In a message" lead="Over the words, at the same end as the bubble.">
        <CodeBlock
          code={`<Message
  from="user"
  above={
    <AttachmentGroup aria-label="Files you sent" className="justify-end">
      <Attachment name="brief.pdf" size={184_000} />
    </AttachmentGroup>
  }
>
  What's missing from this?
</Message>`}
          lang="tsx"
          label="sent.tsx"
        />
      </Subsection>
    </ItemPage>
  )
}
