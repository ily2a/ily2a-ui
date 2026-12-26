import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { JsonLd } from "@/components/json-ld"
import { homeJsonLd } from "@/lib/json-ld"
import { BackToTop } from "@/registry/back-to-top/back-to-top"
import { Button } from "@/registry/button/button"
import { Autocomplete } from "@/registry/autocomplete/autocomplete"
import { Breadcrumb, BreadcrumbItem } from "@/registry/breadcrumb/breadcrumb"
import { Fieldset, FieldsetRow } from "@/registry/fieldset/fieldset"
import { Input } from "@/registry/input/input"
import { NativeSelect } from "@/registry/native-select/native-select"
import { TimeInput } from "@/registry/time-input/time-input"
import { ButtonGroupDemo } from "@/components/demos/button-group-demo"
import { ChartDemo } from "@/components/demos/chart-demo"
import { DataTableDemo } from "@/components/demos/data-table-demo"
import { MenubarDemo } from "@/components/demos/menubar-demo"
import { SplitDemo } from "@/components/demos/resizable-demo"
import { FormatToolbarDemo } from "@/components/demos/toolbar-demo"
import { CollapsibleDemo } from "@/components/demos/collapsible-demo"
import { ContactFormDemo } from "@/components/demos/contact-form-demo"
import { EmptyDemo } from "@/components/demos/empty-demo"
import { ScrollAreaDemo } from "@/components/demos/scroll-area-demo"
import { SeparatorDemo } from "@/components/demos/separator-demo"
import { MarkerDemo } from "@/components/demos/marker-demo"
import { InputGroupDemo } from "@/components/demos/input-group-demo"
import { TableDemo } from "@/components/demos/table-demo"
import { CodeBlockDemo } from "@/components/demos/code-block-demo"
import { DiffDemo } from "@/components/demos/diff-demo"
import { ImageZoomDemo } from "@/components/demos/image-zoom-demo"
import { ItemRowDemo } from "@/components/demos/item-demo"
import { MeterDemo } from "@/components/demos/meter-demo"
import { MiddleTruncateDemo } from "@/components/demos/middle-truncate-demo"
import { NavigationMenuDemo } from "@/components/demos/navigation-menu-demo"
import { ShimmerDemo } from "@/components/demos/shimmer-demo"
import { SidebarWindowDemo } from "@/components/demos/sidebar-demo"
import { OnboardingDemo } from "@/components/demos/steps-demo"
import { TimelineDemo } from "@/components/demos/timeline-demo"
import { MentionInputDemo } from "@/components/demos/mention-input-demo"
import { SortableListDemo } from "@/components/demos/sortable-list-demo"
import { VirtualListDemo } from "@/components/demos/virtual-list-demo"
import { WaterfallDemo } from "@/components/demos/waterfall-demo"
import { DoorBackground } from "@/registry/door-background/door-background"
import { FileTree } from "@/registry/file-tree/file-tree"
import { fetchGitHubActivity } from "@/registry/github-link/github-activity"
import { TextLink } from "@/registry/text-link/text-link"
import { Blueprint } from "@/components/docs/blueprint-card"
import { CopyButton as IconCopyButton } from "@/components/docs/copy-button"
import { DocsBar } from "@/components/docs/docs-bar"
import * as Cards from "@/components/home/cards"
import { HeroLead } from "@/components/home/hero-lead"
import { SwiftLink } from "@/components/docs/swift-link"
import { SocialLinks } from "@/components/home/social-links"
import { GITHUB_URL } from "@/constants/docs"
import { CARDS_HASH, SWIFT_PAGES } from "@/constants/swift"
import { AGENT_PROMPT } from "@/lib/agents"
import { AUTHOR_NAME, AUTHOR_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/constants/site"

export const metadata: Metadata = { title: { absolute: SITE_TITLE }, description: SITE_DESCRIPTION }

const INSTALL = "npx shadcn add @ily2a/button"
const DEMO_HANDLE = "ily2a"

const GUTTER = "mx-auto w-full max-w-page px-5 tab:px-8"

interface ShowcaseProps {
  name: string
  note: string
  href: string
  /** What to measure, as in Blueprint. */
  box?: string
  parts?: Record<string, string>
  /** About how tall it is, when that's more than 128px. */
  space?: number
  /** The live component, centred in the card's stage. */
  children: ReactNode
  className?: string
}

/** A blueprint that turns into the live component, over a strip that links to its docs, and to the SwiftUI ones where there are any. */
function Showcase({ name, note, href, ...rest }: ShowcaseProps) {
  return (
    <Blueprint
      {...rest}
      reveal
      footer={
        <div className="flex items-end rounded-b-card border-t border-glass-border transition-colors mouse:hover:bg-glass-bg">
          <Link href={href} className="group flex flex-1 items-end justify-between gap-4 rounded-b-card px-6 py-5 -outline-offset-2 has-[+a]:pr-2.5">
            <div className="flex flex-col gap-1">
              <h3 className="heading-sub text-foreground">{name}</h3>
              <p className="text-body-card text-muted-foreground">{note}</p>
            </div>
            <span className="link-label shrink-0 text-foreground transition-colors mouse:group-hover:text-primary">Docs</span>
          </Link>
          {SWIFT_PAGES.includes(href) && <SwiftLink web={href} title={name} className="mr-4.5 mb-3" />}
        </div>
      }
    />
  )
}

export default async function Home() {
  const activity = await fetchGitHubActivity(DEMO_HANDLE)
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <DocsBar />
      <main id="content">
        {/* Like the portfolio's hero: a centred column, its text left-aligned. */}
        {/* A full screen under the docs bar (h-16 and its 1px border), like the portfolio's hero. */}
        <section className="relative isolate mb-6 flex min-h-[calc(100svh-4.0625rem)] overflow-hidden tab:mb-8">
          <DoorBackground />
          <div className={`${GUTTER} relative flex flex-col items-start pt-20 pb-16 tab:items-center tab:justify-center-safe tab:py-16`}>
            <div data-hero-text="" className="flex max-w-170 flex-col">
              <h1 className="heading-page text-foreground">{SITE_NAME}</h1>
              <HeroLead />
              <div className="mt-7 flex flex-wrap gap-3">
                <Button render={<Link href="/docs" />}>Get started</Button>
                <Button variant="glass" render={<Link href="#components" />}>Browse components</Button>
              </div>
              <div className="mt-6 flex w-fit max-w-full items-center gap-2 rounded-control border border-glass-border bg-surface-blur py-1 pr-1 pl-4 backdrop-blur-bar">
                <code className="font-mono text-14 text-foreground">{AGENT_PROMPT}</code>
                <IconCopyButton text={AGENT_PROMPT} label="Copy the prompt for your agent" />
              </div>
              <p className="mt-3 text-meta text-foreground">
                Paste it to your coding agent, or{" "}
                <TextLink variant="content" className="text-foreground" render={<Link href="/docs/installation" />}>install it yourself</TextLink>.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="components" className={`${GUTTER} flex flex-col gap-8 pb-20`}>
          <div className="flex flex-col gap-2">
            <h2 id="components" className="scroll-mt-24 heading-section text-foreground">Try them here</h2>
            <p className="text-md text-muted-foreground">Each one draws itself, then turns real. Press it, hover it, type in it.</p>
          </div>

          {/* A phone gets the first eight: all of them in one column is a very long way down. */}
          <ul role="list" className="grid grid-flow-dense grid-cols-1 gap-4 max-tab:[&>li:nth-child(n+9)]:hidden tab:grid-cols-2 xl:grid-cols-3">
            {/* The ones that surprise come first, then the docs' order. */}
            <Showcase name="Button" note="Ten looks, a press that gives, a spotlight." href="/docs/components/button" box="button" className="tab:col-span-2">
              <Cards.ButtonCard />
            </Showcase>

            <Showcase name="OTP input" note="The boxes for a login code, which shake when it's wrong." href="/docs/components/otp-input" parts={{ box: "[data-slot=otp-input-slot]" }}>
              <Cards.OTPDemo />
            </Showcase>

            {/* As wide as the grid, so it never leaves a hole. */}
            <Showcase name="Background" space={400} note="Nine moving worlds for behind a hero, like the one up there." href="/docs/components/background" className="tab:col-span-2 xl:col-span-3">
              <Cards.BackgroundDemo />
            </Showcase>

            <Showcase name="Slider" space={152} note="One value or a range, with its number on the thumb." href="/docs/components/slider" parts={{ thumb: "[data-slot=slider-thumb]", track: "[data-slot=slider-track]" }}>
              <Cards.SliderCard />
            </Showcase>

            <Showcase name="Dialog" note="A task in the middle of the page, and a sheet on phones." href="/docs/components/dialog" box="button">
              <Cards.DialogDemo />
            </Showcase>

            <Showcase name="Drawer" note="A sheet from the edge. It stays a sheet." href="/docs/components/drawer" box="button">
              <Cards.DrawerDemo />
            </Showcase>

            <Showcase name="Contact button" note="An edge that sweeps round, or a ripple." href="/docs/components/button#contact-button" box="button, a">
              <Cards.ContactCard />
            </Showcase>

            <Showcase name="File upload" space={170} note="A place to drop files, with a ring for each one." href="/docs/components/file-upload" box="[data-slot=file-input-dropzone]" className="tab:col-span-2">
              <Cards.UploadDemo />
            </Showcase>

            <Showcase name="Booking button" note="Your calendar in a dialog, not a new tab." href="/docs/components/button#booking-button" box="button">
              <Cards.BookingCard />
            </Showcase>

            <Showcase name="Copy button" note="Copies, then says so, with a tick." href="/docs/components/button#copy-button" box="button">
              <Cards.CopyCard text={INSTALL} />
            </Showcase>

            <Showcase name="Back to top" note="Shows once the page scrolls, and glides you back up." href="/docs/components/button#back-to-top" parts={{ button: "button, a" }}>
              <Cards.BackToTopCard />
            </Showcase>

            <Showcase name="Hold to confirm" note="Fills while you hold it, for what can't be undone." href="/docs/components/hold-button" box="button">
              <Cards.HoldButtonDemo />
            </Showcase>

            <Showcase name="Text link" note="A way out, a link in copy, a nav link." href="/docs/components/link#text-link">
              <Cards.TextLinkCard />
            </Showcase>

            <Showcase name="GitHub link" note="Your year of contributions, on hover." href="/docs/components/link#github-link">
              <Cards.GitHubCard handle={DEMO_HANDLE} activity={activity} />
            </Showcase>

            <Showcase name="Toggle" note="A button that stays on, and rows of them." href="/docs/components/toggle" parts={{ toggle: "[aria-pressed]" }}>
              <Cards.AlignDemo />
            </Showcase>

            <Showcase name="Button group" note="Joins a few buttons into one control." href="/docs/components/button-group" box="[data-slot=button-group]">
              <ButtonGroupDemo />
            </Showcase>

            <Showcase name="Toolbar" note="Buttons and toggles with one tab stop." href="/docs/components/toolbar" box="[role=toolbar]">
              <FormatToolbarDemo />
            </Showcase>

            <Showcase name="Input" note="A label that floats into a notch in the outline." href="/docs/components/input" box="input">
              <Cards.InputCard />
            </Showcase>

            <Showcase name="Input group" note="A field with text or a button in the frame." href="/docs/components/input-group" box="[data-slot=input-group]">
              <InputGroupDemo />
            </Showcase>

            <Showcase name="Fieldset" space={200} note="Fields under one name, side by side where there's room." href="/docs/components/fieldset" box="fieldset">
              <Fieldset legend="Delivery" className="w-full max-w-80">
                <FieldsetRow>
                  <Input label="City" name="city" autoComplete="address-level2" />
                  <Input label="Postcode" name="postcode" autoComplete="postal-code" />
                </FieldsetRow>
              </Fieldset>
            </Showcase>

            <Showcase name="Textarea" note="A text box that grows with what you type." href="/docs/components/textarea" box="textarea">
              <Cards.TextareaCard />
            </Showcase>

            <Showcase name="Contact form" space={360} note="A name, an email and a message." href="/docs/components/contact-form" box="[data-slot=contact-form]">
              <ContactFormDemo />
            </Showcase>

            {/* As wide as the grid too. */}
            <Showcase name="Search bar" note="Type in it, or open a command menu with it." href="/docs/components/search-bar" parts={{ box: "[data-slot=input-group]" }} className="tab:col-span-2">
              <Cards.SearchDemo />
            </Showcase>

            <Showcase name="Tag input" space={48} note="What you type closes into a tag." href="/docs/components/tag-input" box="[data-slot=combobox-chips]" className="tab:col-span-2 xl:col-span-1">
              <Cards.TagDemo />
            </Showcase>

            <Showcase name="Mention input" note="Type @ for people or / for a command." href="/docs/components/mention-input" box="[data-slot=token-input-editor]" className="xl:col-span-2">
              <MentionInputDemo />
            </Showcase>

            <Showcase name="Voice input" space={142} note="Speak, and it's written down, over bars that follow your voice." href="/docs/components/voice-input" box="button">
              <Cards.VoiceInputDemo />
            </Showcase>

            <Showcase name="Select" note="One of a few options, in a list that unrolls." href="/docs/components/select" box="button">
              <Cards.SelectCard />
            </Showcase>

            <Showcase name="Native select" note="The same field, with the phone's own picker." href="/docs/components/native-select" box="select">
              <NativeSelect label="Size" defaultValue="m" className="w-full max-w-64">
                <option value="s">Small</option>
                <option value="m">Medium</option>
                <option value="l">Large</option>
              </NativeSelect>
            </Showcase>

            <Showcase name="Combobox" note="The Select, but you can type in it." href="/docs/components/combobox" box="input">
              <Cards.ComboboxCard />
            </Showcase>

            <Showcase name="Autocomplete" note="Suggests as you type, and keeps what you typed." href="/docs/components/autocomplete" box="input">
              <Autocomplete label="City" items={["Lisbon", "London", "Lyon", "Madrid", "Marrakesh", "Milan", "Paris", "Porto", "Rabat"]} className="w-full max-w-64" />
            </Showcase>

            <Showcase name="Time input" note="A time typed a part at a time, on the reader's clock." href="/docs/components/time-input" box="[data-slot=time-input]">
              <TimeInput label="Meeting time" defaultValue="09:30" className="w-full max-w-64" />
            </Showcase>

            <Showcase name="Checkbox" note="On, off, or mixed, with a tick that draws itself." href="/docs/components/checkbox" parts={{ box: "[role=checkbox]" }}>
              <Cards.CheckboxCard />
            </Showcase>

            <Showcase name="Radio group" note="One choice out of a few, with a dot that pops in." href="/docs/components/radio-group" parts={{ ring: "[role=radio]" }}>
              <Cards.RadioCard />
            </Showcase>

            <Showcase name="Switch" note="A setting that's on or off, with a thumb that stretches." href="/docs/components/switch" parts={{ track: "[role=switch]", thumb: "[data-slot=switch-thumb]" }}>
              <Cards.SwitchCard />
            </Showcase>

            {/* The tall ones share a row, so the Carousel comes early. */}
            <Showcase name="Date picker" space={400} note="Type a date, or pick it." href="/docs/components/date-picker" box="input">
              <Cards.DatePickerDemo />
            </Showcase>

            <Showcase name="Calendar" space={400} note="A month of days, for one date or a range." href="/docs/components/calendar" parts={{ arrow: "button", grid: "table" }}>
              <Cards.CalendarDemo />
            </Showcase>

            <Showcase name="Carousel" space={400} note="Slides you swipe, with a marker that follows your finger." href="/docs/components/carousel" parts={{ slides: "[data-slot=carousel-viewport]", button: "button:not([role=tab])" }}>
              <Cards.CarouselDemo />
            </Showcase>

            <Showcase name="Number input" space={56} note="Type a number or step it. Its digits roll." href="/docs/components/number-input" box="[data-slot=number-input-group]">
              <Cards.NumberCard />
            </Showcase>

            <Showcase name="Rating" space={76} note="Stars that draw as you point, and fill when you pick." href="/docs/components/rating" parts={{ star: "[data-slot=rating-item]" }}>
              <Cards.RatingCard />
            </Showcase>

            <Showcase name="Tabs" note="Panels you switch between, across or down." href="/docs/components/tabs" parts={{ tab: "[role=tab]" }}>
              <Cards.TabsCard />
            </Showcase>

            <Showcase name="Pagination" note="Pages as buttons or links, shortened where there's no room." href="/docs/components/pagination" parts={{ arrow: "button" }}>
              <Cards.PaginationDemo size="sm" />
            </Showcase>

            <Showcase name="Navigation menu" note="A site's top nav, with panels that slide from link to link." href="/docs/components/navigation-menu" parts={{ trigger: "button" }}>
              <NavigationMenuDemo />
            </Showcase>

            <Showcase name="Sidebar" space={460} note="Closes to its icons, and turns into a drawer where there's no room." href="/docs/components/sidebar" className="tab:col-span-2">
              <SidebarWindowDemo />
            </Showcase>

            <Showcase name="Command menu" note="A ⌘K search for pages and actions." href="/docs/components/command-menu" box="button">
              <Cards.CommandDemo />
            </Showcase>

            <Showcase name="Floating nav" note="A page's nav, in a glass bar at the bottom." href="/docs/components/floating-nav" className="tab:col-span-2">
              <Cards.NavDemo craft="#components" skills="#built-on" />
            </Showcase>

            <Showcase name="Table of contents" note="An article's sections, marking the one you're reading." href="/docs/components/table-of-contents" parts={{ row: "a" }}>
              <Cards.ContentsCard />
            </Showcase>

            <Showcase name="Breadcrumb" note="The way back up a page." href="/docs/components/breadcrumb" box="nav">
              <Breadcrumb>
                <BreadcrumbItem href="#components">Home</BreadcrumbItem>
                <BreadcrumbItem href="#components">Settings</BreadcrumbItem>
                <BreadcrumbItem>Billing</BreadcrumbItem>
              </Breadcrumb>
            </Showcase>

            <Showcase name="File tree" space={200} note="Folders that open by their height." href="/docs/components/file-tree">
              <FileTree
                aria-label="Project"
                paths={["app/layout.tsx", "app/page.tsx", "components/ily2a/button.tsx", "lib/utils.ts", "package.json"]}
                defaultExpanded={["app"]}
                className="w-full max-w-56"
              />
            </Showcase>

            <Showcase name="Alert dialog" note="Wants an answer, and nudges until it gets one." href="/docs/components/alert-dialog" box="button">
              <Cards.AlertDialogDemo />
            </Showcase>

            <Showcase name="Dropdown menu" note="A menu of actions under a button." href="/docs/components/dropdown-menu" box="button">
              <Cards.MenuDemo />
              <Cards.SettingsMenuDemo />
            </Showcase>

            <Showcase name="Context menu" note="The same menu, on a right-click." href="/docs/components/context-menu" box="div">
              <Cards.ContextMenuDemo />
            </Showcase>

            <Showcase name="Menubar" note="An app's menus in a row, like File and Edit." href="/docs/components/menubar" box="[role=menubar]">
              <MenubarDemo />
            </Showcase>

            <Showcase name="Popover" note="Grows out of its button and holds anything." href="/docs/components/popover" box="button">
              <Cards.PopoverDemo />
            </Showcase>

            <Showcase name="Hover card" note="A glass preview of where a link goes." href="/docs/components/hover-card" box="a">
              <Cards.HoverCardDemo />
            </Showcase>

            <Showcase name="Tooltip" note="A hint on hover and focus. In a row, one glides along." href="/docs/components/tooltip" parts={{ button: "[aria-pressed]" }}>
              <Cards.TooltipDemo />
            </Showcase>

            <Showcase name="Toast" note="Saved, sent, failed: a message that comes and goes." href="/docs/components/toast" box="button">
              <Cards.ToastDemo />
            </Showcase>

            <Showcase name="Alert" space={130} note="A message that stays on the page until it's dealt with." href="/docs/components/alert" box="[data-slot=alert]">
              <Cards.ClosingAlertDemo />
            </Showcase>

            <Showcase name="Loading" space={160} note="For slow work: a ring that ends as a tick, and placeholders for what's coming." href="/docs/components/loading" className="tab:col-span-2">
              <div className="flex w-full flex-wrap items-end justify-center gap-12">
                <Cards.ProgressDemo />
                <Cards.SkeletonDemo />
              </div>
            </Showcase>

            <Showcase name="Shimmer" note="A line that says what's being worked on, with a light across it." href="/docs/components/shimmer" box="[data-slot=shimmer]">
              <ShimmerDemo />
            </Showcase>

            <Showcase name="Progress" space={110} note="How far a task has come, ending as a tick." href="/docs/components/progress" parts={{ track: "[data-slot=progress-track]" }}>
              <Cards.ProgressBarDemo />
            </Showcase>

            <Showcase name="Meter" space={150} note="Storage used, in a warning colour when it's nearly full." href="/docs/components/meter">
              <MeterDemo />
            </Showcase>

            <Showcase name="Glass card" note="A frosted card, with a glow that follows you." href="/docs/components/card#glass-card" box="div">
              <Cards.GlassCardCard />
            </Showcase>

            <Showcase name="Project card" space={210} note="A card for a project, whose picture melts into its text." href="/docs/components/card#project-card">
              <Cards.ProjectCardCard />
            </Showcase>

            <Showcase name="Item" note="A row with a picture, a title, and actions." href="/docs/components/item" box="[data-slot=item]">
              <ItemRowDemo />
            </Showcase>

            <Showcase name="Sortable list" space={244} note="Drag an item into place, or move it with the keys." href="/docs/components/sortable-list" box="[data-slot=sortable-list-item]">
              <SortableListDemo />
            </Showcase>

            <Showcase name="Virtual list" space={224} note="Ten thousand rows, and only the ones in view rendered." href="/docs/components/virtual-list" box="[data-virtual-list]">
              <VirtualListDemo className="h-56" />
            </Showcase>

            <Showcase name="Empty" note="What a list shows when there's nothing in it." href="/docs/components/empty" box="[data-slot=empty]">
              <EmptyDemo />
            </Showcase>

            <Showcase name="Table" space={260} note="Lines things up in columns." href="/docs/components/table" box="[data-slot=table-container]" className="tab:col-span-2">
              <TableDemo />
            </Showcase>

            <Showcase name="Data table" space={430} note="Sorts, searches, picks, and pages the rows." href="/docs/components/data-table" className="tab:col-span-2 xl:col-span-3">
              <DataTableDemo />
            </Showcase>

            <Showcase name="Chart" space={360} note="Line, area, bar, pie, and donut charts, with a tooltip that glides." href="/docs/components/chart" className="tab:col-span-2 xl:col-span-3">
              <ChartDemo />
            </Showcase>

            <Showcase name="Waterfall" space={260} note="Steps on one time axis: what ran together, and what held the rest up." href="/docs/components/waterfall" className="tab:col-span-2 xl:col-span-3">
              <WaterfallDemo className="max-w-3xl" />
            </Showcase>

            <Showcase name="Activity grid" space={226} note="A year of days as squares, brighter the more was done." href="/docs/components/activity-grid" parts={{ grid: ".grid-rows-7" }} className="tab:col-span-2 xl:col-span-3">
              <Cards.ActivityGridDemo className="max-w-240" />
            </Showcase>

            <Showcase name="Code block" space={310} note="Code or a command, with a title and a copy button." href="/docs/components/code-block" box="[data-slot=code-block]" className="tab:col-span-2">
              <CodeBlockDemo />
            </Showcase>

            <Showcase name="Diff" space={520} note="What changed in a file: new lines lit, old ones quiet, the rest folded." href="/docs/components/diff" box="[data-slot=code-block]" className="tab:col-span-2 xl:col-span-3">
              <DiffDemo />
            </Showcase>

            <Showcase name="Separator" note="A hairline between two groups." href="/docs/components/separator" box="[data-slot=separator]">
              <SeparatorDemo />
            </Showcase>

            <Showcase name="Scroll area" space={200} note="A region that scrolls, with a thumb in your theme." href="/docs/components/scroll-area" box="[data-slot=scroll-area]">
              <ScrollAreaDemo />
            </Showcase>

            <Showcase name="Resizable" space={144} note="Panels with a line between them that you drag." href="/docs/components/resizable" box="[data-slot=resizable]">
              <SplitDemo />
            </Showcase>

            <Showcase name="Badge" note="A status or a tag, with a dot that says it's live." href="/docs/components/badge" box="[data-slot=badge]">
              <Cards.BadgeCard />
            </Showcase>

            <Showcase name="Avatar" note="A picture or initials, and groups that overlap." href="/docs/components/avatar" parts={{ face: "[data-slot=avatar]" }}>
              <Cards.TeamDemo />
            </Showcase>

            <Showcase name="Accordion" space={155} note="Rows that open to the height of what's inside." href="/docs/components/accordion" parts={{ row: "button" }}>
              <Cards.AccordionCard />
            </Showcase>

            <Showcase name="Collapsible" note="One panel that opens and closes." href="/docs/components/collapsible" parts={{ row: "button" }}>
              <CollapsibleDemo />
            </Showcase>

            <Showcase name="Steps" space={290} note="Numbered steps, joined by a line that fills." href="/docs/components/steps" parts={{ step: "[data-slot=step]" }}>
              <OnboardingDemo />
            </Showcase>

            <Showcase name="Timeline" space={360} note="A changelog, a CV, a project's milestones." href="/docs/components/timeline" className="tab:col-span-2 xl:col-span-1">
              <TimelineDemo />
            </Showcase>

            <Showcase name="Kbd" note="The keys of a shortcut, which go down with the real ones." href="/docs/components/kbd" parts={{ key: "[data-slot=kbd-key]" }}>
              <Cards.KbdCard />
            </Showcase>

            <Showcase name="Middle truncate" space={150} note="Keeps both ends of a long name. Drag the corner." href="/docs/components/middle-truncate" box="[data-slot=middle-truncate]">
              <MiddleTruncateDemo />
            </Showcase>

            {/* As wide as the grid, like the Background. */}
            <Showcase name="Conversation" space={520} note="Follows the answer as it's written, and lets go when you scroll up." href="/docs/components/conversation" className="tab:col-span-2 xl:col-span-3">
              <Cards.ChatDemo />
            </Showcase>

            <Showcase name="Message" space={290} note="One message in a chat, yours or the assistant's." href="/docs/components/message" parts={{ bubble: "[data-slot=message-text]" }} className="tab:col-span-2">
              <Cards.MessageDemo />
            </Showcase>

            <Showcase name="Marker" space={200} note="A quiet line between messages." href="/docs/components/marker" box="[data-slot=marker]">
              <MarkerDemo />
            </Showcase>

            <Showcase name="Trace" space={268} note="What the assistant did first, folded into one line." href="/docs/components/trace" parts={{ row: "[data-slot=trace-step]" }}>
              <Cards.TraceDemo />
            </Showcase>

            <Showcase name="Prompt input" space={110} note="Where you write to the assistant." href="/docs/components/prompt-input" box="[data-slot=file-input-dropzone]">
              <Cards.PromptDemo />
            </Showcase>

            <Showcase name="Attachment" space={110} note="A file in a chat, and how far it has come." href="/docs/components/attachment" box="[data-slot=attachment]" className="tab:col-span-2">
              <Cards.AttachmentDemo />
            </Showcase>

            <Showcase name="Questionnaire" space={330} note="The assistant asks, you tap, the light moves on." href="/docs/components/questionnaire" box="[data-slot=questionnaire]" className="tab:col-span-2 xl:col-span-3">
              <Cards.QuestionnaireDemo />
            </Showcase>

            <Showcase name="Approval" space={208} note="The assistant asks before it acts." href="/docs/components/approval" box="[data-slot=approval]" className="tab:col-span-2">
              <Cards.ApprovalDemo />
            </Showcase>

            <Showcase name="Sources" space={142} note="Numbers in an answer that preview their page." href="/docs/components/sources" parts={{ number: "[data-slot=cited-text] a" }}>
              <Cards.SourcesDemo />
            </Showcase>

            <Showcase name="Image cropper" space={330} note="Pick the part of a photo to keep. Turn it, and the crop turns too." href="/docs/components/image-cropper" box="[data-slot=image-cropper-viewport]">
              <Cards.CropperDemo />
            </Showcase>

            <Showcase name="Image zoom" space={192} note="A picture that opens to the whole screen from where it sits." href="/docs/components/image-zoom" box="img">
              <ImageZoomDemo />
            </Showcase>

            <Showcase name="Compare" space={194} note="Two pictures, and a line you drag between them." href="/docs/components/compare" box="[data-compare]" className="tab:col-span-2 xl:col-span-1">
              <Cards.CompareDemo />
            </Showcase>

            <Showcase name="Card stack" space={260} note="A pile of cards. Swipe the top one away." href="/docs/components/card-stack" parts={{ card: "[data-depth='0'] > *", button: "button" }}>
              <Cards.CardStackDemo />
            </Showcase>

            <Showcase name="Color picker" space={352} note="Drag to a colour, or type one. The thumb is a drop of it." href="/docs/components/color-picker" parts={{ area: "[data-slot=color-picker-area]" }} className="tab:col-span-2">
              <div className="flex w-full flex-wrap items-center justify-center gap-12">
                <Cards.ColorPickerDemo />
                <Cards.ColorFieldDemo />
              </div>
            </Showcase>

            <Showcase name="Device frame" space={502} note="A live screen in a phone or a browser window." href="/docs/components/device-frame" className="tab:col-span-2">
              <Cards.DeviceDemo />
            </Showcase>

            <Showcase name="Text reveal" space={200} note="Words that come in behind a small light, which stays on as the full stop." href="/docs/components/text-reveal" className="tab:col-span-2 xl:col-span-3">
              <Cards.RevealDemo />
            </Showcase>

            <Showcase name="Smooth cursor" note="A cursor that opens into a label over what you name." href="/docs/components/smooth-cursor">
              <Cards.CursorDemo />
            </Showcase>

            <Showcase name="Password page" space={270} note="Keeps a project private until the password is right." href="/docs/components/password-page">
              <Cards.PasswordDemo />
            </Showcase>
          </ul>
          <Button variant="glass" className="w-full tab:hidden" render={<Link href="/docs#components" />}>All components</Button>
        </section>

        <section aria-labelledby="built-on" className={`${GUTTER} flex flex-col gap-8 pb-24`}>
          <h2 id="built-on" className="scroll-mt-24 heading-section text-foreground">Built on</h2>
          <ul role="list" className="grid grid-cols-1 gap-4 tab:grid-cols-2">
            {[
              { title: "UI SDK", body: "On the web: keyboard, focus, dismissal and ARIA, tested against the WAI-ARIA patterns.", href: "https://ui-sdk.dev", link: "ui-sdk.dev" },
              { title: "Motion", body: "On the web: the presses, lifts and glides, with reduced motion respected.", href: "https://motion.dev", link: "motion.dev" },
              { title: "SwiftUI", body: "On iOS: Apple's own frameworks and nothing else, with VoiceOver and Reduce Motion respected.", href: `/docs#${CARDS_HASH.swift}`, link: "SwiftUI components" },
              { title: "Your theme", body: "Your shadcn variables on the web, one Ily2aTheme on iOS. Light and dark.", href: "/docs/theming", link: "Theming" },
            ].map((item) => (
              <li key={item.title} className="flex flex-col gap-2 rounded-card border border-glass-border bg-glass-bg p-6">
                <h3 className="heading-sub text-foreground">{item.title}</h3>
                <p className="text-body-card text-muted-foreground">{item.body}</p>
                <TextLink variant="nav" render={<Link href={item.href} />} className="mt-auto -ml-1.5 w-fit">{item.link}</TextLink>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className={`${GUTTER} pt-8`}>
          <SocialLinks />
        </div>
        <div className={`${GUTTER} flex flex-wrap items-center justify-between gap-4 pt-8 pb-24 text-meta text-muted-foreground`}>
          <p>
            Made by{" "}
            <TextLink variant="content" href={AUTHOR_URL}>{AUTHOR_NAME}</TextLink>, design engineer. MIT.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            <TextLink variant="nav" render={<Link href="/docs" />}>Docs</TextLink>
            <TextLink variant="nav" render={<Link href="/docs/installation" />}>Installation</TextLink>
            <TextLink variant="nav" render={<Link href="/docs/theming" />}>Theming</TextLink>
            <TextLink variant="nav" href={GITHUB_URL}>Source code</TextLink>
          </nav>
        </div>
      </footer>
      <BackToTop />
    </>
  )
}
