import { renderToString } from "react-dom/server"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import { Chart } from "@/registry/chart/chart"
import { Checkbox } from "@/registry/checkbox/checkbox"
import { OTPInput } from "@/registry/otp-input/otp-input"
import { ColorField, ColorPicker } from "@/registry/color-picker/color-picker"
import { Conversation } from "@/registry/conversation/conversation"
import { CopyButton } from "@/registry/copy-button/copy-button"
import { ImageCropper } from "@/registry/image-cropper/image-cropper"
import { NumberInput } from "@/registry/number-input/number-input"
import { PasswordPage } from "@/registry/password-page/password-page"
import { Progress } from "@/registry/progress/progress"
import { ProjectCard } from "@/registry/project-card/project-card"
import { PromptInput } from "@/registry/prompt-input/prompt-input"
import { Spinner } from "@/registry/spinner/spinner"
import { TextReveal } from "@/registry/text-reveal/text-reveal"
import { Switch } from "@/registry/switch/switch"
import { TagInput } from "@/registry/tag-input/tag-input"

const motion = vi.hoisted(() => ({ reduced: false }))
vi.mock("motion/react", async (original) => ({
  ...(await original<typeof import("motion/react")>()),
  useReducedMotion: () => motion.reduced,
}))

const html = (ui: ReactNode, reduced: boolean) => {
  motion.reduced = reduced
  return renderToString(ui)
}

// The server can't know about reduced motion, so the first render has to be the
// same with it on or off, or React warns that the page doesn't match.
describe("first render with reduced motion", () => {
  it.each<[string, ReactNode]>([
    ["Chart", <Chart key="ui" aria-label="Visits" data={[{ month: "Jan", visits: 3 }, { month: "Feb", visits: 5 }]} x="month" series={[{ key: "visits", label: "Visits" }]} />],
    ["Chart, bars", <Chart key="ui" type="bar" aria-label="Visits" data={[{ month: "Jan", visits: 3 }]} x="month" series={[{ key: "visits", label: "Visits" }]} />],
    ["Checkbox", <Checkbox key="ui" label="Releases" />],
    ["OTPInput", <OTPInput key="ui" label="Code" defaultValue="123" />],
    ["ColorPicker", <ColorPicker key="ui" label="Brand" presets={["teal"]} />],
    ["ColorField", <ColorField key="ui" label="Brand" />],
    ["Conversation", <Conversation key="ui">Hi</Conversation>],
    ["CopyButton", <CopyButton key="ui" text="text" />],
    ["CopyButton, icon only", <CopyButton key="ui" text="text" iconOnly />],
    ["ImageCropper", <ImageCropper key="ui" label="Photo" alt="" src="/photo.jpg" />],
    ["NumberInput", <NumberInput key="ui" label="Guests" defaultValue={2} />],
    ["PasswordPage", <PasswordPage key="ui" onUnlock={async () => true} />],
    ["Progress", <Progress key="ui" label="Export" value={100} />],
    ["Progress, no value", <Progress key="ui" label="Export" />],
    ["ProjectCard", <ProjectCard key="ui" title="Title" image={<span />} tags={["Tag"]} />],
    ["PromptInput", <PromptInput key="ui" onSend={() => {}} />],
    ["PromptInput, busy", <PromptInput key="ui" busy onSend={() => {}} />],
    ["Spinner", <Spinner key="ui" />],
    ["TagInput", <TagInput key="ui" label="Skills" defaultValue={["Motion"]} suggestions={["React"]} />],
    ["TextReveal", <TextReveal key="ui" lit>One small light.</TextReveal>],
    ["Switch", <Switch key="ui" label="Music" />],
  ])("%s matches the server's", (_, ui) => {
    expect(html(ui, true)).toBe(html(ui, false))
  })
})
