// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ImageCropper } from "../image-cropper/image-cropper"
import { setupDom } from "./setup-dom"

setupDom()
beforeEach(() => {
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(600)
  vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(400)
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(300)
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(300)
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const load = () => act(async () => void fireEvent.load(document.querySelector("img")!))

describe("ImageCropper", () => {
  it("waits for the photo, then starts a crop you can move with the arrow keys", async () => {
    const onCropChange = vi.fn()
    render(<ImageCropper label="Cover" alt="A hill" src="/hill.jpg" onCropChange={onCropChange} />)
    expect(screen.getByRole("group", { name: "Cover" }).getAttribute("aria-busy")).toBe("true")
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Turn" }).disabled).toBe(true)
    await load()
    const { x } = onCropChange.mock.lastCall![0]
    fireEvent.keyDown(screen.getByRole("slider", { name: "Crop" }), { key: "ArrowRight" })
    expect(onCropChange.mock.lastCall![0].x).toBeGreaterThan(x)
  })

  it("has eight handles, or only the corners when its shape is set", async () => {
    const { rerender } = render(<ImageCropper label="Cover" alt="" src="/hill.jpg" handleLabels={{ n: "Haut" }} />)
    await load()
    expect(screen.getAllByRole("slider")).toHaveLength(9)
    expect(screen.getByRole("slider", { name: "Haut" })).toBeTruthy()
    rerender(<ImageCropper label="Cover" alt="" src="/hill.jpg" aspectRatio={3} />)
    expect(screen.getAllByRole("slider")).toHaveLength(5)
  })

  it("holds a circle still over the photo, square underneath, with a zoom", async () => {
    const onCropChange = vi.fn()
    render(<ImageCropper label="Photo" alt="A hill" src="/hill.jpg" shape="circle" onCropChange={onCropChange} />)
    await load()
    expect(onCropChange.mock.lastCall![0]).toMatchObject({ width: 400, height: 400 })
    expect(screen.getAllByRole("slider").map((part) => part.getAttribute("aria-label"))).toEqual(["Crop", "Zoom"])
    fireEvent.input(screen.getByRole("slider", { name: "Zoom" }), { target: { value: "2" } })
    expect(onCropChange.mock.lastCall![0]).toMatchObject({ width: 200, height: 200 })
    expect(screen.getByText("200%")).toBeTruthy()
  })

  it("turns and flips the crop with the photo", async () => {
    const onCropChange = vi.fn()
    render(<ImageCropper label="Cover" alt="" src="/hill.jpg" defaultCrop={{ x: 0, y: 0, width: 300, height: 100 }} onCropChange={onCropChange} />)
    await load()
    fireEvent.click(screen.getByRole("button", { name: "Turn" }))
    expect(onCropChange.mock.lastCall![0]).toMatchObject({ rotation: 90, width: 100, height: 300, x: 300, y: 0 })
    fireEvent.click(screen.getByRole("button", { name: "Flip" }))
    expect(onCropChange.mock.lastCall![0]).toMatchObject({ rotation: 90, flipX: true, x: 0 })
  })

  it("says so when the photo doesn't load", async () => {
    render(<ImageCropper label="Cover" alt="" src="/gone.jpg" />)
    act(() => void fireEvent.error(document.querySelector("img")!))
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("The image didn't load."))
  })
})
