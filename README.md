[![ily2a/ui: buttons, dialogs, menus and moving backgrounds for your React app](src/app/opengraph-image.jpg)](https://ui.ily2a.net)

# ily2a/ui

Animated React components, made by [Ily Ameur](https://ily2a.net), design engineer. They started in my portfolio. The shadcn CLI copies each one into your project as source, so it's yours to change, and it takes your theme.

**[See them all live at ui.ily2a.net](https://ui.ily2a.net)**

![The button, OTP input and slider, each drawn as a blueprint that turns into the real component under the mouse](.github/readme/components.webp)

## Install

Add the registry to your app's `components.json`, once:

```json
{
  "registries": {
    "@ily2a": "https://ui.ily2a.net/r/{name}.json"
  }
}
```

Then add components by name:

```bash
npx shadcn add @ily2a/button
```

Or skip the setup and use the full address: `npx shadcn add https://ui.ily2a.net/r/button.json`.

To update a component, add it again. The [Changelog](https://ui.ily2a.net/docs/changelog) says what changed, and what to edit when a change breaks something.

### With a coding agent

Paste this to Claude Code, Grok Build, Codex, or any agent that can open a web page and run commands:

```
Set up ily2a/ui from ui.ily2a.net/llms.txt
```

Each component's docs also have an Agents tab with a prompt to copy, and every docs page comes as Markdown: add `.md` to its address, or read them all in [llms-full.txt](https://ui.ily2a.net/llms-full.txt). For the shadcn MCP server, see [Agents](https://ui.ily2a.net/docs/agents).

## Components

### Actions

- [Button](https://ui.ily2a.net/docs/components/button): Ten looks, every state, three heights, a press that gives, a spotlight.
- [Contact button](https://ui.ily2a.net/docs/components/button#contact-button): An edge that sweeps round, or a ripple.
- [Booking button](https://ui.ily2a.net/docs/components/button#booking-button): Your calendar in a dialog, not a new tab.
- [Copy button](https://ui.ily2a.net/docs/components/button#copy-button): Copies, then says so, with a tick.
- [Back to top](https://ui.ily2a.net/docs/components/button#back-to-top): Rises in on scroll, glides you back up.
- [Text link](https://ui.ily2a.net/docs/components/link#text-link): A way out, a link in copy, a nav link.
- [GitHub link](https://ui.ily2a.net/docs/components/link#github-link): Your year of contributions, on hover.
- [Toggle](https://ui.ily2a.net/docs/components/toggle): Stays on. In a group, a thumb slides to your pick.
- [Button group](https://ui.ily2a.net/docs/components/button-group): Joins a few buttons into one control.

### Forms

- [Input](https://ui.ily2a.net/docs/components/input): A label that floats into a notch in the outline, and a password field.
- [Input group](https://ui.ily2a.net/docs/components/input-group): A field with text or a button in the same frame.
- [Textarea](https://ui.ily2a.net/docs/components/textarea): Grows with what you type.
- [Contact form](https://ui.ily2a.net/docs/components/contact-form): A name, an email and a message, with a button that shows it is sending.
- [Search bar](https://ui.ily2a.net/docs/components/search-bar): Type in it, or open a command menu with it.
- [OTP input](https://ui.ily2a.net/docs/components/otp-input): Shakes when it's wrong, ticks when it's right.
- [Select](https://ui.ily2a.net/docs/components/select): A list that unrolls from the field.
- [Combobox](https://ui.ily2a.net/docs/components/combobox): The Select, but you can type in it.
- [Tag input](https://ui.ily2a.net/docs/components/tag-input): What you type closes into a tag.
- [Checkbox](https://ui.ily2a.net/docs/components/checkbox): A tick that draws itself, a mixed state, and groups.
- [Radio group](https://ui.ily2a.net/docs/components/radio-group): A dot that pops into your pick.
- [Switch](https://ui.ily2a.net/docs/components/switch): Stretches, slides, ticks.
- [Slider](https://ui.ily2a.net/docs/components/slider): A thumb that opens round its number. Ranges too.
- [Number input](https://ui.ily2a.net/docs/components/number-input): Digits that roll when you step it.
- [Rating](https://ui.ily2a.net/docs/components/rating): Stars that draw as you point, and fill when you pick.
- [Date picker](https://ui.ily2a.net/docs/components/date-picker): Type a date, or pick it. A start and an end too.
- [Calendar](https://ui.ily2a.net/docs/components/calendar): A fill that slides to your day.
- [Color picker](https://ui.ily2a.net/docs/components/color-picker): A drop of colour that swells while you hold it.
- [File upload](https://ui.ily2a.net/docs/components/file-upload): A ring that fills, then closes into a tick.
- [Image cropper](https://ui.ily2a.net/docs/components/image-cropper): A photo that turns under your crop.

### Navigation

- [Navigation menu](https://ui.ily2a.net/docs/components/navigation-menu): A site's main links, with panels that slide from one to the next.
- [Sidebar](https://ui.ily2a.net/docs/components/sidebar): An app's links beside the page. It closes to its icons, and turns into a drawer where there's no room.
- [Tabs](https://ui.ily2a.net/docs/components/tabs): A thumb that slides to your pick.
- [Pagination](https://ui.ily2a.net/docs/components/pagination): Slides to your page, and shortens to fit.
- [Command menu](https://ui.ily2a.net/docs/components/command-menu): A ⌘K search with a highlight that glides.
- [Floating nav](https://ui.ily2a.net/docs/components/floating-nav): Slides up, then follows you down the page.
- [Table of contents](https://ui.ily2a.net/docs/components/table-of-contents): Marks where you are, glides where you click.
- [Breadcrumb](https://ui.ily2a.net/docs/components/breadcrumb): The way back up a page.
- [File tree](https://ui.ily2a.net/docs/components/file-tree): Folders and files from a list of paths. Folders open by their height.

### Popups

- [Dialog](https://ui.ily2a.net/docs/components/dialog): On a phone, a sheet you drag down.
- [Drawer](https://ui.ily2a.net/docs/components/drawer): A sheet from the edge of the screen. It stays a sheet on a desktop.
- [Alert dialog](https://ui.ily2a.net/docs/components/alert-dialog): Wants an answer, and nudges until it gets one.
- [Dropdown menu](https://ui.ily2a.net/docs/components/dropdown-menu): Grows out of its button: icons, shortcuts, submenus.
- [Context menu](https://ui.ily2a.net/docs/components/context-menu): The same menu, opened with a right-click or a long press.
- [Popover](https://ui.ily2a.net/docs/components/popover): Grows out of its button and holds anything.
- [Hover card](https://ui.ily2a.net/docs/components/hover-card): A glass preview of where a link goes.
- [Tooltip](https://ui.ily2a.net/docs/components/tooltip): One hint that glides along a row of buttons.

### Feedback

- [Toast](https://ui.ily2a.net/docs/components/toast): Saved, sent, failed, with the same tick.
- [Alert](https://ui.ily2a.net/docs/components/alert): Stays on the page, and draws its glyph.
- [Spinner](https://ui.ily2a.net/docs/components/loading#spinner): A ring that ends as a tick.
- [Skeleton](https://ui.ily2a.net/docs/components/loading#skeleton): A light over what's coming.
- [Shimmer](https://ui.ily2a.net/docs/components/shimmer): A light that sweeps across the words while it works.
- [Progress](https://ui.ily2a.net/docs/components/progress): A bar whose number ends as a tick.
- [Meter](https://ui.ily2a.net/docs/components/meter): Storage used, or a quota, in a warning colour when it's nearly full.

### Content

- [Glass card](https://ui.ily2a.net/docs/components/card#glass-card): Frosted, with a glow that follows you.
- [Project card](https://ui.ily2a.net/docs/components/card#project-card): A picture that melts into its text.
- [Item](https://ui.ily2a.net/docs/components/item): A row with a picture, a title, a line of text and actions.
- [Empty](https://ui.ily2a.net/docs/components/empty): What a list shows when there's nothing in it yet.
- [Table](https://ui.ily2a.net/docs/components/table): Lines things up in columns: a header, the rows, and a total when there is one.
- [Code block](https://ui.ily2a.net/docs/components/code-block): Code, a command or a tool's result, with a title and a copy button.
- [Separator](https://ui.ily2a.net/docs/components/separator): A hairline between two groups.
- [Scroll area](https://ui.ily2a.net/docs/components/scroll-area): A region that scrolls, with a thumb in your theme.
- [Badge](https://ui.ily2a.net/docs/components/badge): A status or a tag, with a dot that says it's live.
- [Avatar](https://ui.ily2a.net/docs/components/avatar): A row that steps aside for the one you point at.
- [Accordion](https://ui.ily2a.net/docs/components/accordion): Opens to the height of what's inside.
- [Collapsible](https://ui.ily2a.net/docs/components/collapsible): One panel that opens and closes to the height of what's in it.
- [Steps](https://ui.ily2a.net/docs/components/steps): Numbered steps, joined by a line that fills as each one is done.
- [Timeline](https://ui.ily2a.net/docs/components/timeline): What happened and when, down or across: an order on its way, a changelog, a CV.
- [Carousel](https://ui.ily2a.net/docs/components/carousel): A marker that follows your finger.
- [Image zoom](https://ui.ily2a.net/docs/components/image-zoom): A picture that opens to the whole screen from where it sits.
- [Kbd](https://ui.ily2a.net/docs/components/kbd): Keys that go down when you press the real ones.
- [Middle truncate](https://ui.ily2a.net/docs/components/middle-truncate): Keeps both ends of a long name: invoice-2026…final.pdf.
- [Device frame](https://ui.ily2a.net/docs/components/device-frame): A live screen in a phone or a browser window.

### Chat

- [Conversation](https://ui.ily2a.net/docs/components/conversation): Follows the answer as it's written, and lets go when you scroll up.
- [Message](https://ui.ily2a.net/docs/components/message): An answer that comes in evenly, behind a small light.
- [Marker](https://ui.ily2a.net/docs/components/marker): A quiet line between messages, for a date or a short note.
- [Prompt input](https://ui.ily2a.net/docs/components/prompt-input): Grows, takes files, and its arrow turns into a stop.
- [Attachment](https://ui.ily2a.net/docs/components/attachment): A file, with a ring that fills and ends as a tick.
- [Trace](https://ui.ily2a.net/docs/components/trace): The steps before the answer, folded into one line.
- [Questionnaire](https://ui.ily2a.net/docs/components/questionnaire): The assistant asks, you tap, the light moves on.

### Showpieces

- [Backgrounds](https://ui.ily2a.net/docs/components/background): Nine WebGL scenes for behind a hero, in your colours: door, fold, black hole, signal, gallery, wall, event horizon, beams and city.
- [Text reveal](https://ui.ily2a.net/docs/components/text-reveal): A heading that comes in behind a small light.
- [Smooth cursor](https://ui.ily2a.net/docs/components/smooth-cursor): Opens into a label over what you name.
- [Password page](https://ui.ily2a.net/docs/components/password-page): A lock that shakes when it's wrong and ticks when it's right.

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
npm run registry:build  # writes public/r/<name>.json from registry.json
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
