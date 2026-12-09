# ily2a/ui

React components from [ily2a.net](https://ily2a.net), installed with the shadcn CLI. Each one is copied into your project as source, so you own it and can change it.

```bash
npx shadcn add https://ui.ily2a.net/r/<name>.json
```

Or add the `@ily2a` registry to your `components.json` once:

```json
{
  "registries": {
    "@ily2a": "https://ui.ily2a.net/r/{name}.json"
  }
}
```

then install by name:

```bash
npx shadcn add @ily2a/<name>
```

Components use shadcn's colour variables (`--primary`, `--muted-foreground`, `--ring`…), so they take your theme. They animate with [Motion](https://motion.dev) and get their keyboard, focus and ARIA behaviour from [UI SDK](https://www.npmjs.com/package/@ui-sdk/react).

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
npm run dev             # http://localhost:3000
npm run registry:build  # writes public/r/<name>.json from registry.json
```

| Script | What it does |
|---|---|
| `npm run build` | Builds the registry JSON, then the site |
| `npm run lint` | ESLint (Next + jsx-a11y) |
| `npm run typecheck` | TypeScript 7 native, no emit |
| `npm test` | Vitest, including the registry rules |
| `npm run a11y` | axe against the running dev server |

How to add a component, and the rules components follow: [AGENTS.md](AGENTS.md).

## Licence

[MIT](LICENSE)
