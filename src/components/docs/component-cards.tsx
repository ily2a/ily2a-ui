import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { TeamDemo } from "@/components/demos/avatar-demo"
import { BackgroundDemo } from "@/components/demos/background-demo"
import { CalendarDemo } from "@/components/demos/calendar-demo"
import { ChartDemo } from "@/components/demos/chart-demo"
import { DataTableDemo } from "@/components/demos/data-table-demo"
import { MenubarDemo } from "@/components/demos/menubar-demo"
import { SplitDemo } from "@/components/demos/resizable-demo"
import { FormatToolbarDemo } from "@/components/demos/toolbar-demo"
import { CarouselDemo } from "@/components/demos/carousel-demo"
import { CodeBlockDemo } from "@/components/demos/code-block-demo"
import { ChatDemo } from "@/components/demos/chat-demo"
import { QuestionnaireDemo } from "@/components/demos/questionnaire-demo"
import { ActivityGridDemo } from "@/components/demos/activity-grid-demo"
import { CardStackDemo } from "@/components/demos/card-stack-demo"
import { CompareDemo } from "@/components/demos/compare-demo"
import { HoldButtonDemo } from "@/components/demos/hold-button-demo"
import { VoiceInputDemo } from "@/components/demos/voice-input-demo"
import { ApprovalDemo } from "@/components/demos/approval-demo"
import { DiffDemo } from "@/components/demos/diff-demo"
import { SourcesDemo } from "@/components/demos/sources-demo"
import { PromptDemo } from "@/components/demos/chat-parts-demo"
import { OTPDemo } from "@/components/demos/otp-demo"
import { ColorPickerDemo } from "@/components/demos/color-picker-demo"
import { CropperDemo } from "@/components/demos/cropper-demo"
import { ImageZoomDemo } from "@/components/demos/image-zoom-demo"
import { ItemRowDemo } from "@/components/demos/item-demo"
import { DatePickerDemo } from "@/components/demos/date-picker-demo"
import { MentionInputDemo } from "@/components/demos/mention-input-demo"
import { SortableListDemo } from "@/components/demos/sortable-list-demo"
import { VirtualListDemo } from "@/components/demos/virtual-list-demo"
import { WaterfallDemo } from "@/components/demos/waterfall-demo"
import { ButtonGroupDemo } from "@/components/demos/button-group-demo"
import { CollapsibleDemo } from "@/components/demos/collapsible-demo"
import { ContactFormDemo } from "@/components/demos/contact-form-demo"
import { EmptyDemo } from "@/components/demos/empty-demo"
import { ScrollAreaDemo } from "@/components/demos/scroll-area-demo"
import { SeparatorDemo } from "@/components/demos/separator-demo"
import { InputGroupDemo } from "@/components/demos/input-group-demo"
import { MarkerDemo } from "@/components/demos/marker-demo"
import { TableDemo } from "@/components/demos/table-demo"
import { Checklist } from "@/components/demos/device-demo"
import { NavDemo } from "@/components/demos/nav-demo"
import { NavigationMenuDemo } from "@/components/demos/navigation-menu-demo"
import { OpenAlertDialog, OpenAutocomplete, OpenCommandMenu, OpenContextMenu, OpenCursor, OpenDialog, OpenDrawer, OpenHoverCard, OpenMenu, OpenPopover, OpenSelect, OpenToast, OpenTooltip } from "@/components/demos/open-popups"
import { PaginationDemo } from "@/components/demos/pagination-demo"
import { PasswordDemo } from "@/components/demos/password-demo"
import { RevealDemo } from "@/components/demos/reveal-demo"
import { SidebarWindowDemo } from "@/components/demos/sidebar-demo"
import { AlignDemo } from "@/components/demos/toggle-demo"
import { TagDemo } from "@/components/demos/tag-demo"
import { UploadDemo } from "@/components/demos/upload-demo"
import { BlueprintCard } from "@/components/docs/blueprint-card"
import { PlatformFilter } from "@/components/docs/platform-switch"
import { COMPONENT_GROUPS } from "@/constants/docs"
import { CARDS_HASH, SWIFT_ONLY } from "@/constants/swift"
import { Accordion, AccordionItem } from "@/registry/accordion/accordion"
import { Alert } from "@/registry/alert/alert"
import { Attachment } from "@/registry/attachment/attachment"
import { Badge } from "@/registry/badge/badge"
import { Breadcrumb, BreadcrumbItem } from "@/registry/breadcrumb/breadcrumb"
import { Button } from "@/registry/button/button"
import { Checkbox, CheckboxGroup } from "@/registry/checkbox/checkbox"
import { Combobox } from "@/registry/combobox/combobox"
import { Fieldset, FieldsetRow } from "@/registry/fieldset/fieldset"
import { DeviceFrame } from "@/registry/device-frame/device-frame"
import { FileTree } from "@/registry/file-tree/file-tree"
import { GlassCard } from "@/registry/glass-card/glass-card"
import { Input } from "@/registry/input/input"
import { NativeSelect } from "@/registry/native-select/native-select"
import { Kbd } from "@/registry/kbd/kbd"
import { Message } from "@/registry/message/message"
import { Meter } from "@/registry/meter/meter"
import { MiddleTruncate } from "@/registry/middle-truncate/middle-truncate"
import { Progress } from "@/registry/progress/progress"
import { Radio, RadioGroup } from "@/registry/radio-group/radio-group"
import { SearchBar } from "@/registry/search-bar/search-bar"
import { Shimmer } from "@/registry/shimmer/shimmer"
import { SkeletonText } from "@/registry/skeleton/skeleton"
import { NumberInput } from "@/registry/number-input/number-input"
import { Rating } from "@/registry/rating/rating"
import { Slider } from "@/registry/slider/slider"
import { Spinner } from "@/registry/spinner/spinner"
import { Step, Steps } from "@/registry/steps/steps"
import { Switch } from "@/registry/switch/switch"
import { TableOfContents } from "@/registry/table-of-contents/table-of-contents"
import { Tabs, TabsList, TabsTab } from "@/registry/tabs/tabs"
import { TextLink } from "@/registry/text-link/text-link"
import { Textarea } from "@/registry/textarea/textarea"
import { Timeline, TimelineConnector, TimelineItem, TimelineMarker, TimelineTime, TimelineTitle } from "@/registry/timeline/timeline"
import { TimeInput } from "@/registry/time-input/time-input"
import { Trace, TraceStep } from "@/registry/trace/trace"

