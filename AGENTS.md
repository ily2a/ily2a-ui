# ily2a/ui

A public React component library built from ily2a.net's components, served at `ui.ily2a.net`. People install components through a shadcn registry: `npx shadcn add https://ui.ily2a.net/r/<name>.json` copies the source into their project. MIT.

Components are copied from the portfolio (`C:\Users\ily\Desktop\ily2a-net`) and reworked, never linked live. The portfolio stays untouched. The internal design file is `ily2a-net/ily2a-ui.pen`.

**The look is written down in the portfolio's `design.md`**: glass, spacing, motion, component states and sizes, accessibility, voice and copy. It's on GitHub, https://github.com/ily2a/ily2a-net/blob/main/design.md, for anyone with only this repo; on the owner's computer, read `C:\Users\ily\Desktop\ily2a-net\design.md`, which can be ahead of GitHub. Read the part you need before you design or restyle anything here; link to it, don't copy it into this repo. Where the two disagree, this file wins, mostly on code: `motion` here (`m` there), shadcn's colour names, Tailwind's default type sizes in components, no viewport breakpoints in components.

Namespace: `@ily2a` (`"registries": { "@ily2a": "https://ui.ily2a.net/r/{name}.json" }` in an app's components.json → `npx shadcn add @ily2a/<name>`). Submit it to shadcn's registry directory at launch. No custom CLI, no npm package.

## Test an install

Test in a **throwaway** stock app, never kept on the Desktop (the owner deleted the old one): in a temp/scratch folder, `npx create-next-app@latest <dir> --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes`, then `npx shadcn@latest init --defaults --yes` (stock shadcn 4: `base-nova` style, Base UI, default theme, not ours). In its components.json add `"registries": { "@ily2a": "http://localhost:3100/r/{name}.json" }` and set its dev script to `next dev -p 3101`. Run `npm run registry:build` and `npm run dev` here, then in the test app `npx shadcn add @ily2a/<name>` and build or run it. A component passes when it installs with no manual fixes, builds, animates, and follows the test app's theme. Change `--primary` there to check. Delete the test app afterwards.

`npm run test:install` (`scripts/install-test.mjs`, in CI on every push) does the install part for every item at once: a stock app in a temp folder, every item added, a page that imports each file, `next build` and the app's own lint, then the folder is deleted (`KEEP=1` keeps it). It can't see the look or the motion, so a new item still gets tried by hand.

Ports: this repo runs on **3100**, the test app on **3101**. 3000 belongs to the portfolio: never stop it. On Windows a stopped `next dev` can stay alive; check the port's process command line before killing anything.

The whole pipeline (registry JSON, `@ily2a` namespace, dependency install, `@/lib/utils` rewrite, Motion + UI SDK in a stock app) was proven with a throwaway item on 2026-12-09.

**This site is built with the library's own components.** Before writing a control's markup in `src/app` or `src/components`, look in `src/registry`: a hand-written lookalike misses the motion and the states (the docs' Web / SwiftUI switch was one, without the sliding thumb, until 2026-12-24). Tabs that are pages take links, UI SDK's Route Tabs.

## Rules for library components (`src/registry/**`)

- **`motion`, not `m`.** Import `motion` from `motion/react`. The portfolio's `m` only animates inside its LazyMotion provider, which other apps don't have. ESLint blocks `m` here.
- **shadcn colour variables only:** `bg-primary`, `text-muted-foreground`, `border-border`, `ring-ring`, `var(--primary)`… so a component takes the installing app's theme. No hex, `rgb()` or `oklch()` in a component: `src/__tests__/registry.test.ts` fails on them. Radius through `rounded-md/lg/xl` (they follow `--radius`).
- **ily2a roles shadcn has no name for** (`glass-bg`, `field`, `spotlight`, `close-button-hover`…) go in the item's `cssVars` (`light`/`dark`), with a default built from the contract (`color-mix(in oklab, var(--primary) 13%, transparent)`; `transparent` is fine here, only Motion can't animate it), so they work in any app. The docs site already sets them to the portfolio's values.
- **No viewport breakpoints** (`md:`, `lg:`) in a component: an app's breakpoints aren't ours (the docs site uses the portfolio's, with `sm`/`2xl` off). Use container queries (`@container`, `@md:`).
- **Type from Tailwind's default scale** (`text-base`, `font-bold`…), or an arbitrary value where the portfolio's is off it (`tracking-[-0.01em]`, `leading-[1.2]`). The docs site's type steps (`text-16`, `leading-130`) and classes (`.btn-label`) don't exist in other apps.
- **Extension colours by variable,** `bg-(--surface-blur)` or `var(--close-button)`, not `bg-surface-blur`: the item's `cssVars` land in the app's `:root`, and nothing promises a `--color-*` alias for them in its `@theme`.
- **`data-[selected]:`, not `data-selected:`** (same for `open`, `closed`, `checked`, `unchecked`, `active`, `disabled`, `horizontal`, `vertical`). `shadcn/tailwind.css` redefines those names in every app it sets up, and its `data-selected` only matches `="true"`, while UI SDK writes an empty attribute: the style works here and silently dies there (found in a stock app 2026-12-15; the registry test checks it).
- **A part reads a state from its own element, through a named group** (`group/arrow` on the button, `group-data-[open]/arrow:` inside), never `in-data-[open]:`. `in-*` matches any ancestor, and a Dialog or panel around the item is open too: a Combobox's arrow turned inside an open Dialog (2026-12-22; the registry test checks it).
- **A hover colour over a CSS base goes in CSS, not `whileHover`.** Motion returns to the colour it read when the hover began, so a theme change mid-hover leaves the old theme's colour inline. `whileHover` is fine when `animate` names the base as a `var()`.
- **`size` is the height:** `sm` 36px, `default` 44px (the portfolio's), `lg` 56px (a text field's), as on Button and Search bar. The width is the content's or the container's, through `className`. A new Button variant needs all its states (hover, pressed, focus, disabled, loading) and a row in the docs' grid (`src/app/docs/components/button/states.tsx`).
- **Fields with the floating label** (Input, Textarea, Select) share `FloatingField` and `FIELD_CONTROL` from the `input` item.
- **A field that locks while something sends is `readOnly`, not `disabled`:** disabling it drops the focus of whoever pressed Enter in it. The button beside it takes `focusableWhenDisabled`.
- **A line that appears later (sent, failed, copied) goes in a `role="status"` that's in the page from the start,** empty. Screen readers can miss one that arrives with its words. Keep buttons out of it: they'd be read out too.
- **A part wrapped in another (a Toggle in a Tooltip) takes the outer one's `data-slot`,** so never find it by its own: the toggle thumb looks for `aria-pressed`.
- **A thumb that slides under the current one** is `SlidingThumb`, from the `toggle` item (Pagination, Calendar and Sidebar use it; `className` sets its fill). Tabs has its own, which UI SDK measures.
- **A choice that moves on by itself** (a Questionnaire's tap) does it only for `source` mouse, touch or pen. With the arrow keys each step picks, so from the keyboard it waits for Enter. And nothing is sent by a tap: the last step has a button.
- **Closing a Combobox's list empties its text,** with the reason it closed as the reason (there are ten or so). To keep the text, as Tag input does, let only the changes that are about the text through, never a list of closings to stop. A list you close yourself, through `open`, does it too, and UI SDK won't tell you when people leave, so close it on blur. Test a text field one letter at a time: whole words set at once hid this.
- **The Date picker's popup is the Calendar's `CalendarMonths`.** Change how days look there, and both follow.
- **The Color picker's hue rail is the one place with fixed colours** (`red`, `yellow`, `lime`…): it's the spectrum, not the theme. UI SDK's own hue rail takes the colour's strength, so it's all black on black. Its thumbs are focused from code, which the browser shows as keyboard focus after a drag too, so `data-pressed` tells the two apart.
- **The chat set** (Conversation, Message, Prompt input, Attachment, Trace, Questionnaire) shares one light: `bg-primary` with a `--brand-glow-strong` halo, breathing on `chat-light` while it thinks, still in a Questionnaire, where it waits for you. It's written in `message`, `trace` and `questionnaire`, so change all three. A Message is `aria-live="off"` and reads its whole answer once, with `announce`, when it ends: the log would read every few words. No Markdown renderer and no AI package in an item; the docs' demo is scripted (`src/components/demos/chat-script.ts`).
- **A UI SDK part keeps `data-slot` for itself,** so a `data-slot` you pass it never lands. Mark it with an attribute of your own, like the Trace's `data-trace`.
- **`render={<a href="…" />}`** is UI SDK's link idiom; jsx-a11y can't see that the children fill it. On this site, disable `anchor-has-content` on that line with the reason; in an item, turn it off for the file in `eslint.config.ts`.
- **An item's `eslint-disable` comment names only rules a new Next.js app turns on,** or it shows as unused in the user's editor. For any other rule, turn it off for the file in `eslint.config.ts`, with the reason. The registry test checks.
- **Never `transparent` in Motion values.** Motion can't animate the keyword; use `var(--color-clear)` (or `rgba(0,0,0,0)` written in the app's CSS), and animate `backgroundColor`, not `background`.
- **Reduced motion changes the `transition`, never `initial` or the resting `animate`.** The server can't know about it, so a first render that differs gives a hydration warning. `reduced-motion-hydration.test.tsx` checks this; add a component there when it uses `useReducedMotion`.
- **Motion follows design.md › Motion › Rules** (taken from transitions.dev on 2026-12-21, with our exceptions), in the items and on this site. Here they're code: a spinner shows through `useShowSpinner` from the `spinner` item (after 300ms, for at least 500ms), and an item that runs the work itself waits for `holdSpinner` before its result (OTP input, File upload, Contact form); a popup closes on `data-ending-style:duration-150` against 200 in; no press goes under `scale-95`, and the Button presses on Space as Motion does on Enter; Progress slides a full-width fill by `--progress-value`, never a width. The registry test checks the presses and the closing.
- **Never read the time while rendering,** or let UI SDK do it (its calendars read today when nothing is picked). Next.js won't prerender such a component in a new app, where `cacheComponents` is on, and a static page keeps the day it was built. Use `useToday` from the `calendar` item, and install-test a new item with its fewest props.
- **High Contrast keeps every focus and every state.** Windows' forced colours drop shadows, so a `ring-*` focus vanishes there: put `<variant>:outline-hidden` beside it (a see-through outline the system paints), plus `<variant>:forced-colors:-outline-offset-2` when the ring is inset. Never `outline-none` with a focus outline on the same element: it sets the style that outline needs to none, so it never shows. A state that's only a fill (a picked day, tab, page or preset, a pressed toggle, a switch, a slider's fill) takes the system's colours under `forced-colors:`: `bg-[Highlight]` and `text-[HighlightText]`, with `forced-color-adjust-none` on that state only, or Chrome paints the text's backplate over the fill. A menu's highlighted row shows by its outline, and colour swatches keep their colours with `forced-color-adjust-none`. An SVG keeps its own colours there, so an edge drawn in one takes `forced-colors:stroke-[CanvasText]!` (Input's outline). A current item shown only by its colour gets a `Highlight` bar on `after:`, with `forced-color-adjust-none` on the bar alone, since Chrome repaints a border in `Highlight` as a link's colour (Floating nav). The registry test checks the rings and `outline-none`; check the rest with Playwright's `forcedColors: 'active'`.
- **No bundled font.** Components inherit `font-sans`. Only the docs site loads Satoshi.
- **Icons:** Hugeicons (the owner's licensed set), inlined as SVG, 1.5 stroke, round caps. No icon package in a registry item, and none in this repo's `package.json` either: CI and Vercel have no license key. Hugeicons Pro (all 11 styles) lives in the gitignored `.icons/` folder, with its own `package.json` and an `.npmrc` that reads `HUGEICONS_LICENSE_KEY` from the user environment. Copy paths from `.icons/node_modules/@hugeicons-pro/core-stroke-rounded` (the portfolio's style), except arrows and chevrons (`arrow-*`), which come from `core-stroke-standard`: its heads are straight, like our other icons, where the rounded ones curve (the owner's call, 2026-12-22). On a fresh clone, recreate the folder from Hugeicons' React Pro docs.
- **Behaviour comes from UI SDK** (below). Style it with Tailwind. **Animate with the lightest thing that does the job:** Tailwind transitions for popups (UI SDK marks them `data-starting-style` and `data-ending-style`), hovers and simple slides; CSS keyframes for loading loops and for timers UI SDK runs (`--carousel-interval`); Motion, through `render={<motion.button … />}`, for springs, drags and drawn icons. All of it respects reduced motion.
- Every npm package a component imports goes in its item's `dependencies` in `registry.json`, or `shadcn add` won't install it. The registry test checks this. Write versions (`motion@^15.0.2`, `@ui-sdk/react@0.1.0-beta.26`); npm saves them in the user's app with a caret either way.
- **An item built on another item** (copy-button on button) imports it as `@/components/ily2a/<name>`, the path it has in the user's app, and lists `"registryDependencies": ["@ily2a/<name>"]` so `shadcn add` brings it along (tested 2026-12-15). Here that path is a one-line re-export in `src/components/ily2a/<name>.ts`. Files of the same item import each other relatively (`./github-activity`).
- **A popup that can sit inside a sentence** (a hover card on a link) renders its content as a `span` (`render={<span />}`): UI SDK renders it in place, and a `div` inside the sentence's `<p>` is invalid HTML.
- **Backgrounds: only shaders written here.** The portfolio's first WebGL backgrounds came from React Bits, whose licence (MIT + Commons Clause) allows them in a site but not in a component library; the ones it has now were written here or there. Check the licence of anything that started elsewhere before it becomes an item.
- **A `*-background` item** is a fragment shader and a `place` function on the `scene` item, which holds the canvas, the shared GLSL (`scene-glsl.ts`), the pointer and the resting; no npm package. A shader writes no colour of its own: it mixes `uInk` to `uLight`, read from `--scene-1` to `--scene-7` (the portfolio's `hero-door-1…7`). Put a big constant array in `uniforms`, not in the shader (slow on Windows), and aim for 7 ms a frame at 1440×900 on built-in graphics. Watch the first visit too: Windows copies a function wherever it's called and unrolls loops, so find in the loop and paint after it, and call the heavy function once (Gallery took 3.3 s to compile before that; aim for 1 s, with the browser's shader cache out of the way). `/heroes` shows them at full size.
- **`cn` only from `@/lib/utils`,** never `clsx` or `tailwind-merge` directly. shadcn rewrites the path to the app's own utils, which new shadcn apps build on shadcn's `cn` package and older ones on clsx + tailwind-merge.

## Add a component

1. Source in `src/registry/<name>/<name>.tsx` (more files in the same folder if needed). Import `cn` from `@/lib/utils`. Plain names (`button`, `input`), plain exports (`Button`).
2. Add an item to `registry.json`: `name`, `type` (`registry:ui` for a component), `title`, `description`, `dependencies`, `files` (`{ "path": "src/registry/<name>/<name>.tsx", "type": "registry:ui", "target": "components/ily2a/<name>.tsx" }`). The `target` installs our components in their own folder (`src/components/ily2a/` in a src app, tested 2026-12-15), so `@ily2a/button` sits beside the app's own shadcn `components/ui/button.tsx` instead of offering to overwrite it, which would break the app's components that import it. Users import `@/components/ily2a/<name>`. Its `docs` is what `itemDocs` in `src/lib/agents.ts` writes (where to import it from, its page, and the CSS line for a popup); the agents test prints the line to paste.
3. `npm run registry:build` writes `public/r/<name>.json` (gitignored; `npm run build` regenerates it on every deploy).
4. `npm test` (registry rules), `npm run lint`, `npm run typecheck`.

`/llms.txt` (written by `src/lib/agents.ts`, with the prompts in the Agents tabs) is what the home hero's prompt sends coding agents to. It lists components from `registry.json` and finds their docs pages by title in `src/constants/docs.ts`, so a new item needs its title there. Change the setup steps there and on the Installation and Agents pages together. A component's main `Preview` takes `agents={<AgentPrompt … />}`; `ItemSection` does it for you.

Every docs page is also Markdown, for agents: `/docs/<page>.md` (a rewrite to `src/app/md`), `/llms-full.txt` for all of them, and the Copy page button beside each title. `src/lib/docs-markdown.ts` writes it from the page's own JSX: a new page goes in `src/lib/docs-pages.ts` (a test checks), and a new docs part that should read differently from its words, like a code block or a table, gets its case in `md()`.

`src/constants/changelog.ts` is the Changelog page. A change to an item that someone with a copy would notice gets its line there in the same commit. A breaking one (an export or prop removed or renamed, a new export another item imports, a dependency whose new version changes how a copy behaves) says what to edit in the older copy.

## Before you call it done

Don't wait to be asked. Before you say a task is finished, check it yourself and include what you checked.

- The rules above that the change touches, and the matching part of the portfolio's `design.md`. Where they disagree, this file wins. Name any behaviour that follows UI SDK instead of `design.md`.
- Docs, when a component was added or what people are told about it changed: its page (install, usage, props, accessibility, and the Agents tab, which `ItemPage` adds), `src/constants/docs.ts`, the home showcase, `src/components/docs/component-cards.tsx`, and `README.md`. The registry `title` has to match the nav title, or `/llms.txt` drops the page.
- `npm test`, `npm run lint`, and `npm run typecheck`. Drift runs inside `npm test`. A new colour name, or a raw value the portfolio doesn't have, gets reported in that same message.
- When markup or colours changed: `npm run build`, then `npm run a11y` (axe on the home page and every docs page; `CHROME_PATH` points it at a browser, as CI's Ubuntu has Chrome). A new colour role that carries text or a control's edge gets its pairs in `src/constants/__tests__/contrast.test.ts`: 4.5:1 for text, 3:1 for edges, focus rings and state fills. A pair under the bar is reported, never recoloured on the quiet.
- A new or changed item: its line in the changelog, and `npm run test:install` when its dependencies or imports changed.
- The portfolio and the Pencil file stay untouched. If the pen is now behind the library, say so.

## SwiftUI (`swift/`)

The library for iOS, as source people copy: `swift/Components`, listed in `swift/registry.json`. `npm run registry:build` writes its items to `public/r` beside the web's, before them, since both write a `registry.json` and the web's has to win. `swift/Playground` shows them to us, and nobody installs it. Minimum iOS 27. **It's tested on Grok's Mac, never on GitHub's** (the owner's call, 2026-12-24: GitHub's are slow). Our script runs there, on iOS 27: it builds the playground, uses every page in a simulator with `swift/UITests`, runs Apple's accessibility audit, and sends the results and the screenshots back on a branch. It's kept off `main`, on the branch `clip-check`: read `swift/kit/README.md` there first. `.github/workflows/swift.yml` does the same on GitHub's Macs, but only when someone starts it by hand, and our script takes its lists from there: a new test goes in a row of its matrix, or it never runs. `swift/install-test.sh` installs every item into an empty Xcode app with stock shadcn.

- **Each component has a SwiftUI page,** `src/app/docs/components/<page>/swiftui/page.tsx`, made of data for `SwiftPage`: its recording (`public/ios/<name>.mp4`, and its first frame as `.webp`), examples, options, what differs from the web, and accessibility. A new one goes in `SWIFT_PAGES` (`src/constants/swift.ts`) and `src/lib/docs-pages.ts`, and its card gets a `swiftNote` when the web's note isn't true on iOS. Two components can share a page through `more`. One with no web version goes in `SWIFT_ONLY` too, which lists it in the menu, the search, and the cards with SwiftUI on, and its page leaves `differences` out. Every sentence has to be true of the Swift file, not of the web's, and the description of what the recording shows, of the recording.
- **Every example on those pages has to build.** Compile them all in the playground before publishing: a typo there is a typo in someone's app.
- **Never name a type after one of Apple's** (`Button`, `Toggle`): in the app that copies it, ours would replace Apple's everywhere. Those are styles: `.buttonStyle(.ily2a(.glass))`, `.toggleStyle(.ily2a)`. Where a style can't do it, the name changes: `Ily2aSlider`, `Ily2aAlert`, `Ily2aCalendar`, `DateField`, `EventTimeline`.
- **Colours come from `Ily2aTheme`,** under shadcn's names. ily2a's own primary gets its exact shades; any other gets shades made from it. No `.black.opacity(…)` in a component: edges, shadows, and lines are roles of the theme, and that's where Increase Contrast makes them stronger, for every component at once.
- **An item's dependencies are full URLs** (`https://ui.ily2a.net/r/swift-theme.json`): an Xcode project has no `components.json`, and `@ily2a/…` needs one.
- **`nonisolated` on plain value types** (a theme, a `Shape`): a new Xcode project puts everything on the main actor, and the components have to build there and in Swift 6.
- **Type through `ily2aFont`,** which grows with the reader's text size. A row that can run out of room stacks (`ViewThatFits`).
- **The Dialog isn't Apple's sheet:** iOS floats that 8pt from the screen's edges, shrunk, with its own glass behind ours. The panel stands 20pt from the edges with 24 inside, and everything in it shares the same edges.
- **Icons are `Glyph("M…")`,** from the SVG path of the web's icon. No SF Symbols in a component. A Glyph is a `Shape`, so `trim` draws it on.
- **A result waits for its ring here too:** what a component sends or checks itself, once it has taken 300ms, ends no sooner than 800ms after it began (OTP input, File upload), so `showsSpinner` never flashes.
- **What loops runs on `TimelineView(.animation)`,** never `repeatForever`: the tests wait for the app to come to rest, and that never does.
- **`onDisappear` isn't the end of a page:** it also runs when another page covers it, in another tab, and when a List's row is scrolled away. Work it stops has to start again, as `.task` does, or go on, as a File upload's does.
- **In a language that reads from the right, SwiftUI turns round what it places, but not a finger.** A stack, an `offset`, a `position`, the anchor of a `scaleEffect`, and a `Shape` are turned by themselves, so never turn one with a minus sign, or with a flip, which mirrors the words in it too. A drag's distance and `frame(in: .global)` still count from the left. So what follows a finger, or places itself in points from the left (a slider, a chart, a panel, a list on its field), takes `.environment(\.layoutDirection, .leftToRight)`, and the words in it get the reader's direction back. A Glyph and a tick look the same both ways (`layoutDirectionBehavior` is `.fixed`): an arrow that points along the words takes `.flipsForRightToLeftLayoutDirection(true)`, on its icon alone. `src/lib/__tests__/swift.test.ts` checks these. Try a new component in one: `-AppleTextDirection YES -NSForceRightToLeftWritingDirection YES`.
- **A row that stands at a slide is sent there again, with a `ScrollViewReader`,** each time its own width or its content's changes (`onScrollGeometryChange`). `scrollPosition(id:)` ignores the value it starts with, and when the phone turns it stays at the same points, between two slides: a Carousel with `loop` opened on the wrong one (2026-12-25).
- **The room a `TextRenderer` asks for (`displayPadding`) pushes its lines aside:** by half of it when they're centred, by all of it on the right. Text reveal and Message draw them back. In Arabic, glyphs come as they stand, from the left, and a letter's dots are a glyph of their own, so put them in the order of their characters first.
- **What VoiceOver hears is a clear element over the control,** when the drawing is made of parts (a slider, a rating): `Color.clear.accessibilityElement()`, with the drawing hidden. It goes over the view that takes the drag, not inside it: a lone element there grows to the whole view. Hidden words inside a Button's label still reach the audit.
- **`accessibilityElement()` never goes on a `Button`:** VoiceOver finds two, one in the other. A label is enough. Words read through one (`Search the docs, running`) take `.isStaticText`, or they count as something to tap.
- **Two views in a `background(alignment:)` or an `overlay(alignment:)` go in a `ZStack` with that alignment:** without it they're centred on each other (the Trace's light sat 9pt under its step).
- **A closure that isn't a view goes last in an init,** after the `@ViewBuilder` ones. Swift gives an unnamed trailing closure to the first one that fits, so a Trace in a Message's braces landed in `onRetry`, and never showed. Of two that can both be left out, the one that braces should mean comes first (an Attachment's `onRemove`).
- **A style set outside a Popover doesn't reach what's in it,** since the panel stands on a cover of its own, as the Dialog does. Put `.toggleStyle` and the like on the parts inside, in the docs' examples too: the Popover's first recording had Apple's switches in it (2026-12-24).
- **A value that can still change goes into a cover as a `Binding`:** `fullScreenCover` builds its content from what the view knew as it opened, and a `State` that's only read in there can miss what comes a moment later. A Popover open from the start stood in the screen's corner, without its button's place (2026-12-24).
- **Change a TextEditor's text only once the keys rest** (150ms, a `Task` each `onChange` starts over). Apple's text view closes the app when its text gets shorter between two quick presses, and waiting for one press isn't enough (the Mention input, with delete held down, 2026-12-23). Find the places again in the text as it is by then, never in the one `onChange` hands you.
- **What passes by itself is slowed in the tests,** with the playground's `-pace` (`open("toast", ["-pace", "4"])`). A busy Mac can take ten seconds to look, and a toast is gone in five.
- **No backgrounds here:** they stay on the web (the owner's call, 2026-12-23). Their Metal versions are in the history, at `2a8fb01`.
- **A page in a NavigationStack takes `.aboveTabBar()`** under a FloatingTabBar: Apple's `safeAreaInset` doesn't reach through a NavigationStack (iOS 27, FB23732628).
- **A sideways drag is `SidewaysDrag`** (`swift-sideways-drag`): it leaves up and down to the page. A panel that opens against something is `anchoredPanel` (`swift-anchored-panel`).
- **A drag in something that scrolls is UIKit's long press** (`UIGestureRecognizerRepresentable`, as in Sortable list): a swipe before its time stays the scroll view's, where SwiftUI's own drag takes it.
- **It does what the web's does, but for these, on purpose:** a press where the web hovers; swipes and VoiceOver's actions for keys; a Textarea that grows with no grip; a crop frame that stays while the photo moves; dates picked, not typed; one month at a time; no drop or paste of files in the Prompt input or File upload; no control of your own in an Attachment. Anything else missing is a gap: say so in the docs or build it.
- **Look at the screenshots before calling a change done.** The dialog's margins measured right while a second box showed behind it.

## Design tokens

The docs site's theme is the part of the portfolio's design system it uses, same values and names: `src/app/globals.css` (colours, radius, blur, z-index, type, breakpoints). `src/constants/tokens.ts` mirrors `--background` for Next.js metadata. Motion timings live in each component, since it's copied into other apps. Three layers: primitives (first `:root`), colour roles pointing at one primitive each (second `:root`, shadcn's contract first), and `@theme inline` exposing each role as `--color-<role>: var(--<role>)` plus the other roles and scales. The portfolio uses the same colour names since 2026-12-16 (`card`, `foreground`, `primary`, `scene-1…7`…), as `--color-<role>` in its one `@theme` block. The Pencil file has them too since 2026-12-22. `src/constants/__tests__/design-tokens.test.ts` and `tokens.test.ts` enforce it.

The portfolio is the source. Copy a token or type class from it when something here needs it, not before, and when one that's here changes there, copy the change. shadcn's whole colour contract stays, used or not. `--scene-2` to `--scene-6` look unused but `scene.tsx` reads them by number. `drift.test.ts` (in `npm test`, or alone with `npm run drift`) compares the two projects' tokens and type classes when both folders are on this computer. When it fails, ask which side is right, then change the other or list the difference in the test.

**Drift or new usage?** They're different things, so name them right when you report one:
- **Drift** is the same name with two values, one in each project. It's a mistake: ask which side is right.
- **A new usage** is a name only the library has (`message`, `avatar`, `popover`), pointing at a value the portfolio already has (`amethyst-400-13`, `white-8`). It's fine: add it to `LIBRARY_ONLY` in the test. All of them were new usages on 2026-12-17. The portfolio needs the name only if it starts using that component.
- **A new raw value** (a hex or an opacity the portfolio doesn't have) is neither. Use one it has, or ask first, since it would have to go in the portfolio too.

## UI SDK

Before using ui-sdk, follow the ui-sdk skill if it's installed (`.claude/skills/ui-sdk`), and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

- Pinned at `0.1.0-beta.26` (beta). Bump on purpose, reading the docs for the new version.
- `globals.css` imports `@ui-sdk/core/layer.css` first, above Tailwind, so our styles win over its few defaults. We don't use its `web.css` look.
- Import each component from its own entry: `@ui-sdk/react/dialog`. There is no root import.
- **Popup components (dialog, popover, menu, tooltip, drawer…) need `layer.css` above `@import "tailwindcss"` in the user's app.** Layers rank by first declaration; declared after Tailwind, the `ui-sdk` layer outranks Tailwind's utilities and its runtime resets beat classes like `p-4` and `border` on popup content. Stock shadcn apps don't import it. Give such items `"css": { "@import \"@ui-sdk/core/layer.css\"": {} }` (shadcn adds the import, but after Tailwind: tested 2026-12-09), and their docs page tells users to move that line to the top. Non-popup components don't need it.
- Popups and dialogs open in the browser's top layer by default, above any `fixed` element with a high z-index (like the portfolio's SmoothCursor). Use `inline` when that matters.
- Its modules already include `"use client"`, so server pages can render them directly.

## Motion 15

This repo and the portfolio both run Motion 15. Coming from 14, watch for:
- `AnimatePresence` makes exiting elements `inert`, so tests can't click or find them mid-exit.
- SVG values (`cx`, `r`, `fill`, `strokeWidth`) are written as inline styles, so a stylesheet can't override an animated one.
- `layout`, `layoutId` and `drag` load on demand: tests using them need `await preloadFeatures()` from `motion/react` in `beforeAll`.
- `pathSpacing` defaults to `1 - pathLength`; set `pathSpacing: 1` for the old behaviour.

## Tooling

- Node 26, npm. TypeScript runs twice on purpose: `npm run typecheck` uses TS7 native (`@typescript/native`); `typescript` is the TS6 API shim that typescript-eslint and `next build` need. Don't merge the two aliases.
- ESLint 10. Three plugins (react, import, jsx-a11y) still say they stop at 9, so `overrides` in `package.json` puts them on 10: keep it until they catch up.
- Tests: Vitest, `src/**/__tests__/**/*.test.{ts,tsx}`, Node by default; add `// @vitest-environment jsdom` for component tests. On Windows, run them from an uppercase `C:\` path (PowerShell does this itself); a lowercase `c:` cwd makes Vitest fail with "failed to find the runner".

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
