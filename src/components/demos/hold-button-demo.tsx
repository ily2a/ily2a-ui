"use client"

import { HoldButton } from "@/registry/hold-button/hold-button"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function HoldButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <HoldButton onConfirm={() => {}}>Hold to delete</HoldButton>
      <HoldButton variant="primary" onConfirm={() => {}}>Hold to pay</HoldButton>
    </div>
  )
}

export function HoldSendDemo() {
  return <HoldButton variant="primary" seconds={0.8} hint="A little longer" onConfirm={() => {}}>Hold to send</HoldButton>
}

export function HoldWaitDemo() {
  return <HoldButton onConfirm={() => wait(1600)}>Hold to delete the project</HoldButton>
}

export function HoldWideDemo() {
  return <div className="w-full max-w-80"><HoldButton size="lg" className="w-full" onConfirm={() => {}}>Hold to delete your account</HoldButton></div>
}
