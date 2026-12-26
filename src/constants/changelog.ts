// What changed in the registry items, newest first, for people who have copies of them.
// A change to an item gets its line here in the same commit. A breaking one says what to edit.
// `code` in backticks shows as code, on the page and in its Markdown.

export interface Breaking {
  /** What changed. */
  change: string
  /** What to edit in an app that has the older copy. */
  edit: string
}

export interface Release {
  /** The day it went live, yyyy-mm-dd. */
  date: string
  breaking?: Breaking[]
  added?: string[]
  changed?: string[]
  fixed?: string[]
}

export const CHANGELOG: Release[] = [
  {
    date: "2026-12-26",
    breaking: [
      {
        change: "SwiftUI: the new Diff stands in the Code block's box, `CodePanel`, a new part of `CodeBlock.swift`. The Code block looks and works as it did.",
        edit: "Nothing breaks until you add the Diff. Then add `swift-code-block` again too, with `--overwrite`. If you changed yours, copy `CodePanel` and `codeLines` over from the new one instead.",
      },
    ],
    added: [
      "Compare: two pictures of the same thing, and a line you drag between them, or move with the keys. It came to SwiftUI first, like the four below.",
      "Hold to confirm: a button that fills while you hold it, for what can't be undone. Screen readers and voices can't hold, so they press twice.",
      "Activity grid: days as squares, brighter the more was done. The arrow keys go through them a day or a week at a time.",
      "Card stack: cards in a pile. Drag the top one away, or press a button, and the next comes up.",
      "Voice input: speak, and it's written down. It uses the browser's own speech recognition, or a service of yours.",
      "SwiftUI, 3 more: Approval, Diff, and Sources. Nothing hovers on a phone, so a tap on a source's number opens the preview, with the link to its page in it.",
    ],
    changed: [
      "SwiftUI: Message takes `words`, to draw an answer your way, like the new `CitedText`. The light stays under them until the last one.",
    ],
    fixed: [
      "Password page: the field locks while the password is checked, and keeps the focus. It stayed open, so the caret and the keys still acted as if you could type.",
      "Input, Combobox, Autocomplete, Search bar, Tag input, Toast, File upload, Attachment, Alert, Number input, Trace, Table of contents, Textarea, and Sortable list: a hover colour waits for a mouse or a trackpad. After a tap on a touch screen, it could stick.",
      "SwiftUI: Increase Contrast strengthens `shadow` and `onPictureEdge` in `Theme.swift`. If you changed your Theme, copy those two over, or add `swift-theme` again with `--overwrite`.",
      "Button: in Windows High Contrast, CTA and sweep get a plain background when they stand on a picture.",
      "Message and Questionnaire: from the keyboard, a ring shows where the focus went after Try again, and after Send. It was on the message, or on the card, but nothing showed it.",
      "GitHub link: in a light theme, a busy day is darker than a quiet one. It was nearly white. If you have it, change `--contribution-1` to `--contribution-4` in your CSS to the new ones in its `cssVars`: adding it again doesn't replace a variable you already have.",
      "SwiftUI: Apple's accessibility audit no longer takes a Code block with one line for a button that's too small.",
    ],
  },
  {
    date: "2026-12-25",
    added: [
      "Approval: an assistant asks before it acts, and you allow it once, always, or not at all. It never takes the focus, and folds into your answer.",
      "Diff: what changed in a file, from its two versions or a git patch, down to the words. The lines that stayed the same fold.",
      "Sources: numbers in an answer that preview their page, and the whole list folded under it. `CitedText` turns the [1] a model writes into a link.",
    ],
    fixed: [
      "Button: in Windows High Contrast, the filled looks have an edge. The system drops their fill, so they looked like plain text. Everything built on it, like the Contact button, gets this with the same file.",
      "Chart, on the web and in SwiftUI: a donut's tooltip stays off its total. Where there was no room beside it, as on a phone, it covered some of it. Now it goes above or below.",
      "OTP input, on the web and in SwiftUI: a code reads from left to right in every language. In Arabic or Hebrew, its boxes ran from the right.",
      "SwiftUI: a Carousel with `loop` opens on its first slide, where it opened on a later one. And every Carousel keeps its slide when the phone turns.",
      "SwiftUI: Text reveal drew centred words 16 points past their place, and words on the right 32. In Arabic and Hebrew that was every line, and Message did it too. Both are fixed, and those letters come in the order they're read.",
      "SwiftUI: on a phone on its side, the Date picker's calendar scrolls. Its shortcuts were past the edge of the screen. The fix is in `AnchoredPanel.swift`, so add `swift-anchored-panel` again, with `--overwrite`. Popover, Dropdown menu, Time input, and Color picker get it with the same file.",
      "SwiftUI, in a language that reads from the right: Select's list opens on its field, and Image zoom's picture grows from where it was. Both could be off to the other side.",
      "SwiftUI, in a language that reads from the right: a Toast, a card of the Card stack, an Item's row, a zoomed picture, and the photo in the Image cropper go where your finger goes, not the other way. The cropper saves what it shows, too.",
      "SwiftUI, in a language that reads from the right: Progress and Hold to confirm fill from the right, the Activity grid opens on the latest week, and Time input's hours stand left of its minutes.",
      "SwiftUI, in a language that reads from the right: ticks and icons aren't mirrored any more. For the icons, add `swift-glyph` again, with `--overwrite`.",
    ],
  },
  {
    date: "2026-12-24",
    breaking: [
      {
        change:
          "SwiftUI: glass and the wheels of the Calendar and Time input follow your theme's background, not the phone's light or dark setting. A dark theme's words were hard to read on a phone in light mode. Button, Dialog, Alert dialog, Tab bar, Image zoom, Prompt input, Voice input, Calendar, and Time input use a new part of `Theme.swift` for it.",
        edit: "Nothing breaks until you add or update one of those. Then add `swift-theme` again too, with `--overwrite`. If you changed your Theme, copy `followsIly2aTheme` and `ThemeScheme` over from the new one instead.",
      },
      {
        change:
          "SwiftUI: a swipe that starts on a Slider, a Rating, or the Color picker's hue scrolls the page, where it could change the value. They use a new part of `SidewaysDrag.swift`.",
        edit: "If you have `SidewaysDrag.swift` from Compare, Card stack, or Item, add `swift-sideways-drag` again with `--overwrite` when you update any of those three.",
      },
      {
        change: "SwiftUI: `Theme.swift` has the colours of a chart, `chartColors` and `chart`, which the new Chart uses.",
        edit: "Nothing breaks until you add the Chart. Then add `swift-theme` again too, with `--overwrite`, or copy the two over if you changed yours.",
      },
    ],
    added: [
      "SwiftUI: 45 of the components for iPhone and iPad, for iOS 27 and up. They install with the same shadcn CLI, by address, like `npx shadcn@latest add https://ui.ily2a.net/r/swift-button.json`. Pick SwiftUI at the top of the docs' menu to see them. Nothing changes in the React ones.",
      "SwiftUI, 14 more: Tab bar, Dropdown menu, Hold to confirm, Pull to refresh, Time input, Item, Empty, Voice input, Compare, Card stack, Meter, Marker, Color picker, and Activity grid. Seven have no web version.",
      "SwiftUI, 3 more: Popover, File upload, and Chart, which is drawn by Apple's Swift Charts.",
    ],
    changed: [
      "SwiftUI: the Date picker's panel moved to a file of its own, `AnchoredPanel.swift`, which the Dropdown menu, Time input, and Color picker share. An older copy keeps working. Add it again and the file comes with it.",
      "SwiftUI: a panel from `AnchoredPanel.swift` can be open from the start, as the new Popover is when its `isOpen` begins as true. Take the new file when you add the Popover. The others work with either one.",
      "SwiftUI: `Theme.swift` has three new colours, `onPicture`, `onPictureEdge`, and `onPictureText`, which Compare and the Color picker use. If you added your Theme before today's 14, add `swift-theme` again with `--overwrite`, or copy the three over if you changed yours.",
    ],
    fixed: [
      "SwiftUI: Voice input stops and keeps your words when a call comes in, and carries on when headphones come or go. It could stay on “Listening…”.",
      "SwiftUI: in the Dropdown menu, items that unfold under one with an icon line up with its words.",
    ],
  },
  {
    date: "2026-12-23",
    added: [
      "Sortable list: a list you put in order, by dragging an item or with the keyboard. The others glide out of its way, and screen readers hear each step.",
      "Virtual list: a list of any length that renders only the rows in view. Rows can be any height, Find in page can reach every one, and it can load more at the end.",
    ],
    changed: [
      "Chart draws pies and donuts too, with `type=\"pie\"` or `type=\"donut\"`: each row is a slice, and its share shows in the tooltip, in what screen readers hear, and in the table. Nothing in an older copy needs editing; add it again to get them.",
    ],
  },
  {
    date: "2026-12-22",
    breaking: [
      {
        change:
          "Code input is now OTP input, the name UI SDK and most libraries give it: `@ily2a/otp-input`, `OTPInput`, and `OTPInputProps`. It installs as `otp-input.tsx`, so the old file stays as it is.",
        edit: "Nothing breaks: your old copy keeps working. To move over, add `@ily2a/otp-input`, change `@/components/ily2a/code-input` to `@/components/ily2a/otp-input` and `CodeInput` to `OTPInput` in your imports, then delete `code-input.tsx`.",
      },
      {
        change:
          "Spinner has two new exports, `useShowSpinner` and `holdSpinner`. Button, Booking button, Attachment, OTP input, File upload, Image cropper, and Contact form import them.",
        edit: "If your Spinner is from before 22 December, add it again when you add or update any of those: `npx shadcn@latest add @ily2a/spinner --overwrite`. If you changed your copy, copy the two functions over from the new one instead.",
      },
    ],
    added: [
      "Autocomplete: a text field that suggests as you type, and keeps what you typed when nothing matches.",
      "Native select: the browser's own select in the Input's field, so a phone opens its own picker.",
      "Fieldset: fields under one legend, with a row for two side by side. Turning it off turns every field in it off.",
      "Toolbar: buttons, links, toggles, and menus in one bar, with one tab stop.",
      "Menubar: an app's menus in a row, with a thumb that slides under the open one.",
      "Resizable: panels with a line between them that you drag, or move with the arrow keys.",
      "Data table: the Table with columns that sort, a search, boxes to pick rows, and pages.",
      "Chart: line, area, and bar charts in your theme's `--chart-1` to `--chart-5`, drawn in when you scroll to them, with no chart package.",
      "Navigation menu: a site's main links in a bar, with panels that slide from one to the next.",
      "Code block: code, a command, or a tool's result, with a title and a copy button.",
      "Image zoom: a picture that opens to the whole screen from where it sits.",
      "Steps: numbered steps joined by a line, down the page or across it, for a guide or a flow you go through. Its Stepper makes each step a button you move between, with a panel for each and Back and Next.",
      "Item: a row with a picture, a title, a line of text, and actions.",
      "Shimmer: a light that sweeps across a line while the work it names goes on.",
      "Middle truncate: keeps both ends of a long name, like invoice-2026…final.pdf.",
      "Meter: a reading within a range, like storage used, in your destructive colour when it's nearly full.",
      "Timeline: what happened and when, down or across.",
      "Sidebar: an app's links beside the page. It closes to its icons, a thumb slides to the page you're on, and in a narrow layout it's a drawer.",
      "File tree: folders and files from a list of paths, with links if you want them.",
      "Time input: a field you type a time in, a part at a time, on the clock of the reader's language.",
      "Mention input: a text field where @, /, or any character you choose brings up suggestions at the caret, and a pick lands as a chip.",
      "Waterfall: steps as bars on one time axis, with the steps each one started under it, like an agent's run or a page's requests.",
      "Separator: a hairline between two groups.",
      "Scroll area: a region that scrolls, with a thumb in your theme.",
      "Spinner: `useShowSpinner` shows a spinner only once the work has taken 300ms, then keeps it at least 500ms, so it never flashes. `holdSpinner` holds the result of work you start yourself until then.",
      "Every item's entry in the registry has a `docs` line: where to import it from, its docs page and, for a popup, the CSS line to move. shadcn prints it once it has added the item.",
      "Every docs page comes as Markdown: add `.md` to its address. The Copy page button copies it, and `/llms-full.txt` has every page in one file.",
    ],
    changed: [
      "Popups close quicker than they open.",
      "No press goes under 95%, and the Button presses on Space as it does on Enter.",
      "Progress eases forward and jumps back on a reset.",
      "In a list, the last item starts within 300ms. Typed digits in the OTP input no longer pop in.",
      "Items install UI SDK `0.1.0-beta.26`. Nothing in an older copy needs editing.",
      "Attachment and File upload cut a long file name in the middle, so its end and its extension stay. They bring Middle truncate along.",
      "The close buttons of Dialog, Drawer, Sidebar, and Image zoom, and the Data table's sort buttons, change colour at once on hover, like the other icon buttons. Their press still eases.",
      "Arrows and chevrons have straight sides, like the other icons: Accordion, Back to top, Breadcrumb, Calendar and Date picker, Carousel, Collapsible, Combobox, Conversation, Data table, Dropdown menu, File tree, Native select, Navigation menu, Pagination, Prompt input, Select, and Trace. Nothing in an older copy needs editing.",
    ],
    fixed: [
      "Screen readers hear a pause between a Tooltip's words and its shortcut, where the two ran together.",
      "Windows High Contrast: every focus ring shows, and so does every state that was only a fill: the picked day, tab, page and preset, a pressed toggle, the switch, the slider, the radio's dot, the progress bar, the carousel's dots, the OTP input's caret, and the colour picker's colours. Menus mark the highlighted row with an outline. Input, Textarea, and Select keep their edge and show their focus, and the Floating nav marks the current item with a bar.",
      "The Calendar's days, the Date picker's presets, the Carousel, and the Context menu's area show their focus outline. An `outline-none` beside it hid it.",
      "A disabled Slider says so for the whole group, so screen readers hear all of it as off.",
      "Hover card closes when the page scrolls or the window changes size.",
      "A Table too wide for its frame becomes a tab stop, by its name, so the keyboard can scroll it.",
      "A long Breadcrumb wraps.",
      "Contact form locks its fields read-only, not disabled, says sent or failed in a line that's always in the page, and never puts a message in the address bar before its JavaScript loads.",
      "Empty reads out only its words.",
      "Button group, Input group, Breadcrumb, Collapsible, and Table work right to left.",
      "Text reveal keeps a full stop with its word.",
      "Firefox no longer empties a Textarea when dictation lands in it.",
      "The picked tab, page, and toggle, the rail of a Slider or a Progress bar, and the days inside a Calendar's range stand out from what's around them by 3:1, as WCAG asks. An older copy keeps its colours until you change `--switch-thumb`, `--slider-track`, and `--calendar-range` in your CSS: the Theming page has the new ones. The Color picker's checks keep their quiet colour, in a `--checkerboard` of their own.",
      "Booking button, Conversation, Floating nav, Message, and Trace bring no lint warnings into your app. Their `eslint-disable` comments named rules a new Next.js app leaves off. In an older copy, delete those comments.",
      "With reduced motion on, the Floating nav's first render matches the server's, so React no longer warns that the page doesn't match. It still appears at once.",
      "Textarea in Windows High Contrast: no thick bars above and below the text. The space there is a see-through border, which High Contrast painted.",
      "A Combobox in an open Dialog, Drawer, or panel keeps its arrow down until its own list opens. It followed any open element around it.",
      "Breadcrumb, Floating nav, Navigation menu, Project card, and Table of contents stay lists for VoiceOver in Safari, which reads a list with no bullets as plain text unless it has `role=\"list\"`.",
    ],
  },
  {
    date: "2026-12-18",
    added: [
      "Eleven components: Hover card, Breadcrumb, Context menu, Drawer, Empty, Table, Button group, Input group, Collapsible, Marker, and Contact form.",
    ],
    changed: ["GitHub link is built on the Hover card, and brings it along."],
  },
  {
    date: "2026-12-17",
    breaking: [
      {
        change:
          "Items install UI SDK `0.1.0-beta.25`, which no longer keeps a field's hidden input beside it on its own. Checkbox, Radio group, Switch, and File upload now do it, so a failed required check still scrolls to the field.",
        edit: "If you added any of those four before 17 December, the next item you add moves your app to beta.25. Add them again, or add `relative` to the class of the `Field` in Checkbox, CheckboxGroup, Radio, and Switch, and of the `FileInput` in File upload.",
      },
    ],
    added: [
      "Tooltip, Popover, Alert dialog, Toggle, Badge, and Kbd.",
      "Progress, Alert, Avatar, and Pagination.",
      "Calendar, Date picker, and Carousel.",
      "A chat set: Conversation, Message, Prompt input, Attachment, and Trace.",
      "Questionnaire, Number input, and Rating. Conversation takes `pinQuestion`: what you send goes to the top, and the answer fills in under it.",
      "Image cropper, Color picker, Tag input, and Text reveal.",
      "Three backgrounds: Event horizon, Beams, and City.",
      "`/llms.txt`, an Agents page, and an Agents tab on every component with a prompt to copy.",
      "Copy button takes its own label for a failed copy.",
    ],
    changed: [
      "Dropdown menu opens from 0.97, like the other popups.",
      "The icon buttons in Input, Combobox, and the Date picker are 24px, with a 44px tap area.",
    ],
    fixed: [
      "Sweep button: the label reads in every theme. It was white on a pale fill wherever button text is light, shadcn's default theme included.",
      "Reduced motion: Copy button, Checkbox, Switch, Spinner, Code input, Password page, and Project card render the same on the server and in the browser, so React no longer warns.",
      "Dialog: stacked buttons come in the order they're written, so Tab and screen readers follow what's on screen.",
      "Command menu: the shortcut passes 4.5:1 contrast.",
    ],
  },
  {
    date: "2026-12-16",
    added: [
      "The first release: 33 components and six backgrounds (Door, Fold, Black hole, Signal, Gallery, and Wall), each added on its own with the shadcn CLI.",
    ],
  },
]
