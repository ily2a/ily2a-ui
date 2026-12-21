import type { Metadata } from "next"
import { ContactFormDemo } from "@/components/demos/contact-form-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A name, an email and a message. The button shows it is sending, then a quiet line."

export const metadata: Metadata = { title: "Contact form", description: DESCRIPTION }

export default function ContactFormPage() {
  return (
    <ItemPage
      name="contact-form"
      title="Contact form"
      description={DESCRIPTION}
      tags={["shadcn registry"]}
      lead="Three fields and a send. If your onSubmit takes a moment, the button shows a spinner, then a quiet line. Throw from it and the form says the send failed, with the fields still there to try again. For one field on its own, use the Input or the Textarea."
      preview={<ContactFormDemo />}
      previewCode={`<ContactForm onSubmit={async (values) => {
  await send(values)
}} />`}
      install="It lands in components/ily2a/contact-form.tsx and brings the Button, the Input and the Textarea with it. You do the sending."
      usage={`"use client"

import { ContactForm } from "@/components/ily2a/contact-form"

export function WriteIn() {
  return (
    <ContactForm
      onSubmit={async (values) => {
        const response = await fetch("/api/contact", {
          method: "POST",
          body: JSON.stringify(values),
        })
        if (!response.ok) throw new Error("Could not send")
      }}
    />
  )
}`}
      usageLabel="components/write-in.tsx"
      propsLead="It also takes everything a form does. onSubmit here is the one that receives the three fields."
      props={[
        { name: "onSubmit", type: "(values: ContactValues) => Promise<void> | void", default: "–", description: "Sends name, email and message. Throw, or reject, when it fails." },
        { name: "nameLabel", type: "string", default: '"Name"', description: "The name field's label." },
        { name: "emailLabel", type: "string", default: '"Email"', description: "The email field's label." },
        { name: "messageLabel", type: "string", default: '"Message"', description: "The message field's label." },
        { name: "submitLabel", type: "string", default: '"Send"', description: "The button's label. A spinner takes its place while a slow send runs." },
        { name: "sent", type: "ReactNode", default: '"Sent."', description: "The quiet line once it has gone. The fields stay read-only: give the form a new key to start again." },
        { name: "failed", type: "ReactNode", default: '"It didn\'t send. Try again."', description: "The line when sending throws." },
      ]}
      a11y={
        <>
          <li>Each field is named by its label. Email is an email field, and the name and email offer the browser&apos;s saved values.</li>
          <li>An empty field, or an email typed wrong, is caught on submit and the field says why.</li>
          <li>While it sends, the button is busy and the fields are read-only, so focus stays where it was. A second Enter doesn&apos;t send it twice.</li>
          <li>Once it has gone, or failed, a status says so. The failed line is in the destructive colour and in words.</li>
        </>
      }
    />
  )
}
