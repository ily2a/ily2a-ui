// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { preloadFeatures } from "motion/react"
import { renderToString } from "react-dom/server"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { CardStack, type CardStackProps } from "../card-stack/card-stack"
import { setupDom } from "./setup-dom"

setupDom()
beforeAll(async () => void (await preloadFeatures()))
afterEach(cleanup)

const TOWNS = ["Lisbon", "Kyoto", "Marrakesh", "Bergen", "Porto"]
const heard = () => [...document.querySelectorAll("[data-ui-sdk-announcer]")].map((node) => node.textContent).join(" ")

function setup(props: Partial<CardStackProps> = {}, towns = TOWNS) {
  const onSwipe = vi.fn()
  const { container } = render(
    <CardStack aria-label="Places to go" onSwipe={onSwipe} {...props}>
      {towns.map((town) => <p key={town}>{town}</p>)}
    </CardStack>,
  )
  // One that's leaving is inert too, on its way out.
  const top = () => container.querySelector('[data-depth="0"]:not([inert])')?.textContent
  const left = screen.getByRole("button", { name: props.leftLabel ?? "Swipe left" })
  const right = screen.getByRole("button", { name: props.rightLabel ?? "Swipe right" })
  return { container, onSwipe, top, left, right }
}

describe("CardStack", () => {
  it("names the pile, and keeps the cards under the top one out of reach", () => {
    const { container, top } = setup()
    expect(screen.getByRole("group", { name: "Places to go" })).toBeTruthy()
    expect(top()).toBe("Lisbon")
    const under = [...container.querySelectorAll("[data-depth]:not([data-depth='0'])")]
    expect(under).toHaveLength(3)
    expect(under.every((card) => card.hasAttribute("inert"))).toBe(true)
    expect(screen.getByText("1 of 5")).toBeTruthy()
  })

  it("swipes with its buttons, says the next one, and goes round", async () => {
    const { onSwipe, top, left, right } = setup()
    fireEvent.click(right)
    expect(top()).toBe("Kyoto")
    expect(onSwipe).toHaveBeenLastCalledWith(0, "right")
    await waitFor(() => expect(heard()).toContain("2 of 5. Kyoto"))
    // Quicker than the cards fly.
    for (let press = 0; press < 4; press++) fireEvent.click(left)
    expect(onSwipe).toHaveBeenLastCalledWith(4, "left")
    expect(top()).toBe("Lisbon")
    expect(screen.getByText("1 of 5")).toBeTruthy()
  })

  it("takes the arrow keys on either button, each to its own side", () => {
    const { onSwipe, left } = setup()
    left.focus()
    fireEvent.keyDown(left, { key: "ArrowRight" })
    fireEvent.keyDown(left, { key: "ArrowLeft" })
    fireEvent.keyDown(left, { key: "ArrowDown" })
    expect(onSwipe.mock.calls).toEqual([[0, "right"], [1, "left"]])
  })

  it("runs out without a loop, and keeps the focus on the button that ended it", async () => {
    const { onSwipe, top, right } = setup({ loop: false, leftLabel: "Skip", rightLabel: "Keep", showLabels: true, empty: <p>That&apos;s all of them.</p> }, ["Lisbon", "Kyoto"])
    right.focus()
    fireEvent.click(right)
    expect(screen.queryByText("That's all of them.")).toBeNull()
    fireEvent.click(right)
    await waitFor(() => expect(top()).toBeUndefined())
    expect(screen.getByText("That's all of them.")).toBeTruthy()
    expect(document.activeElement).toBe(right)
    expect(right.getAttribute("aria-disabled")).toBe("true")
    fireEvent.click(right)
    fireEvent.keyDown(right, { key: "ArrowLeft" })
    expect(onSwipe).toHaveBeenCalledTimes(2)
    expect(screen.getByText("2 of 2")).toBeTruthy()
  })

  it("brings a lone card back round", () => {
    const { onSwipe, top, right } = setup({}, ["Lisbon"])
    fireEvent.click(right)
    fireEvent.click(right)
    expect(top()).toBe("Lisbon")
    expect(onSwipe.mock.calls).toEqual([[0, "right"], [0, "right"]])
  })

  it("says the place in your own words, and is all there on the server", () => {
    setup({ placeLabel: (place, count) => `${place} sur ${count}` })
    expect(screen.getByText("1 sur 5")).toBeTruthy()
    const html = renderToString(<CardStack aria-label="Places to go">{TOWNS.map((town) => <p key={town}>{town}</p>)}</CardStack>)
    expect(html).toContain("Lisbon")
    expect(html).toContain("1 of 5")
  })
})
