import type { Metadata } from "next"
import { AlertDialogDemo, FailingAlertDialogDemo } from "@/components/demos/alert-dialog-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "A question that wants an answer. Press outside and it nudges, instead of going away."

export const metadata: Metadata = { title: "Alert dialog", description: DESCRIPTION }

export default function AlertDialogPage() {
  return (
    <ItemPage
      name="alert-dialog"
      title="Alert dialog"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="For what can't be undone. If it can be, do it and offer Undo in a Toast instead."
      preview={<AlertDialogDemo />}
      previewCode={`<AlertDialog>
  <AlertDialogTrigger render={<Button variant="glass" />}>Delete project</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogTitle>Delete this project?</AlertDialogTitle>
    <AlertDialogDescription>Its files go too, for everybody on the team. There's no undo.</AlertDialogDescription>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep it</AlertDialogCancel>
      <AlertDialogAction action={deleteProject}>Delete</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`}
      install="It lands in components/ily2a/alert-dialog.tsx, brings the ily2a Button for its answers, and installs UI SDK for you."
      usage={`"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ily2a/alert-dialog"
import { Button } from "@/components/ily2a/button"

export function DeleteAccount({ onDelete }: { onDelete: () => Promise<void> }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Delete account</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete your account?</AlertDialogTitle>
        <AlertDialogDescription>Everything you made goes with it.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction action={onDelete}>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}`}
      usageLabel="components/delete-account.tsx"
      propsLead="These go on AlertDialogAction, except open, which goes on AlertDialog. AlertDialogCancel takes variant and size too."
      props={[
        { name: "action", type: "() => void | Promise", default: "–", description: "What yes does. With a promise, the button spins and the dialog waits for it." },
        { name: "error", type: "ReactNode", default: '"That didn\'t work. Try again."', description: "Shown over the buttons when the promise fails. The dialog stays open." },
        { name: "variant", type: "ButtonVariant", default: '"destructive"', description: "Any look of the Button. Cancel is glass." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "Any size of the Button." },
        { name: "open", type: "boolean", default: "–", description: "Controls it, with onOpenChange. Leave both out and it looks after itself." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA alert dialog pattern: focus moves in, stays in, and goes back to the button that opened it.</li>
          <li>Put Cancel first, so it gets focus and Enter can&apos;t delete anything by accident. Escape means no.</li>
          <li>Name the buttons after what they do, like Delete and Keep it, not Yes and No.</li>
          <li>While it works, nothing closes it. If it fails, the error is read out.</li>
          <li>With reduced motion on, it fades instead of growing, and doesn&apos;t nudge.</li>
        </>
      }
    >
      <Subsection title="Waiting for your server" lead="Return a promise from action. Here the first try fails, so you can see what that looks like.">
        <Preview
          label="Waiting for your server example"
          code={
            <CodeBlock
              code={`<AlertDialogAction
  variant="primary"
  action={async () => {
    const response = await fetch("/api/publish", { method: "POST" })
    if (!response.ok) throw new Error("Publish failed")
  }}
  error="The server didn't answer. Try again."
>
  Publish
</AlertDialogAction>`}
              lang="tsx"
              label="publish.tsx"
            />
          }
        >
          <FailingAlertDialogDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
