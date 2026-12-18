"use client"

import { ContactForm } from "@/registry/contact-form/contact-form"

export function ContactFormDemo() {
  return (
    <ContactForm
      className="w-full max-w-sm"
      onSubmit={() => new Promise((resolve) => setTimeout(resolve, 900))}
    />
  )
}
