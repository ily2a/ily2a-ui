import { renderToString } from "react-dom/server"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import { BackToTop } from "@/registry/back-to-top/back-to-top"
import { Chart } from "@/registry/chart/chart"
import { Combobox } from "@/registry/combobox/combobox"
import { ContactButton } from "@/registry/contact-button/contact-button"
import { DeviceFrame, DeviceSwitch } from "@/registry/device-frame/device-frame"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/dropdown-menu/dropdown-menu"
import { FloatingNav } from "@/registry/floating-nav/floating-nav"
import { GitHubLink } from "@/registry/github-link/github-link"
import { Input } from "@/registry/input/input"
import { Radio, RadioGroup } from "@/registry/radio-group/radio-group"
import { Select } from "@/registry/select/select"
import { Slider } from "@/registry/slider/slider"
import { TableOfContents } from "@/registry/table-of-contents/table-of-contents"
import { Toaster } from "@/registry/toast/toast"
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
import { Textarea } from "@/registry/textarea/textarea"
import { TimeInput } from "@/registry/time-input/time-input"
import { MentionInput } from "@/registry/mention-input/mention-input"
import { CardStack } from "@/registry/card-stack/card-stack"
import { Compare } from "@/registry/compare/compare"
import { VoiceInput } from "@/registry/voice-input/voice-input"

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
    ["CardStack", <CardStack key="ui" aria-label="Tips"><p>One</p><p>Two</p></CardStack>],
    ["Compare", <Compare key="ui" label="The room" before="Before" after="After" />],
    ["VoiceInput", <VoiceInput key="ui" />],
    ["Chart", <Chart key="ui" aria-label="Visits" data={[{ month: "Jan", visits: 3 }, { month: "Feb", visits: 5 }]} x="month" series={[{ key: "visits", label: "Visits" }]} />],
    ["Chart, bars", <Chart key="ui" type="bar" aria-label="Visits" data={[{ month: "Jan", visits: 3 }]} x="month" series={[{ key: "visits", label: "Visits" }]} />],
    ["Chart, donut", <Chart key="ui" type="donut" aria-label="Visits" data={[{ source: "Search", visits: 3 }, { source: "Direct", visits: 5 }]} x="source" series={[{ key: "visits", label: "Visits" }]} />],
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
    ["BackToTop", <BackToTop key="ui" />],
    ["Combobox", <Combobox key="ui" label="Country" items={["France", "Japan"]} defaultValue="Japan" />],
    ["ContactButton", <ContactButton key="ui" />],
    ["DeviceFrame", <DeviceFrame key="ui" device="phone">Hi</DeviceFrame>],
    ["DeviceSwitch", <DeviceSwitch key="ui" value="phone" onValueChange={() => {}} />],
    ["DropdownMenu, open", (
      <DropdownMenu key="ui" defaultOpen>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Rename</DropdownMenuItem>
          <DropdownMenuCheckboxItem value="grid" defaultChecked>Show grid</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )],
    ["FloatingNav", <FloatingNav key="ui" items={[{ label: "Work", href: "#work" }, { label: "About", href: "/about" }]} />],
    ["GitHubLink", <GitHubLink key="ui" handle="ily2a" activity={null}>GitHub</GitHubLink>],
    ["Input", <Input key="ui" label="Email" defaultValue="a@b.co" />],
    // The fields below read it through the floating label they share with the Input.
    ["Textarea", <Textarea key="ui" label="Message" defaultValue="Hi" />],
    ["TimeInput", <TimeInput key="ui" label="Opens at" defaultValue="09:30" hourCycle={24} />],
    ["MentionInput", <MentionInput key="ui" label="Comment" triggers={[{ char: "@", items: ["Ana"] }]} />],
    ["RadioGroup", <RadioGroup key="ui" aria-label="Size" defaultValue="s"><Radio value="s" label="Small" /><Radio value="m" label="Medium" /></RadioGroup>],
    ["Select", <Select key="ui" label="Role" items={["Design", "Code"]} defaultValue="Code" />],
    ["Slider", <Slider key="ui" label="Volume" defaultValue={40} />],
    ["TableOfContents", <TableOfContents key="ui" items={[{ id: "a", title: "A" }, { id: "b", title: "B" }]} />],
    ["Toaster", <Toaster key="ui" />],
  ])("%s matches the server's", (_, ui) => {
    expect(html(ui, true)).toBe(html(ui, false))
  })
})
