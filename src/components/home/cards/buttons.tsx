"use client"

import { BackToTop } from "@/registry/back-to-top/back-to-top"
import { BookingButton } from "@/registry/booking-button/booking-button"
import { Button } from "@/registry/button/button"
import { ContactButton } from "@/registry/contact-button/contact-button"
import { CopyButton } from "@/registry/copy-button/copy-button"

export function ButtonCard() {
  return (
    <>
      <Button>Get started</Button>
      <Button variant="glass">Read the docs</Button>
      <Button variant="sweep">Sweep</Button>
      <Button variant="dark" spotlight>Spotlight</Button>
    </>
  )
}

export function ContactCard() {
  return (
    <>
      <ContactButton />
      <div className="w-48">
        <ContactButton look="ripple" />
      </div>
    </>
  )
}

export function BookingCard() {
  return <BookingButton url="https://cal.com/ily2a/intro" />
}

export function CopyCard({ text }: { text: string }) {
  return <CopyButton text={text} />
}

export function BackToTopCard() {
  return (
    <>
      <BackToTop floating={false} />
      <BackToTop floating={false} size="default" className="gap-1.5">
        Back to top
      </BackToTop>
    </>
  )
}
