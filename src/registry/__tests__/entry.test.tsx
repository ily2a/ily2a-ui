// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { OTPInput } from "../otp-input/otp-input"
import { Combobox } from "../combobox/combobox"
import { FileUpload, type UploadContext } from "../file-upload/file-upload"
import { SkeletonText } from "../skeleton/skeleton"
import { Spinner } from "../spinner/spinner"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom has no top layer: show open popups in the page, so their contents count as visible.
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
  window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
})
afterEach(cleanup)

const type = (field: HTMLElement, value: string) =>
  act(async () => {
    field.focus()
    fireEvent.input(field, { target: { value } })
  })

describe("OTPInput", () => {
  const field = () => screen.getByLabelText<HTMLInputElement>("Code")

  it("empties and says so after a wrong code, then takes the right one", async () => {
    const onVerified = vi.fn()
    const onVerify = vi.fn(async (code: string) => code === "4242")
    render(<OTPInput label="Code" length={4} onVerify={onVerify} onVerified={onVerified} />)

    await type(field(), "1111")
    await screen.findByText("That's not the code. Try again.")
    expect(field().value).toBe("")
    expect(field().getAttribute("aria-invalid")).toBe("true")

    await type(field(), "4242")
    await screen.findByText("Verified")
    // Gone from the field. On a slow run, what screen readers were told is still in UI SDK's hidden line.
    expect(screen.queryByText("That's not the code. Try again.", { ignore: "[data-ui-sdk-announcer]" })).toBeNull()
    await waitFor(() => expect(onVerified).toHaveBeenCalledOnce(), { timeout: 2000 })
    expect(onVerify.mock.calls).toEqual([["1111"], ["4242"]])
  })

  it("keeps the code when the check itself fails", async () => {
    render(<OTPInput label="Code" length={4} onVerify={() => Promise.reject(new Error("offline"))} />)
    await type(field(), "4242")
    await screen.findByText("That didn't go through. Try again.")
    expect(field().value).toBe("4242")
  })

  it("reads from the left on a page that reads from the right", () => {
    render(
      <div dir="rtl">
        <OTPInput label="Code" length={4} />
      </div>,
    )
    expect(field().closest("[dir]")!.getAttribute("dir")).toBe("ltr")
    expect(screen.getByText("Code").closest("[dir]")!.getAttribute("dir")).toBe("rtl")
  })
})

describe("FileUpload", () => {
  const file = new File(["hello"], "notes.txt", { type: "text/plain" })
  const pick = (container: HTMLElement, ...files: File[]) =>
    act(async () => {
      const input = container.querySelector<HTMLInputElement>("input[type=file]")!
      Object.defineProperty(input, "files", { value: files, configurable: true })
      fireEvent.change(input)
    })

  it("shows progress, then says it's uploaded", async () => {
    let context!: UploadContext
    let finish!: () => void
    const { container } = render(
      <FileUpload
        label="Files"
        onUpload={(_, given) => {
          context = given
          return new Promise<void>((resolve) => (finish = resolve))
        }}
      />,
    )
    await pick(container, file)
    act(() => context.onProgress(0.42))
    screen.getByText("42%")
    await act(async () => finish())
    // A slow run gives the spinner time to show, and then holdSpinner keeps the result back for its 500ms.
    await screen.findByText("notes.txt uploaded", undefined, { timeout: 2000 })
  })

  it("offers another try after a failure, and keeps the keyboard on the row", async () => {
    const onUpload = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined)
    const { container } = render(<FileUpload label="Files" onUpload={onUpload} />)
    await pick(container, file)
    await screen.findByText("notes.txt didn't upload", undefined, { timeout: 2000 })
    const retry = screen.getByRole("button", { name: "Try again notes.txt" })
    const row = retry.closest("[data-slot=file-input-item]")
    await act(async () => fireEvent.click(retry))
    expect(onUpload).toHaveBeenCalledTimes(2)
    expect(document.activeElement).toBe(row)
    await screen.findByText("notes.txt uploaded", undefined, { timeout: 2000 })
  })

  it("stops the upload of a removed file, and says why one is left out", async () => {
    let signal!: AbortSignal
    const { container } = render(
      <FileUpload
        label="Files"
        maxSize={10}
        onUpload={(_, context) => {
          signal = context.signal
          return new Promise(() => {})
        }}
      />,
    )
    await pick(container, file)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /remove/i })))
    expect(signal.aborted).toBe(true)
    await pick(container, new File(["far too many bytes"], "big.txt", { type: "text/plain" }))
    screen.getByText("big.txt is too big.")
  })
})

describe("Combobox", () => {
  it("narrows as you type, finds by keyword, picks, and clears", async () => {
    const onValueChange = vi.fn()
    render(
      <Combobox
        label="Country"
        onValueChange={onValueChange}
        items={["France", { type: "group", label: "Africa", items: [{ value: "ma", label: "Morocco", keywords: ["Maroc"] }] }]}
      />,
    )
    const field = screen.getByRole<HTMLInputElement>("combobox", { name: "Country" })
    await type(field, "maroc")
    const option = await screen.findByRole("option", { name: "Morocco" })
    await waitFor(() => expect(screen.queryByRole("option", { name: "France" })).toBeNull())

    await act(async () => fireEvent.click(option))
    expect(onValueChange.mock.lastCall?.[0]).toBe("ma")
    expect(field.value).toBe("Morocco")

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Clear" })))
    expect(onValueChange.mock.lastCall?.[0]).toBeNull()
    expect(field.value).toBe("")
  })
})

describe("Spinner and Skeleton", () => {
  it("reports progress with a label, and hides without one", () => {
    const { container, rerender } = render(<Spinner progress={0.4} label="Uploading" />)
    expect(screen.getByRole("progressbar", { name: "Uploading" }).getAttribute("aria-valuenow")).toBe("40")
    rerender(<Spinner done label="Uploaded" />)
    screen.getByRole("img", { name: "Uploaded" })
    rerender(<Spinner />)
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true")
  })

  it("keeps skeletons away from screen readers", () => {
    const { container } = render(<SkeletonText lines={2} />)
    expect(container.querySelectorAll(":scope > [aria-hidden=true], [aria-hidden=true]").length).toBeGreaterThan(0)
    expect(container.textContent).toBe("")
  })
})
