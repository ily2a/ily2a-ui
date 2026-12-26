[![ily2a/ui: animated components for React and SwiftUI](src/app/opengraph-image.jpg)](https://ui.ily2a.net)

# ily2a/ui

Animated components for React and SwiftUI, made by [Ily Ameur](https://ily2a.net), design engineer. They started in my portfolio. The shadcn CLI copies each one into your project as source, so it's yours to change, and it takes your theme.

**[See them all live at ui.ily2a.net](https://ui.ily2a.net)**

![The button, OTP input, and slider, each drawn as a blueprint that turns into the real component under the mouse](.github/readme/components.webp)

## Install

In an app with [shadcn](https://ui.shadcn.com/docs/installation) set up, add components by name:

```bash
npx shadcn add @ily2a/button
```

There's no registry to add first: `@ily2a` is in shadcn's directory. The full address works too: `npx shadcn add https://ui.ily2a.net/r/button.json`.

To update a component, add it again. The [Changelog](https://ui.ily2a.net/docs/changelog) says what changed, and what to edit when a change breaks something.

### SwiftUI

62 components come for iPhone and iPad, in SwiftUI, for iOS 27 and up. Most are the web's; a few, like the Tab bar and Pull to refresh, are made for iOS only. In the folder that holds your app's Swift files:

```bash
npx shadcn@latest add https://ui.ily2a.net/r/swift-button.json
```

There's nothing to set up first, and no Swift package. On the [docs](https://ui.ily2a.net/docs), pick SwiftUI at the top of the menu to see only those, each with a recording of it.

### With a coding agent

Paste this to Claude Code, Grok Build, Codex, or any agent that can open a web page and run commands:

```
Set up ily2a/ui from ui.ily2a.net/llms.txt
```

Each component's docs also have an Agents tab with a prompt to copy, and every docs page comes as Markdown: add `.md` to its address, or read them all in [llms-full.txt](https://ui.ily2a.net/llms-full.txt). For the shadcn MCP server, see [Agents](https://ui.ily2a.net/docs/agents).

## Components

### Actions

- [Button](https://ui.ily2a.net/docs/components/button): Ten looks, every state, three heights, a press that gives, a spotlight.
- [Hold to confirm](https://ui.ily2a.net/docs/components/hold-button): Fills while you hold it, for what can't be undone. Let go early and it empties.
- [Contact button](https://ui.ily2a.net/docs/components/button#contact-button): An edge that sweeps round, or a ripple.
- [Booking button](https://ui.ily2a.net/docs/components/button#booking-button): Your calendar in a dialog, not a new tab.
- [Copy button](https://ui.ily2a.net/docs/components/button#copy-button): Copies, then says so, with a tick.
- [Back to top](https://ui.ily2a.net/docs/components/button#back-to-top): Shows once the page scrolls, and glides you back up.
- [Text link](https://ui.ily2a.net/docs/components/link#text-link): A way out, a link in copy, a nav link.
- [GitHub link](https://ui.ily2a.net/docs/components/link#github-link): Your year of contributions, on hover.
- [Toggle](https://ui.ily2a.net/docs/components/toggle): Stays on. In a group, a thumb slides to your pick.
- [Button group](https://ui.ily2a.net/docs/components/button-group): Joins a few buttons into one control.
- [Toolbar](https://ui.ily2a.net/docs/components/toolbar): Buttons, toggles, and menus in one bar, with one tab stop.

### Forms

- [Input](https://ui.ily2a.net/docs/components/input): A label that floats into a notch in the outline, and a password field.
- [Input group](https://ui.ily2a.net/docs/components/input-group): A field with text or a button in the same frame.
- [Fieldset](https://ui.ily2a.net/docs/components/fieldset): Fields under one name. Turn the set off and they all go off.
- [Textarea](https://ui.ily2a.net/docs/components/textarea): A text box that grows with what you type.
- [Contact form](https://ui.ily2a.net/docs/components/contact-form): A name, an email and a message, with a button that shows it is sending.
- [Search bar](https://ui.ily2a.net/docs/components/search-bar): Type in it, or open a command menu with it.
- [OTP input](https://ui.ily2a.net/docs/components/otp-input): The boxes for a login code. Paste and autofill work.
- [Select](https://ui.ily2a.net/docs/components/select): One of a few options, from a list that unrolls from the field.
- [Native select](https://ui.ily2a.net/docs/components/native-select): The same field on the browser's own select, so a phone opens its picker.
- [Combobox](https://ui.ily2a.net/docs/components/combobox): The Select, but you can type in it.
- [Autocomplete](https://ui.ily2a.net/docs/components/autocomplete): Suggests as you type, and keeps what you typed.
- [Tag input](https://ui.ily2a.net/docs/components/tag-input): What you type closes into a tag.
- [Mention input](https://ui.ily2a.net/docs/components/mention-input): Type @ for people or / for a command, and your pick lands as a chip.
- [Voice input](https://ui.ily2a.net/docs/components/voice-input): Speak, and it's written down, with bars that follow your voice.
- [Checkbox](https://ui.ily2a.net/docs/components/checkbox): On or off, a mixed state, and groups. The tick draws itself.
- [Radio group](https://ui.ily2a.net/docs/components/radio-group): One choice out of a few.
- [Switch](https://ui.ily2a.net/docs/components/switch): For a setting that's on or off.
- [Slider](https://ui.ily2a.net/docs/components/slider): One value or a range, with its number on the thumb.
- [Number input](https://ui.ily2a.net/docs/components/number-input): A number you type or step, in any locale.
- [Rating](https://ui.ily2a.net/docs/components/rating): Stars that draw as you point, and fill when you pick.
- [Date picker](https://ui.ily2a.net/docs/components/date-picker): Type a date, or pick it. A start and an end too.
- [Time input](https://ui.ily2a.net/docs/components/time-input): A time typed a part at a time, on the clock of the reader's language.
- [Calendar](https://ui.ily2a.net/docs/components/calendar): A month of days, for one date or a range.
- [Color picker](https://ui.ily2a.net/docs/components/color-picker): Drag to a colour, or type one.
- [File upload](https://ui.ily2a.net/docs/components/file-upload): Drop files, with a ring for how far each one has gone.
- [Image cropper](https://ui.ily2a.net/docs/components/image-cropper): Pick the part of a photo to keep.

### Navigation

- [Navigation menu](https://ui.ily2a.net/docs/components/navigation-menu): A site's main links, with panels that slide from one to the next.
- [Sidebar](https://ui.ily2a.net/docs/components/sidebar): An app's links beside the page. It closes to its icons, and turns into a drawer where there's no room.
- [Tabs](https://ui.ily2a.net/docs/components/tabs): Panels you switch between, across or down.
- [Pagination](https://ui.ily2a.net/docs/components/pagination): Pages as buttons or links, shortened to Page 2 of 10 where there's no room.
- [Command menu](https://ui.ily2a.net/docs/components/command-menu): A ⌘K search for pages and actions.
- [Floating nav](https://ui.ily2a.net/docs/components/floating-nav): A page's nav, in a glass bar at the bottom.
- [Table of contents](https://ui.ily2a.net/docs/components/table-of-contents): An article's sections, marking the one you're reading.
- [Breadcrumb](https://ui.ily2a.net/docs/components/breadcrumb): The way back up a page.
- [File tree](https://ui.ily2a.net/docs/components/file-tree): Folders and files from a list of paths. Folders open by their height.

### Popups

- [Dialog](https://ui.ily2a.net/docs/components/dialog): A task in the middle of the page, and a sheet on phones.
- [Drawer](https://ui.ily2a.net/docs/components/drawer): A sheet from the edge of the screen. It stays a sheet on a desktop.
- [Alert dialog](https://ui.ily2a.net/docs/components/alert-dialog): Wants an answer, and nudges until it gets one.
- [Dropdown menu](https://ui.ily2a.net/docs/components/dropdown-menu): A menu of actions under a button, with shortcuts and submenus.
- [Context menu](https://ui.ily2a.net/docs/components/context-menu): The same menu, opened with a right-click or a long press.
- [Menubar](https://ui.ily2a.net/docs/components/menubar): An app's menus in a row, with a thumb under the open one.
- [Popover](https://ui.ily2a.net/docs/components/popover): Grows out of its button and holds anything.
- [Hover card](https://ui.ily2a.net/docs/components/hover-card): A glass preview of where a link goes.
- [Tooltip](https://ui.ily2a.net/docs/components/tooltip): A hint on hover and focus, with its shortcut.

### Feedback

- [Toast](https://ui.ily2a.net/docs/components/toast): Saved, sent, failed: a message that comes and goes.
- [Alert](https://ui.ily2a.net/docs/components/alert): A message that stays on the page until it's dealt with.
- [Spinner](https://ui.ily2a.net/docs/components/loading#spinner): A ring for slow work, which ends as a tick.
- [Skeleton](https://ui.ily2a.net/docs/components/loading#skeleton): Placeholders for what's about to load.
- [Shimmer](https://ui.ily2a.net/docs/components/shimmer): A line that says what's being worked on.
- [Progress](https://ui.ily2a.net/docs/components/progress): How far a task has come, ending as a tick.
- [Meter](https://ui.ily2a.net/docs/components/meter): Storage used, or a quota, in a warning colour when it's nearly full.

### Content

- [Glass card](https://ui.ily2a.net/docs/components/card#glass-card): A frosted card, with a glow that follows you.
- [Project card](https://ui.ily2a.net/docs/components/card#project-card): A card for a project, whose picture melts into its text.
- [Item](https://ui.ily2a.net/docs/components/item): A row with a picture, a title, a line of text, and actions.
- [Sortable list](https://ui.ily2a.net/docs/components/sortable-list): A list you put in order, by dragging or with the keyboard.
- [Virtual list](https://ui.ily2a.net/docs/components/virtual-list): A list of any length that renders only the rows in view, and Find in page can reach every one.
- [Empty](https://ui.ily2a.net/docs/components/empty): What a list shows when there's nothing in it yet.
- [Table](https://ui.ily2a.net/docs/components/table): Lines things up in columns: a header, the rows, and a total when there is one.
- [Data table](https://ui.ily2a.net/docs/components/data-table): The Table, with columns that sort, a search, boxes to pick rows, and pages.
- [Chart](https://ui.ily2a.net/docs/components/chart): Line, area, bar, pie, and donut charts in your theme's chart colours.
- [Waterfall](https://ui.ily2a.net/docs/components/waterfall): Steps as bars on one time axis, with the steps each one started under it.
- [Activity grid](https://ui.ily2a.net/docs/components/activity-grid): Days as squares, a column a week, brighter the more was done.
- [Code block](https://ui.ily2a.net/docs/components/code-block): Code, a command, or a tool's result, with a title and a copy button.
- [Diff](https://ui.ily2a.net/docs/components/diff): What changed in a file, from two versions or a git patch.
- [Separator](https://ui.ily2a.net/docs/components/separator): A hairline between two groups.
- [Scroll area](https://ui.ily2a.net/docs/components/scroll-area): A region that scrolls, with a thumb in your theme.
- [Resizable](https://ui.ily2a.net/docs/components/resizable): Panels with a line between them that you drag, or move with the keys.
- [Badge](https://ui.ily2a.net/docs/components/badge): A status or a tag, with a dot that says it's live.
- [Avatar](https://ui.ily2a.net/docs/components/avatar): A picture or initials, and groups that overlap.
- [Accordion](https://ui.ily2a.net/docs/components/accordion): Opens to the height of what's inside.
- [Collapsible](https://ui.ily2a.net/docs/components/collapsible): One panel that opens and closes to the height of what's in it.
- [Steps](https://ui.ily2a.net/docs/components/steps): Numbered steps, joined by a line that fills as each one is done, down or across. A Stepper makes them buttons you move between.
- [Timeline](https://ui.ily2a.net/docs/components/timeline): What happened and when, down or across: a changelog, a CV, a project's milestones.
- [Carousel](https://ui.ily2a.net/docs/components/carousel): Slides you swipe, drag, or step through.
- [Card stack](https://ui.ily2a.net/docs/components/card-stack): Cards in a pile. Swipe the top one away and the next comes up.
- [Image zoom](https://ui.ily2a.net/docs/components/image-zoom): A picture that opens to the whole screen from where it sits.
- [Compare](https://ui.ily2a.net/docs/components/compare): Two pictures of the same thing, and a line you drag between them.
- [Kbd](https://ui.ily2a.net/docs/components/kbd): Keys that go down when you press the real ones.
- [Middle truncate](https://ui.ily2a.net/docs/components/middle-truncate): Keeps both ends of a long name: invoice-2026…final.pdf.
- [Device frame](https://ui.ily2a.net/docs/components/device-frame): A live screen in a phone or a browser window.

### Chat

- [Conversation](https://ui.ily2a.net/docs/components/conversation): Follows the answer as it's written, and lets go when you scroll up.
- [Message](https://ui.ily2a.net/docs/components/message): One message in a chat, yours or the assistant's.
- [Marker](https://ui.ily2a.net/docs/components/marker): A quiet line between messages, for a date or a short note.
- [Prompt input](https://ui.ily2a.net/docs/components/prompt-input): Where you write to the assistant, with files.
- [Attachment](https://ui.ily2a.net/docs/components/attachment): A file, with a ring that fills and ends as a tick.
- [Trace](https://ui.ily2a.net/docs/components/trace): The steps before the answer, folded into one line.
- [Questionnaire](https://ui.ily2a.net/docs/components/questionnaire): The assistant asks, you tap, the light moves on.
- [Approval](https://ui.ily2a.net/docs/components/approval): The assistant asks before it acts. Allow it once, always, or not at all.
- [Sources](https://ui.ily2a.net/docs/components/sources): Numbers in an answer that preview their page, and the list under it.

### Showpieces

- [Backgrounds](https://ui.ily2a.net/docs/components/background): Nine WebGL scenes for behind a hero, in your colours: door, fold, black hole, signal, gallery, wall, event horizon, beams and city.
- [Text reveal](https://ui.ily2a.net/docs/components/text-reveal): A heading that comes in behind a small light.
- [Smooth cursor](https://ui.ily2a.net/docs/components/smooth-cursor): A cursor that opens into a label over what you name.
- [Password page](https://ui.ily2a.net/docs/components/password-page): A page that keeps a project private behind a password.

![The black hole background, turning behind its install command](.github/readme/black-hole.webp)

## How they're built

Components use shadcn's colour variables (`--primary`, `--muted-foreground`, `--ring`…), so they take your theme. They animate with [Motion](https://motion.dev) and get their keyboard, focus and ARIA behaviour from [UI SDK](https://www.npmjs.com/package/@ui-sdk/react).

They respect reduced motion and Windows High Contrast. Vitest covers how they behave and the rules the registry has to follow. On every push, CI also adds every component to a new Next.js app with stock shadcn and builds it, and runs axe on every docs page.

## Stack

| Layer | Technology |
|---|---|
| Language | TypeScript (strict mode) |
| Framework | Next.js 16 (App Router) |
| UI | React 19 + Motion 15 (`motion/react`) |
| Behaviour | UI SDK (`@ui-sdk/react`, beta) |
| Styling | Tailwind CSS v4, shadcn variables |
| Registry | `shadcn build` → `public/r/*.json` |
| Code blocks | Shiki |
| Font (docs site only) | Satoshi via `next/font/local` |
| Analytics | Vercel Speed Insights + Analytics |
| Runtime | Node.js 26 |

## Development

```bash
npm install
npm run dev             # http://localhost:3100
npm run registry:build  # writes public/r/<name>.json from registry.json and swift/registry.json
```

| Script | What it does |
|---|---|
| `npm run build` | Builds the registry JSON, then the site |
| `npm run lint` | ESLint (Next + jsx-a11y) |
| `npm run typecheck` | TypeScript 7 native, no emit |
| `npm test` | Vitest, including the registry rules and the colours' contrast |
| `npm run a11y` | axe on the home page and every docs page, after a build |
| `npm run test:install` | Adds every item to a new Next.js app with stock shadcn, then builds and lints it |

How to add a component, and the rules components follow: [AGENTS.md](AGENTS.md).

## Licence

[MIT](LICENSE)
