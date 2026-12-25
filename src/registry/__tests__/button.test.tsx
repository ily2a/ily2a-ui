// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Button, type ButtonVariant } from "../button/button"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

// Typed so that a new look has to be added here.
const LOOKS: Record<ButtonVariant, true> = {
  primary: true, dark: true, cta: true, glass: true, surface: true, destructive: true, "back-to-top": true, sweep: true, ghost: true, close: true,
}

describe("Button", () => {
  // Windows High Contrast drops fills and shadows: without a border, a filled button is only its words.
  it.each(Object.keys(LOOKS) as ButtonVariant[])("%s has an edge in High Contrast", (variant) => {
    render(<Button variant={variant}>Save</Button>)
    expect(screen.getByRole("button", { name: "Save" }).className).toMatch(/(?:^|\s)(?:forced-colors:)?border(?:-2)?(?:\s|$)/)
  })
})
