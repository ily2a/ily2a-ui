# ily2a/ui

A public React component library built from ily2a.net's components, served at `ui.ily2a.net`. People install components through a shadcn registry: `npx shadcn add https://ui.ily2a.net/r/<name>.json` copies the source into their project. MIT.

Components are copied from the portfolio (`C:\Users\ily\Desktop\ily2a-net`) and reworked, never linked live. The portfolio stays untouched. The internal design file is `ily2a-net/ily2a-ui.pen`.

Namespace: `@ily2a` (`"registries": { "@ily2a": "https://ui.ily2a.net/r/{name}.json" }` in an app's components.json → `npx shadcn add @ily2a/<name>`). Submit it to shadcn's registry directory at launch. No custom CLI, no npm package.

## Test an install

`C:\Users\ily\Desktop\ily2a-ui-sandbox` is a stock Next + shadcn app (default theme, not ours), outside this repo. Its components.json maps `@ily2a` to `http://localhost:3000/r/{name}.json`. Run `npm run registry:build` and `npm run dev` here, then in the sandbox `npx shadcn add @ily2a/<name>` and run it on port 3001. A component passes when it installs with no manual fixes, animates, and follows the sandbox's theme. Change `--primary` there to check.

## Rules for library components (`src/registry/**`)

- **`motion`, not `m`.** Import `motion` from `motion/react`. The portfolio's `m` only animates inside its LazyMotion provider, which other apps don't have. ESLint blocks `m` here.
- **shadcn colour variables only:** `bg-primary`, `text-muted-foreground`, `border-border`, `ring-ring`, `var(--primary)`… so a component takes the installing app's theme. No hex, `rgb()` or `oklch()` in a component: `src/__tests__/registry.test.ts` fails on them. Radius through `rounded-md/lg/xl` (they follow `--radius`).
- **Never `transparent` in Motion values.** Motion can't animate the keyword; use `var(--color-clear)` (or `rgba(0,0,0,0)` written in the app's CSS), and animate `backgroundColor`, not `background`.
- **No bundled font.** Components inherit `font-sans`. Only the docs site loads Satoshi.
- **Icons:** Hugeicons (the owner's licensed set), inlined as SVG, 1.5 stroke, round caps. No icon package in a registry item.
- **Behaviour comes from UI SDK** (below). Style it with Tailwind; animate it with Motion through `render={<motion.button … />}`.
- Every npm package a component imports goes in its item's `dependencies` in `registry.json`, or `shadcn add` won't install it. The registry test checks this.

## Add a component

1. Source in `src/registry/<name>/<name>.tsx` (more files in the same folder if needed). Import `cn` from `@/lib/utils`.
2. Add an item to `registry.json`: `name`, `type` (`registry:ui` for a component), `title`, `description`, `dependencies`, `files` (`{ "path": "src/registry/<name>/<name>.tsx", "type": "registry:ui" }`).
3. `npm run registry:build` writes `public/r/<name>.json` (gitignored; `npm run build` regenerates it on every deploy).
4. `npm test` (registry rules), `npm run lint`, `npm run typecheck`.

## UI SDK

Before using ui-sdk, follow the ui-sdk skill if it's installed (`.claude/skills/ui-sdk`), and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

- Pinned at `0.1.0-beta.24` (beta). Bump on purpose, reading the docs for the new version.
- `globals.css` imports `@ui-sdk/core/layer.css` first, above Tailwind, so our styles win over its few defaults. We don't use its `web.css` look.
- Import each component from its own entry: `@ui-sdk/react/dialog`. There is no root import.
- Popups and dialogs open in the browser's top layer by default, above any `fixed` element with a high z-index (like the portfolio's SmoothCursor). Use `inline` when that matters.
- Its modules already include `"use client"`, so server pages can render them directly.

## Motion 15

The portfolio runs Motion 14; this repo runs 15. Most code ports unchanged. Watch for:
- `AnimatePresence` makes exiting elements `inert`, so tests can't click or find them mid-exit.
- SVG values (`cx`, `r`, `fill`, `strokeWidth`) are written as inline styles, so a stylesheet can't override an animated one.
- `layout`, `layoutId` and `drag` load on demand: tests using them need `await preloadFeatures()` from `motion/react` in `beforeAll`.
- `pathSpacing` defaults to `1 - pathLength`; set `pathSpacing: 1` for the old behaviour.

## Tooling

- Node 26, npm. TypeScript runs twice on purpose: `npm run typecheck` uses TS7 native (`@typescript/native`); `typescript` is the TS6 API shim that typescript-eslint and `next build` need. Don't merge the two aliases.
- ESLint is held at 9 (the plugins don't support 10 yet).
- Tests: Vitest, `src/**/__tests__/**/*.test.{ts,tsx}`, Node by default; add `// @vitest-environment jsdom` for component tests. On Windows, run them from an uppercase `C:\` path (PowerShell does this itself); a lowercase `c:` cwd makes Vitest fail with "failed to find the runner".
