// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { BackToTop } from "../back-to-top/back-to-top"
import { BookingButton } from "../booking-button/booking-button"
import { ContactButton } from "../contact-button/contact-button"
import { CopyButton } from "../copy-button/copy-button"
import { GitHubLink } from "../github-link/github-link"
import { toWeeks } from "../github-link/github-activity"
import { TextLink } from "../text-link/text-link"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("BackToTop", () => {
  it("shows once the page scrolls past the threshold, and hides above it", () => {
    render(<BackToTop threshold={300} />)
    expect(screen.queryByRole("button", { name: "Back to top" })).toBeNull()
    act(() => {
      window.scrollY = 500
      window.dispatchEvent(new Event("scroll"))
    })
    expect(screen.getByRole("button", { name: "Back to top" })).toBeTruthy()
  })

  it("with floating off, shows at the top of the page, in place", () => {
    window.scrollY = 0
    render(<BackToTop floating={false} />)
    const button = screen.getByRole("button", { name: "Back to top" })
    expect(button.className).not.toContain("fixed")
  })
})

describe("TextLink", () => {
  it("renders a link with its href and the variant's classes", () => {
    render(<TextLink variant="action" href="/">Go home</TextLink>)
    const link = screen.getByRole("link", { name: "Go home" })
    expect(link.getAttribute("href")).toBe("/")
    expect(link.className).toContain("underline")
  })

  it("renders through `render`, keeping the element's props", () => {
    // eslint-disable-next-line jsx-a11y/anchor-has-content -- TextLink fills it with its children
    render(<TextLink variant="nav" render={<a href="/work" data-router="" />}>Work</TextLink>)
    const link = screen.getByRole("link", { name: "Work" })
    expect(link.getAttribute("href")).toBe("/work")
    expect(link.hasAttribute("data-router")).toBe(true)
    expect(link.className).toContain("h-9")
  })
})

describe("CopyButton", () => {
  it("copies its text, says so, and rolls the label", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    const onCopy = vi.fn()
    render(<CopyButton text="hi@example.com" label="Email me" onCopy={onCopy} />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Email me" }))
    })
    expect(writeText).toHaveBeenCalledWith("hi@example.com")
    expect(onCopy).toHaveBeenCalledWith(true)
    expect(screen.getByRole("status").textContent).toBe("Copied to the clipboard")
  })

  it("with iconOnly, has no visible label but keeps its name and status", async () => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true })
    render(<CopyButton iconOnly text="npm i" label="Copy command" />)
    const button = screen.getByRole("button", { name: "Copy command" })
    expect(button.textContent).toBe("")
    await act(async () => {
      fireEvent.click(button)
    })
    expect(screen.getByRole("status").textContent).toBe("Copied to the clipboard")
  })

  it("shows the text when the clipboard is blocked", async () => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) }, configurable: true })
    document.execCommand = vi.fn().mockReturnValue(false)
    render(<CopyButton text="hi@example.com" />)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy" }))
    })
    expect(screen.getByRole("status").textContent).toBe("Couldn't copy it: hi@example.com")
  })
})

describe("ContactButton", () => {
  it("is named by its label and runs onClick, in both looks", () => {
    const onClick = vi.fn()
    render(
      <>
        <ContactButton onClick={onClick} />
        <ContactButton look="ripple" onClick={onClick}>Say hi</ContactButton>
      </>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Contact" }))
    fireEvent.click(screen.getByRole("button", { name: "Say hi" }))
    expect(onClick).toHaveBeenCalledTimes(2)
  })
})

describe("BookingButton", () => {
  const url = "https://cal.com/someone/30min"

  it("is a link to the booking page", () => {
    render(<BookingButton url={url} />)
    const link = screen.getByRole("link", { name: "Book a call" })
    expect(link.getAttribute("href")).toBe(url)
    expect(link.getAttribute("aria-haspopup")).toBe("dialog")
  })

  it("opens the embed in a dialog on a plain click", () => {
    render(<BookingButton url={url} />)
    fireEvent.click(screen.getByRole("link", { name: "Book a call" }))
    const frame = screen.getByTitle("Book a call")
    expect(frame.getAttribute("src")).toBe(`${url}?embed=true`)
    // jsdom has no top layer, so the open dialog is not in its accessibility tree.
    expect(screen.getByLabelText("Close").tagName).toBe("BUTTON")
  })

  it("leaves a modified click to the browser", () => {
    render(<BookingButton url={url} />)
    const link = screen.getByRole("link", { name: "Book a call" })
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true })
    link.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    expect(screen.queryByTitle("Book a call")).toBeNull()
  })
})

describe("GitHubLink", () => {
  it("is a plain link to the profile without activity", () => {
    render(<GitHubLink handle="octocat" activity={null}>my code</GitHubLink>)
    const link = screen.getByRole("link", { name: "my code, GitHub profile, opens in a new tab" })
    expect(link.getAttribute("href")).toBe("https://github.com/octocat")
    expect(link.getAttribute("target")).toBe("_blank")
  })

  it("groups days into Sunday-first weeks and drops the empty ones", () => {
    const weeks = toWeeks([
      { date: "2026-11-01", level: 0 }, // a Sunday, in an empty week
      { date: "2026-11-08", level: 0 },
      { date: "2026-11-10", level: 3 }, // Tuesday
    ])
    expect(weeks).toEqual([[0, null, 3, null, null, null, null]])
  })
})
