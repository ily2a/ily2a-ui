import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { Accordion, AccordionItem } from "@/registry/accordion/accordion"
import { BackToTop } from "@/registry/back-to-top/back-to-top"
import { BookingButton } from "@/registry/booking-button/booking-button"
import { Button } from "@/registry/button/button"
import { Combobox } from "@/registry/combobox/combobox"
import { Checkbox, CheckboxGroup } from "@/registry/checkbox/checkbox"
import { ContactButton } from "@/registry/contact-button/contact-button"
import { CopyButton } from "@/registry/copy-button/copy-button"
import { DoorBackground } from "@/registry/door-background/door-background"
import { GitHubLink } from "@/registry/github-link/github-link"
import { fetchGitHubActivity } from "@/registry/github-link/github-activity"
import { GlassCard } from "@/registry/glass-card/glass-card"
import { Input, PasswordInput } from "@/registry/input/input"
import { ProjectCard } from "@/registry/project-card/project-card"
import { Radio, RadioGroup } from "@/registry/radio-group/radio-group"
import { Select } from "@/registry/select/select"
import { Slider } from "@/registry/slider/slider"
import { Switch } from "@/registry/switch/switch"
import { TableOfContents, type TocItem } from "@/registry/table-of-contents/table-of-contents"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/tabs/tabs"
import { TextLink } from "@/registry/text-link/text-link"
import { Textarea } from "@/registry/textarea/textarea"
import { BackgroundDemo } from "@/components/demos/background-demo"
import { CodeDemo } from "@/components/demos/code-demo"
import { CommandDemo } from "@/components/demos/command-demo"
import { CursorDemo } from "@/components/demos/cursor-demo"
import { DeviceDemo } from "@/components/demos/device-demo"
import { DialogDemo } from "@/components/demos/dialog-demo"
import { ProgressDemo, SkeletonDemo } from "@/components/demos/loading-demo"
import { MenuDemo, SettingsMenuDemo } from "@/components/demos/menu-demo"
import { NavDemo } from "@/components/demos/nav-demo"
import { PasswordDemo } from "@/components/demos/password-demo"
import { StripedArt } from "@/components/demos/striped-art"
import { ToastDemo } from "@/components/demos/toast-demo"
import { UploadDemo } from "@/components/demos/upload-demo"
import { Blueprint } from "@/components/docs/blueprint-card"
import { CopyButton as IconCopyButton } from "@/components/docs/copy-button"
import { DocsBar } from "@/components/docs/docs-bar"
import { HeroLead } from "@/components/home/hero-lead"
import { SocialLinks } from "@/components/home/social-links"
import { GITHUB_URL } from "@/constants/docs"
import { AUTHOR_NAME, AUTHOR_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/constants/site"

export const metadata: Metadata = { title: { absolute: SITE_TITLE }, description: SITE_DESCRIPTION }

const INSTALL = "npx shadcn add @ily2a/button"
const DEMO_BOOKING_URL = "https://cal.com/ily2a/intro"
const DEMO_HANDLE = "ily2a"

const SECTIONS: TocItem[] = [
  { id: "components", title: "Try them here" },
  { id: "built-on", title: "Built on" },
]

const GUTTER = "mx-auto w-full max-w-page px-5 tab:px-8"

interface ShowcaseProps {
  name: string
  note: string
  href: string
  /** What to measure, as in Blueprint. */
  box?: string
  parts?: Record<string, string>
  /** The live component, centred in the card's stage. */
  children: ReactNode
  className?: string
}

/** A blueprint that turns into the live component, over a strip that links to its docs. */
function Showcase({ name, note, href, ...rest }: ShowcaseProps) {
  return (
    <Blueprint
      {...rest}
      footer={
        <Link
          href={href}
          className="group flex items-end justify-between gap-4 rounded-b-card border-t border-glass-border px-6 py-5 -outline-offset-2 transition-colors mouse:hover:bg-glass-bg"
        >
          <div className="flex flex-col gap-1">
            <h3 className="heading-sub text-foreground">{name}</h3>
            <p className="text-body-card text-muted-foreground">{note}</p>
          </div>
          <span className="link-label shrink-0 text-foreground transition-colors mouse:group-hover:text-primary">Docs</span>
        </Link>
      }
    />
  )
}

export default async function Home() {
  const activity = await fetchGitHubActivity(DEMO_HANDLE)
  return (
    <>
      <DocsBar />
      <main id="content">
        {/* Like the portfolio's hero: a centred column, its text left-aligned. */}
        {/* A full screen under the docs bar (h-16 and its 1px border), like the portfolio's hero. */}
        <section className="relative isolate mb-20 flex min-h-[calc(100svh-4.0625rem)] overflow-hidden tab:mb-24">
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
                <code className="truncate font-mono text-14 text-foreground">{INSTALL}</code>
                <IconCopyButton text={INSTALL} label="Copy the install command" />
              </div>
              <p className="mt-3 text-meta text-foreground">
                First time?{" "}
                <TextLink variant="content" className="text-foreground" render={<Link href="/docs/installation" />}>Add the registry</TextLink>{" "}
                to your app, once.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="components" className={`${GUTTER} flex flex-col gap-8 pb-20`}>
          <div className="flex flex-col gap-2">
            <h2 id="components" className="scroll-mt-24 heading-section text-foreground">Try them here</h2>
            <p className="text-md text-muted-foreground">
              <span className="hidden mouse:inline">Hover a drawing and it turns real.</span>{" "}
              <span className="mouse:hidden">Scroll to a drawing and it turns real.</span> Press it, type in it.
            </p>
          </div>

          {/* A phone gets the first eight: all of them in one column is a very long way down. */}
          <ul className="grid grid-flow-dense grid-cols-1 gap-4 max-tab:[&>li:nth-child(n+9)]:hidden tab:grid-cols-2 xl:grid-cols-3">
            {/* The ones that surprise come first, then the docs' order. */}
            <Showcase name="Button" note="Nine looks, a press that gives, a spotlight." href="/docs/components/button" box="button" className="tab:col-span-2">
              <Button>Get started</Button>
              <Button variant="glass">Read the docs</Button>
              <Button variant="sweep">Sweep</Button>
              <Button variant="dark" spotlight>Spotlight</Button>
            </Showcase>

            <Showcase name="Code input" note="Shakes when it's wrong, ticks when it's right." href="/docs/components/code-input" parts={{ box: "[data-slot=otp-input-slot]" }}>
              <CodeDemo />
            </Showcase>

            {/* As wide as the grid, so it never leaves a hole. */}
            <Showcase name="Background" note="Six moving worlds for behind a hero, like the one up there." href="/docs/components/background" className="tab:col-span-2 xl:col-span-3">
              <BackgroundDemo />
            </Showcase>

            <Showcase name="Slider" note="A thumb that opens round its number." href="/docs/components/slider" parts={{ thumb: "[data-slot=slider-thumb]", track: "[data-slot=slider-track]" }}>
              <div className="flex w-full max-w-72 flex-col gap-4">
                <Slider label="Volume" defaultValue={40} />
                <Slider label="Pages tonight" defaultValue={[20, 60]} thumbLabels={["From page", "To page"]} />
              </div>
            </Showcase>

            <Showcase name="Dialog" note="On a phone, a sheet you drag down." href="/docs/components/dialog" box="button">
              <DialogDemo />
            </Showcase>

            <Showcase name="Contact button" note="An edge that sweeps round, or a ripple." href="/docs/components/button#contact-button" box="button, a">
              <ContactButton />
              <div className="w-48">
                <ContactButton look="ripple" />
              </div>
            </Showcase>

            <Showcase name="File upload" note="A ring that fills, then closes into a tick." href="/docs/components/file-upload" box="[data-slot=file-input-dropzone]" className="tab:col-span-2">
              <UploadDemo />
            </Showcase>

            <Showcase name="Booking button" note="Your calendar in a dialog, not a new tab." href="/docs/components/button#booking-button" box="button">
              <BookingButton url={DEMO_BOOKING_URL} />
            </Showcase>

            <Showcase name="Copy button" note="Copies, then says so, with a tick." href="/docs/components/button#copy-button" box="button">
              <CopyButton text={INSTALL} />
            </Showcase>

            <Showcase name="Back to top" note="Rises in on scroll, glides you back up." href="/docs/components/button#back-to-top" parts={{ button: "button, a" }}>
              <BackToTop floating={false} />
              <BackToTop floating={false} size="pill" className="gap-1.5">
                Back to top
              </BackToTop>
            </Showcase>

            <Showcase name="Text link" note="A way out, a link in copy, a nav link." href="/docs/components/link#text-link">
              <TextLink variant="action" href="#components">Back home</TextLink>
              <TextLink variant="content" href="#components">a link in copy</TextLink>
              <TextLink variant="nav" href="#components">View all projects</TextLink>
            </Showcase>

            <Showcase name="GitHub link" note="Your year of contributions, on hover." href="/docs/components/link#github-link">
              <p className="text-md text-muted-foreground">
                I also code on my{" "}
                <GitHubLink handle={DEMO_HANDLE} activity={activity}>
                  dark side
                </GitHubLink>
                .
              </p>
            </Showcase>

            <Showcase name="Input" note="A label that floats into a notch in the outline." href="/docs/components/input" box="input">
              <div className="flex w-full max-w-80 flex-col gap-4">
                <Input label="Email" type="email" autoComplete="email" />
                <PasswordInput label="Got the password?" autoComplete="off" />
              </div>
            </Showcase>

            <Showcase name="Textarea" note="Grows with what you type." href="/docs/components/textarea" box="textarea">
              <Textarea label="Your message" rows={3} className="w-full max-w-80" />
            </Showcase>

            <Showcase name="Select" note="A list that unrolls from the field." href="/docs/components/select" box="button">
              <Select label="Role" items={["Designer", "Engineer", "Design engineer"]} className="w-full max-w-80" />
            </Showcase>

            <Showcase name="Combobox" note="The Select, but you can type in it." href="/docs/components/combobox" box="input">
              <Combobox label="Country" items={["Algeria", "Belgium", "Brazil", "Canada", "France", "Japan", "Morocco", "Portugal", "Senegal", "Spain"]} className="w-full max-w-80" />
            </Showcase>

            <Showcase name="Checkbox" note="A tick that draws itself." href="/docs/components/checkbox" parts={{ box: "[role=checkbox]" }}>
              <CheckboxGroup aria-label="Email me about" allValues={["replies", "releases", "tips"]} defaultValue={["replies"]}>
                <Checkbox parent label="Everything" />
                <Checkbox value="replies" label="Replies" className="ms-8" />
                <Checkbox value="releases" label="Releases" className="ms-8" />
                <Checkbox value="tips" label="Tips" className="ms-8" />
              </CheckboxGroup>
            </Showcase>

            <Showcase name="Radio group" note="A dot that pops into your pick." href="/docs/components/radio-group" parts={{ ring: "[role=radio]" }}>
              <RadioGroup aria-label="Reply by" defaultValue="email">
                <Radio value="email" label="Email" />
                <Radio value="call" label="A call" />
                <Radio value="pigeon" label="Pigeon" />
              </RadioGroup>
            </Showcase>

            <Showcase name="Switch" note="Stretches, slides, ticks." href="/docs/components/switch" parts={{ track: "[role=switch]", thumb: "[data-slot=switch-thumb]" }}>
              <div className="flex w-full max-w-64 flex-col gap-4">
                <Switch label="Replies" defaultChecked />
                <Switch label="Releases" />
              </div>
            </Showcase>

            <Showcase name="Floating nav" note="Slides up, then follows you down the page." href="/docs/components/floating-nav" className="tab:col-span-2">
              <NavDemo craft="#components" skills="#built-on" />
            </Showcase>

            <Showcase name="Tabs" note="A thumb that slides to your pick." href="/docs/components/tabs" parts={{ tab: "[role=tab]" }}>
              <Tabs defaultValue="design" className="w-full max-w-72 items-center text-center">
                <TabsList aria-label="Process">
                  <TabsTab value="design">Design</TabsTab>
                  <TabsTab value="build">Build it</TabsTab>
                  <TabsTab value="ship">Ship</TabsTab>
                </TabsList>
                <TabsPanel value="design" className="text-md text-muted-foreground">Draw it until it&apos;s obvious.</TabsPanel>
                <TabsPanel value="build" className="text-md text-muted-foreground">Make it move like it should.</TabsPanel>
                <TabsPanel value="ship" className="text-md text-muted-foreground">Then let people break it.</TabsPanel>
              </Tabs>
            </Showcase>

            <Showcase name="Table of contents" note="Marks where you are, glides where you click." href="/docs/components/table-of-contents" parts={{ row: "a" }}>
              <TableOfContents items={SECTIONS} className="w-50" />
            </Showcase>

            <Showcase name="Command menu" note="A ⌘K search with a highlight that glides." href="/docs/components/command-menu" box="button">
              <CommandDemo />
            </Showcase>

            <Showcase name="Dropdown menu" note="Grows out of its button." href="/docs/components/dropdown-menu" box="button">
              <MenuDemo />
              <SettingsMenuDemo />
            </Showcase>

            <Showcase name="Toast" note="Saved, sent, failed, with the same tick." href="/docs/components/toast" box="button">
              <ToastDemo />
            </Showcase>

            <Showcase name="Loading" note="A ring that ends as a tick, and a light over what's coming." href="/docs/components/loading" className="tab:col-span-2">
              <div className="flex w-full flex-wrap items-end justify-center gap-12">
                <ProgressDemo />
                <SkeletonDemo />
              </div>
            </Showcase>

            <Showcase name="Glass card" note="Frosted, with a glow that follows you." href="/docs/components/card#glass-card" box="div">
              <GlassCard spotlight className="w-full max-w-80">
                <p className="heading-sub text-foreground">Move over me</p>
                <p className="text-body-card text-muted-foreground">The glow follows the pointer and fades when it leaves.</p>
              </GlassCard>
            </Showcase>

            <Showcase name="Project card" note="A picture that melts into its text." href="/docs/components/card#project-card">
              <ProjectCard
                render={<Link href="/docs/components/card#project-card" />}
                data-cursor-label="View project"
                title="Night shift"
                description="A dashboard for people who work late."
                tags={["Product design", "React"]}
                image={<StripedArt />}
                headingLevel={4}
                className="w-full"
              />
            </Showcase>

            <Showcase name="Accordion" note="Opens to the height of what's inside." href="/docs/components/accordion" parts={{ row: "button" }}>
              <Accordion defaultValue={["yours"]} className="max-w-80">
                <AccordionItem value="yours" title="Is the code mine?" headingLevel={4}>Yes. It&apos;s copied into your project, and it&apos;s MIT.</AccordionItem>
                <AccordionItem value="theme" title="Will it match my app?" headingLevel={4}>It reads your theme, light and dark.</AccordionItem>
              </Accordion>
            </Showcase>

            <Showcase name="Device frame" note="A live screen in a phone or a browser window." href="/docs/components/device-frame" className="tab:col-span-2">
              <DeviceDemo />
            </Showcase>

            <Showcase name="Smooth cursor" note="Opens into a label over what you name." href="/docs/components/smooth-cursor">
              <CursorDemo />
            </Showcase>

            <Showcase name="Password page" note="Shakes when it's wrong, ticks when it's right." href="/docs/components/password-page">
              <PasswordDemo />
            </Showcase>
          </ul>
          <Button variant="glass" className="w-full tab:hidden" render={<Link href="/docs#components" />}>All components</Button>
        </section>

        <section aria-labelledby="built-on" className={`${GUTTER} flex flex-col gap-8 pb-24`}>
          <h2 id="built-on" className="scroll-mt-24 heading-section text-foreground">Built on</h2>
          <ul className="grid grid-cols-1 gap-4 tab:grid-cols-3">
            {[
              { title: "UI SDK", body: "Keyboard, focus, dismissal and ARIA, tested against the WAI-ARIA patterns.", href: "https://ui-sdk.dev", link: "ui-sdk.dev" },
              { title: "Motion", body: "The presses, lifts and glides, with reduced motion respected.", href: "https://motion.dev", link: "motion.dev" },
              { title: "Your shadcn theme", body: "Every colour is one of your variables, light and dark.", href: "/docs/theming", link: "Theming" },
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
