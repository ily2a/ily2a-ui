import type { Metadata } from "next"
import { DialogDemo, LongDialogDemo } from "@/components/demos/dialog-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A dialog for a task in the middle of the page. On phones it's a sheet you drag down to close."

export const metadata: Metadata = { title: "Dialog", description: DESCRIPTION }

export default function DialogPage() {
  return (
    <ItemPage
      name="dialog"
      title="Dialog"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="One component for both. With a mouse it opens in the middle; on a small touch screen it slides up and follows your finger. For a panel that stays a sheet, use the Drawer, and for a question that wants an answer, the Alert dialog."
      preview={<DialogDemo />}
      previewCode={`<Dialog>
  <DialogTrigger render={<Button variant="glass" />}>Edit profile</DialogTrigger>
  <DialogContent>
    <DialogTitle>Edit profile</DialogTitle>
    <DialogDescription>It shows next to everything you post.</DialogDescription>
    <DialogBody className="flex flex-col gap-4">
      <Input label="Name" />
      <Input label="Handle" />
    </DialogBody>
    <DialogFooter>
      <DialogClose render={<Button variant="glass" />}>Cancel</DialogClose>
      <DialogClose render={<Button />}>Save</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
      install="It lands in components/ily2a/dialog.tsx and installs UI SDK for you. The trigger and the buttons inside take any button."
      usage={`"use client"

import { useState } from "react"
import { Button } from "@/components/ily2a/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ily2a/dialog"
import { Input } from "@/components/ily2a/input"

export function RenameProject({ name, onRename }: { name: string; onRename: (name: string) => void }) {
  const [draft, setDraft] = useState(name)
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="glass" />}>Rename</DialogTrigger>
      <DialogContent>
        <DialogTitle>Rename the project</DialogTitle>
        <DialogDescription>Everyone on the team sees the new name.</DialogDescription>
        <DialogBody>
          <Input label="Name" value={draft} onValueChange={setDraft} />
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="glass" />}>Cancel</DialogClose>
          <DialogClose render={<Button />} onClick={() => onRename(draft)}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}`}
      usageLabel="components/rename-project.tsx"
      propsLead="These go on Dialog, except closeLabel, which goes on DialogContent. Every part takes the props of the UI SDK Dialog part it's built on."
      props={[
        { name: "presentation", type: '"auto" | "dialog" | "sheet"', default: '"auto"', description: "auto is a sheet on small touch screens and a dialog everywhere else. The other two force one." },
        { name: "open", type: "boolean", default: "–", description: "Controls it, with onOpenChange. Leave both out and it looks after itself." },
        { name: "dismissible", type: "boolean", default: "true", description: "Whether Escape, a press outside or a drag can close it. The close button always can." },
        { name: "closeLabel", type: "string", default: '"Close"', description: "Names the close button, in your language." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA modal dialog pattern: focus moves in, stays in, and goes back to the button that opened it. Escape closes it.</li>
          <li>DialogTitle names it and DialogDescription describes it. Always give it a title.</li>
          <li>The close button stays in the sheet, so nobody has to drag.</li>
          <li>With reduced motion on, it fades instead of growing or sliding.</li>
        </>
      }
    >
      <Subsection title="Long content" lead="Put it in DialogBody. It scrolls on its own, and the title and buttons stay where they are.">
        <Preview
          label="Long content example"
          code={
            <CodeBlock
              code={`<DialogContent>
  <DialogTitle>House rules</DialogTitle>
  <DialogBody>
    <ol>…</ol>
  </DialogBody>
  <DialogFooter>
    <DialogClose render={<Button />}>Fair enough</DialogClose>
  </DialogFooter>
</DialogContent>`}
              lang="tsx"
              label="house-rules.tsx"
            />
          }
        >
          <LongDialogDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