const FIELD = "w-full max-w-64"

interface Card {
  note: string
  swiftNote?: string
  preview: ReactNode
  box?: string
  parts?: Record<string, string>
  figure?: string
  still?: boolean
  wide?: boolean
}

// The first frame of a component's recording: it's made for iOS, so there's nothing live to show here.
const Recorded = ({ name, height }: { name: string; height: number }) => (
  <Image src={`/ios/${name}.webp`} alt="" width={1206} height={height} unoptimized className="h-auto max-h-56 w-auto max-w-full rounded-lg" />
)

// By nav title. Keep the wide ones odd when the cards are odd, even when they're even, so
// the two columns end level.
const CARDS: Record<string, Card> = {
  Button: {
    note: "Ten looks, three heights and a press that gives, plus back to top, booking, contact and copy buttons built on it.",
    swiftNote: "Seven looks for SwiftUI's own Button, three heights, and a spinner while it works.",
    preview: <Button>Get started</Button>,
    box: "button",
    wide: true,
  },
  "Hold to confirm": {
    note: "A button that fills while you hold it, for what can't be undone.",
    preview: <HoldButtonDemo />,
    box: "button",
  },
  Link: {
    note: "Text links in three kinds, and a GitHub link with your year of contributions on hover.",
    preview: <TextLink variant="action" render={<Link href="/docs/components/link" />}>Back home</TextLink>,
    box: "a",
  },
  Toggle: {
    note: "A button that stays on, or a row of them with a thumb that slides to your pick.",
    preview: <AlignDemo />,
    parts: { toggle: "[aria-pressed]" },
  },
  "Button group": {
    note: "Joins a few buttons into one control.",
    preview: <ButtonGroupDemo />,
    box: "[data-slot=button-group]",
  },
  Toolbar: {
    note: "Buttons, toggles, and menus in one bar, with one tab stop.",
    preview: <FormatToolbarDemo />,
    box: "[role=toolbar]",
  },
  Input: {
    note: "A label that floats into a notch in the outline, and a password field that shows and hides.",
    preview: <Input label="Email" type="email" className={FIELD} />,
    box: "input",
  },
  "Input group": {
    note: "A field with text or a button in the frame.",
    preview: <InputGroupDemo />,
    box: "[data-slot=input-group]",
  },
  Fieldset: {
    note: "Fields under one name. Turn the set off and they all go off.",
    preview: (
      <Fieldset legend="Delivery" className={FIELD}>
        <FieldsetRow>
          <Input label="City" name="city" autoComplete="address-level2" />
          <Input label="Postcode" name="postcode" autoComplete="postal-code" />
        </FieldsetRow>
      </Fieldset>
    ),
    box: "fieldset",
  },
  "Search bar": {
    note: "Type in it, or open a command menu with it. Three heights.",
    swiftNote: "A search whose glass leans in while you type. Three heights.",
    preview: <SearchBar label="Search" className="max-w-90" />,
    box: "div",
    wide: true,
  },
  Textarea: {
    note: "The Input's floating label on a box that grows with what's typed.",
    preview: <Textarea label="Your message" rows={3} className={FIELD} />,
    box: "textarea",
  },
  "Contact form": {
    note: "A name, an email and a message, with a button that shows it is sending.",
    preview: <ContactFormDemo />,
    box: "[data-slot=contact-form]",
  },
  "OTP input": {
    note: "The boxes for a login code. They shake when it's wrong and tick when it's right.",
    preview: <OTPDemo />,
    parts: { box: "[data-slot=otp-input-slot]" },
  },
  "Tag input": {
    note: "What you type closes into a tag. For skills, filters, or the people you invite.",
    preview: <TagDemo />,
    box: "[data-slot=combobox-chips]",
  },
  "Mention input": {
    note: "Type @ for people or / for a command, and your pick lands as a chip in the text.",
    swiftNote: "Type @ for people or / for a command, and your pick lands in the text in one piece.",
    preview: <MentionInputDemo />,
    box: "[data-slot=token-input-editor]",
  },
  "Voice input": {
    note: "Speak, and the words come in over bars that follow your voice.",
    preview: <VoiceInputDemo />,
    box: "button",
  },
  "Color picker": {
    note: "Drag to a colour, or type one. The thumb is a drop of it, and swells while you hold it.",
    swiftNote: "Drag to a colour, or type its hex code. On the page, or behind a swatch.",
    preview: <ColorPickerDemo />,
    parts: { area: "[data-slot=color-picker-area]" },
  },
  "File upload": {
    note: "A place to drop files, with a ring for how far each one has gone.",
    swiftNote: "A place to pick files or photos, with a ring for how far each one has gone.",
    preview: <UploadDemo />,
    box: "[data-slot=file-input-dropzone]",
  },
  "Image cropper": {
    note: "Drag the part to keep. Turn the photo, and the crop turns with it.",
    swiftNote: "A frame that holds still, and a photo you move, pinch, turn, and flip under it.",
    preview: <CropperDemo />,
    box: "[data-slot=image-cropper-viewport]",
  },
  "Date picker": {
    note: "A field you type a date in, with a calendar to pick it from. One date, or a start and an end.",
    swiftNote: "A field with a calendar that opens under it. One date, or a start and an end.",
    preview: <DatePickerDemo />,
    box: "input",
  },
  "Time input": {
    note: "A time typed a part at a time, on the clock of the reader's language.",
    swiftNote: "A field with wheels that open under it, on the clock of the reader's region.",
    preview: <TimeInput label="Meeting time" defaultValue="09:30" className={FIELD} />,
    box: "[data-slot=time-input]",
  },
  Calendar: {
    note: "A month of days, with a fill that slides to the one you pick.",
    preview: <CalendarDemo />,
    parts: { arrow: "button", grid: "table" },
  },
  Carousel: {
    note: "Slides you swipe, drag or step through, with a marker that follows your finger.",
    preview: <CarouselDemo className="max-w-64" />,
    parts: { slides: "[data-slot=carousel-viewport]", button: "button:not([role=tab])" },
  },
  "Card stack": {
    note: "A pile of cards. Swipe the top one away and the next comes up.",
    preview: <CardStackDemo />,
    parts: { card: "[data-depth='0'] > *", button: "button" },
  },
  Select: {
    note: "One of a few options, from a list that unrolls from the field.",
    // Open, with its tick: the list is what sets it apart from the other fields.
    preview: <OpenSelect />,
    box: "button",
    still: true,
  },
  "Native select": {
    note: "The Select's field on the browser's own select, so a phone opens its picker.",
    preview: (
      <NativeSelect label="Size" defaultValue="m" description="On a phone, the phone's own picker opens." className={FIELD}>
        <option value="s">Small</option>
        <option value="m">Medium</option>
        <option value="l">Large</option>
      </NativeSelect>
    ),
    box: "select",
  },
  Combobox: {
    note: "The Select, but you can type in it. For the long lists.",
    preview: <Combobox label="Country" items={["Algeria", "Belgium", "Canada", "France", "Japan", "Morocco", "Portugal"]} defaultValue="Morocco" description="Type to narrow the list." className={FIELD} />,
    box: "input",
  },
  Autocomplete: {
    note: "Suggests as you type. Pick one, or keep what you typed.",
    // Half typed, with what it could become: what's typed is the value, picked or not.
    preview: <OpenAutocomplete />,
    box: "input",
    still: true,
  },
  Checkbox: {
    note: "On or off, a mixed state, and groups. The tick draws itself.",
    preview: (
      <CheckboxGroup aria-label="Email me about" allValues={["replies", "releases", "tips"]} defaultValue={["replies"]}>
        <Checkbox parent label="Everything" />
        <Checkbox value="replies" label="Replies" className="ms-8" />
        <Checkbox value="releases" label="Releases" className="ms-8" />
        <Checkbox value="tips" label="Tips" className="ms-8" />
      </CheckboxGroup>
    ),
    parts: { box: "[role=checkbox]" },
  },
  "Radio group": {
    note: "One choice out of a few, with a dot that pops in.",
    preview: (
      <RadioGroup aria-label="Reply by" defaultValue="email">
        <Radio value="email" label="Email" />
        <Radio value="call" label="A call" />
        <Radio value="pigeon" label="Pigeon" />
      </RadioGroup>
    ),
    parts: { ring: "[role=radio]" },
  },
  Switch: {
    note: "For a setting that's on or off. The thumb stretches while it's held.",
    preview: (
      <div className="flex w-full max-w-64 flex-col gap-4">
        <Switch label="Replies" defaultChecked />
        <Switch label="Releases" />
      </div>
    ),
    parts: { track: "[role=switch]", thumb: "[data-slot=switch-thumb]" },
  },
  "Number input": {
    note: "Type a number or step it. Its digits roll to the new one.",
    preview: <NumberInput label="Guests" defaultValue={8} min={1} max={120} className="w-full max-w-64" />,
    box: "[data-slot=number-input-group]",
  },
  Rating: {
    note: "Stars that draw as you point, and fill when you pick.",
    swiftNote: "Stars that draw as your finger passes, and fill when you let go.",
    preview: <Rating label="How was it?" defaultValue={3} />,
    parts: { star: "[data-slot=rating-item]" },
  },
  Slider: {
    note: "One value or a range. The thumb stretches round its number while you hold it.",
    preview: <Slider label="Volume" defaultValue={40} className="max-w-64" />,
    parts: { thumb: "[data-slot=slider-thumb]", track: "[data-slot=slider-track]", press: "[data-slot=slider-control]" },
  },
  "Navigation menu": {
    note: "A site's main links in a bar, with panels that slide from one to the next.",
    preview: <NavigationMenuDemo />,
    parts: { trigger: "button" },
    wide: true,
  },
  Sidebar: {
    note: "An app's links beside the page. It closes to its icons, and in a narrow layout it's a drawer.",
    preview: <SidebarWindowDemo />,
    wide: true,
  },
  Tabs: {
    note: "Panels you switch between, across or down, with a thumb that slides to your pick.",
    preview: (
      <Tabs defaultValue="design" className="w-fit">
        <TabsList aria-label="Process">
          <TabsTab value="design">Design</TabsTab>
          <TabsTab value="build">Build it</TabsTab>
          <TabsTab value="ship">Ship</TabsTab>
        </TabsList>
      </Tabs>
    ),
    parts: { tab: "[role=tab]" },
  },
  Accordion: {
    note: "Rows that open to the height of what's in them.",
    preview: (
      <Accordion defaultValue={["yours"]} className={FIELD}>
        <AccordionItem value="yours" title="Is the code mine?" headingLevel={3}>Yes. It&apos;s copied into your project.</AccordionItem>
        <AccordionItem value="theme" title="Will it match my app?" headingLevel={3}>It reads your theme, light and dark.</AccordionItem>
      </Accordion>
    ),
    parts: { row: "button" },
  },
  Collapsible: {
    note: "One panel that opens and closes.",
    preview: <CollapsibleDemo />,
    parts: { row: "button" },
  },
  Steps: {
    note: "Numbered steps joined by a line, which fills as each one is done. Down or across, and in a Stepper, buttons you move between.",
    swiftNote: "Numbered steps joined by a line, which fills as each one is done. And a task split into steps, with Back and Next.",
    preview: (
      <Steps aria-label="Setting up" className="w-full max-w-60">
        <Step title="Create your workspace" status="complete" />
        <Step title="Invite your team" status="current" />
        <Step title="Connect your calendar" status="upcoming" />
      </Steps>
    ),
    parts: { step: "[data-slot=step]" },
  },
  Timeline: {
    note: "What happened and when, down or across: a changelog, a CV, a project's milestones.",
    swiftNote: "What happened and when: a changelog, a CV, a project's milestones.",
    preview: (
      <Timeline aria-label="Launch" className="w-full max-w-60">
        <TimelineItem value="brief" status="complete">
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>Brief signed</TimelineTitle>
          <TimelineTime dateTime="2026-12-02">2 Dec</TimelineTime>
        </TimelineItem>
        <TimelineItem value="beta" status="current">
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>Beta with one team</TimelineTitle>
          <TimelineTime dateTime="2026-12-16">16 Dec</TimelineTime>
        </TimelineItem>
        <TimelineItem value="launch" status="upcoming">
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>Launch</TimelineTitle>
          <TimelineTime dateTime="2027-01-12">Planned for 12 Jan</TimelineTime>
        </TimelineItem>
      </Timeline>
    ),
  },
  "Dropdown menu": {
    note: "A menu of actions under a button: icons, shortcuts, submenus, settings.",
    swiftNote: "Actions behind a button, or behind holding something, with ticks and items that unfold.",
    preview: <OpenMenu />,
    parts: { row: "p" },
    still: true,
  },
  "Context menu": {
    note: "The same menu, opened with a right-click or a long press.",
    preview: <OpenContextMenu />,
    box: "div",
    still: true,
  },
  Menubar: {
    note: "An app's menus in a row, with a thumb under the open one.",
    preview: <MenubarDemo />,
    box: "[role=menubar]",
  },
  Dialog: {
    note: "A task in the middle of the page. On phones, a sheet you drag down.",
    preview: <OpenDialog />,
    box: "div",
    still: true,
  },
  Drawer: {
    note: "A frosted sheet from the edge of the screen. It stays a sheet on a desktop.",
    preview: <OpenDrawer />,
    box: "div",
    still: true,
  },
  "Alert dialog": {
    note: "A question that nudges when you press outside, and waits for your server.",
    preview: <OpenAlertDialog />,
    box: "div",
    still: true,
  },
  Popover: {
    note: "Grows out of its button and holds anything: a form, a few settings.",
    preview: <OpenPopover />,
    box: "div",
    still: true,
  },
  "Hover card": {
    note: "A glass preview of where a link goes. The link still works.",
    preview: <OpenHoverCard />,
    box: "div",
    still: true,
  },
  Tooltip: {
    note: "A glass hint, with its shortcut. In a group, one glides from button to button.",
    preview: <OpenTooltip />,
    box: "div",
    still: true,
  },
  Alert: {
    note: "A message that stays until it's dealt with, with room for an action.",
    // A warning with its action, so it doesn't read as a Toast that stayed.
    preview: <Alert role="note" type="warning" title="Your card expires soon" action={<Button size="sm" variant="glass">Update it</Button>} className={FIELD} />,
    box: "[data-slot=alert]",
  },
  Progress: {
    note: "How far a task has come. It ends as a tick, can fail, or not know how far it is.",
    preview: <Progress label="Exporting video" value={60} className="max-w-64" />,
    parts: { track: "[data-slot=progress-track]" },
  },
  Meter: {
    note: "How much of something is used: storage, seats, a quota.",
    // Readings side by side, one nearly full: how an account's usage looks, not a task under way.
    preview: (
      <div className="flex w-full max-w-64 flex-col gap-5">
        <Meter label="Storage" value={6.8} max={10} high={9} format={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 1 }} />
        <Meter label="Emails this month" value={94} high={90} />
      </div>
    ),
  },
  Pagination: {
    note: "Pages as buttons or links. Where there's no room, it says Page 2 of 10.",
    preview: <PaginationDemo />,
    parts: { arrow: "button" },
  },
  Avatar: {
    note: "A picture or initials, and a row that steps aside for the one you point at.",
    swiftNote: "A picture or initials, alone or in a row that overlaps.",
    preview: <TeamDemo />,
    parts: { face: "[data-slot=avatar]" },
  },
  Badge: {
    note: "A status, a tag or a count, with a dot that says it's live.",
    preview: (
      <div className="flex flex-wrap justify-center gap-2">
        <Badge dot="live">Live</Badge>
        <Badge variant="primary">New</Badge>
      </div>
    ),
    box: "[data-slot=badge]",
  },
  Kbd: {
    note: "The keys of a shortcut. Press the real ones and these go down too.",
    preview: <Kbd keys="mod+shift+k" />,
    parts: { key: "[data-slot=kbd-key]" },
  },
  "Middle truncate": {
    note: "A long name that keeps both ends, like invoice-2026…final.pdf.",
    preview: (
      <div className="flex w-full max-w-52 flex-col gap-3 text-sm">
        <MiddleTruncate text="invoice-2026-03-quarterly-summary-final.pdf" className="text-foreground" />
        <MiddleTruncate text="IMG_20261214_184512_hero_background.png" className="text-muted-foreground" />
      </div>
    ),
    box: "[data-slot=middle-truncate]",
  },
  "Command menu": {
    note: "A ⌘K search whose highlight glides between results.",
    preview: <OpenCommandMenu />,
    parts: { search: "div", row: "p" },
    still: true,
  },
  Toast: {
    note: "A short message that comes and goes: saved, sent, failed.",
    preview: <OpenToast />,
    box: "div",
    still: true,
  },
  Loading: {
    note: "For slow work: a spinner that ends as a tick, and placeholders for what's coming.",
    preview: (
      <div className="flex w-full max-w-64 items-center gap-5">
        <Spinner className="size-8" />
        <SkeletonText className="flex-1" />
      </div>
    ),
    parts: { ring: "span" },
  },
  Shimmer: {
    note: "A line that names the work going on, with a light sweeping across it.",
    preview: <Shimmer className="text-lg leading-[1.4] font-medium">Drafting a reply…</Shimmer>,
    box: "[data-slot=shimmer]",
  },
  Card: {
    note: "A frosted card with a glow that follows the mouse, and a project card that blurs into its text.",
    preview: (
      <GlassCard spotlight className={FIELD}>
        <p className="heading-sub text-foreground">Move over me</p>
        <p className="text-body-card text-muted-foreground">The glow follows the pointer.</p>
      </GlassCard>
    ),
    box: "div",
  },
  Item: {
    note: "A row with a picture, a title, a line of text, and actions.",
    swiftNote: "A row with a picture, a title, a line of text, and actions behind a swipe.",
    preview: <ItemRowDemo />,
    box: "[data-slot=item]",
  },
  "Sortable list": {
    note: "A list you put in order: drag an item, or move it with the keys. The others glide out of its way.",
    swiftNote: "A list you put in order: drag a row by its grip, or hold it. The others glide out of its way.",
    preview: <SortableListDemo />,
    box: "[data-slot=sortable-list-item]",
  },
  "Virtual list": {
    note: "A list of any length that renders only the rows in view.",
    preview: <VirtualListDemo className="h-56" />,
    box: "[data-virtual-list]",
  },
  Empty: {
    note: "What a list shows when there's nothing in it yet.",
    preview: <EmptyDemo />,
    box: "[data-slot=empty]",
  },
  Table: {
    note: "Lines things up in columns.",
    preview: <TableDemo />,
    box: "[data-slot=table-container]",
    wide: true,
  },
  "Data table": {
    note: "The Table, with columns that sort, a search, boxes to pick rows, and pages.",
    preview: <DataTableDemo />,
    wide: true,
  },
  Chart: {
    note: "Line, area, bar, pie, and donut charts in your theme's chart colours, with a tooltip that glides.",
    preview: <ChartDemo />,
    figure: "[data-slot=chart] svg",
    wide: true,
  },
  Waterfall: {
    note: "Steps as bars on one time axis: what ran at the same time, and what held the rest up.",
    preview: <WaterfallDemo className="max-w-xl" />,
    parts: { row: "[data-slot=waterfall-row]", bar: "[data-slot=waterfall-bar] > span" },
    wide: true,
  },
  "Activity grid": {
    note: "Days as squares, brighter the more was done. Point at one, or tap it, to read it.",
    swiftNote: "Days as squares, brighter the more was done. Tap one to read it.",
    preview: <ActivityGridDemo className="max-w-xl" />,
    parts: { grid: ".grid-rows-7" },
    wide: true,
  },
  "Code block": {
    note: "Code, a command, or a tool's result, with a title and a copy button.",
    preview: <CodeBlockDemo />,
    box: "[data-slot=code-block]",
    wide: true,
  },
  Diff: {
    note: "What changed in a file. What's new is lit, what's gone is quiet, the rest folds.",
    preview: <DiffDemo />,
    box: "[data-slot=code-block]",
    wide: true,
  },
  Separator: {
    note: "A hairline between two groups. Upright, it takes the height of the row.",
    preview: <SeparatorDemo />,
    box: "[data-slot=separator]",
  },
  "Scroll area": {
    note: "A region that scrolls, with a thumb in your theme.",
    preview: <ScrollAreaDemo />,
    box: "[data-slot=scroll-area]",
  },
  Resizable: {
    note: "Panels with a line between them that you drag, or move with the keys.",
    preview: <SplitDemo />,
    box: "[data-slot=resizable]",
  },
  "Image zoom": {
    note: "A picture that opens to the whole screen from where it sits, and goes back there.",
    preview: <ImageZoomDemo />,
    box: "img",
  },
  Compare: {
    note: "Two pictures, and a line you drag between them.",
    preview: <CompareDemo />,
    box: "[data-compare]",
    wide: true,
  },
  "Device frame": {
    note: "A phone or browser window around a live screen, with a switch and full screen.",
    preview: (
      <div className="w-full max-w-96">
        <DeviceFrame device="browser" url="ily2a.net/launch"><Checklist /></DeviceFrame>
      </div>
    ),
    wide: true,
  },
  Conversation: {
    note: "A chat that follows the answer as it's written, and lets go when you scroll up.",
    preview: <ChatDemo className="h-110" />,
    wide: true,
  },
  Message: {
    note: "Your words in a bubble, and an answer that comes in behind a small light.",
    preview: (
      <div className="flex w-full max-w-72 flex-col gap-4">
        <Message from="user">Is it done?</Message>
        <Message from="assistant">It is. The light went out.</Message>
      </div>
    ),
    parts: { bubble: "[data-slot=message-text]" },
  },
  Marker: {
    note: "A quiet line between messages, for a date or a short note.",
    preview: <MarkerDemo />,
    box: "[data-slot=marker]",
  },
  "Prompt input": {
    note: "Where you write to the assistant. It grows with your words and takes files.",
    preview: <PromptDemo />,
    box: "[data-slot=file-input-dropzone]",
  },
  Attachment: {
    note: "A file in a chat, with a ring that fills as it goes up and ends as a tick.",
    preview: <Attachment name="interview.m4a" progress={0.6} />,
    box: "[data-slot=attachment]",
  },
  Trace: {
    note: "What the assistant did first, step by step, folded into one line.",
    preview: (
      <Trace title="Looked in 2 places" defaultOpen className="max-w-64">
        <TraceStep title="Searched the docs" description="12 pages" />
        <TraceStep title="Read the closest" description="Button, Toggle" />
      </Trace>
    ),
    parts: { row: "[data-slot=trace-step]" },
  },
  Questionnaire: {
    note: "Questions from the assistant, one at a time. You tap, and the light moves on.",
    preview: <QuestionnaireDemo />,
    box: "[data-slot=questionnaire]",
    wide: true,
  },
  Approval: {
    note: "The assistant asks before it acts. Your answer folds the question away.",
    preview: <ApprovalDemo />,
    box: "[data-slot=approval]",
    wide: true,
  },
  Sources: {
    note: "Numbers in an answer that preview their page, and the list under it.",
    preview: <SourcesDemo />,
    parts: { number: "[data-slot=cited-text] a" },
    wide: true,
  },
  "Floating nav": {
    note: "A page's nav, in a glass bar at the bottom. It glides to the section you pick.",
    preview: <NavDemo craft="#what-you-get" skills="#built-on" />,
    wide: true,
  },
  "Password page": {
    note: "A page that keeps a project private until the password is right.",
    preview: <PasswordDemo />,
  },
  "Table of contents": {
    note: "Marks the section being read and glides to the one you click.",
    // Still, or the page would have two that answer to the same name.
    preview: <TableOfContents items={[{ id: "what-you-get", title: "What you get" }, { id: "components", title: "Components" }, { id: "license", title: "License" }]} className="w-40" />,
    parts: { row: "a" },
    still: true,
  },
  Breadcrumb: {
    note: "The way back up a page. The last step is where you are.",
    preview: (
      <Breadcrumb>
        <BreadcrumbItem href="#components">Home</BreadcrumbItem>
        <BreadcrumbItem href="#components">Settings</BreadcrumbItem>
        <BreadcrumbItem>Billing</BreadcrumbItem>
      </Breadcrumb>
    ),
    box: "nav",
  },
  "File tree": {
    note: "Folders and files from a list of paths. Folders open by their height.",
    preview: (
      <FileTree
        aria-label="Project"
        paths={["app/layout.tsx", "app/page.tsx", "components/ily2a/button.tsx", "lib/utils.ts", "package.json"]}
        defaultExpanded={["app"]}
        className="w-full max-w-56"
      />
    ),
  },
  "Text reveal": {
    note: "A heading that comes in word by word, behind a small light.",
    swiftNote: "A heading that comes in letter by letter, behind a small light.",
    preview: <RevealDemo />,
  },
  "Smooth cursor": {
    note: "A glass square on a spring that opens into a label.",
    preview: <OpenCursor />,
    box: "div",
    still: true,
  },
  Background: {
    note: "Nine moving worlds for behind a hero, in your colours. They make room for your words.",
    preview: <BackgroundDemo className="h-72" />,
    wide: true,
  },
  // Made for iOS only.
  "Tab bar": {
    note: "Your app's pages under a floating glass bar, with a thumb that glides.",
    preview: <Recorded name="tab-bar" height={1440} />,
    box: "img",
  },
  "Pull to refresh": {
    note: "A light that stretches as you pull, lets go, and breathes while it loads.",
    preview: <Recorded name="pull-to-refresh" height={1440} />,
    box: "img",
  },
}

/** Every web component as a blueprint that turns real when you point at it, or the ones for SwiftUI. */
export function ComponentCards() {
  const items = COMPONENT_GROUPS.flatMap((group) => [...group.items, ...(SWIFT_ONLY[group.title] ?? [])])
  return (
    // Two links land here, one for each platform.
    <div id={CARDS_HASH.web} className="scroll-mt-41">
      <div id={CARDS_HASH.swift} className="flex scroll-mt-41 flex-col gap-6">
        <PlatformFilter className="w-fit" />
        <ul role="list" className="grid grid-flow-dense grid-cols-1 gap-3 tab:grid-cols-2">
          {items.map(({ title, href }) => {
            const card = CARDS[title]
            if (!card) throw new Error(`${title} is in the docs nav but has no card in component-cards.tsx`)
            const { preview, wide, ...rest } = card
            return (
              <BlueprintCard key={title} title={title} href={href} {...rest} className={wide ? "tab:col-span-2" : undefined}>
                {preview}
              </BlueprintCard>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
