import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
// eslint-plugin-jsx-a11y ships no type declarations; only its recommended
// flat-config rules object is used below.
// @ts-expect-error - no bundled types
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  { rules: jsxA11y.flatConfigs.recommended.rules },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Registry JSON that `shadcn build` writes from registry.json.
    "public/r/**",
    // Local, gitignored tooling folders — ESLint doesn't read .gitignore.
    ".agents/**",
    ".claude/**",
    ".cursor/**",
    ".context/**",
    ".icons/**",
  ]),
  {
    rules: {
      "no-console": ["warn", { allow: ["error", "warn"] }],
      "react-hooks/exhaustive-deps": "warn",
      "react/no-array-index-key": "warn",
      // Safari + VoiceOver drops list semantics on ul and ol when list-style:none is applied; allow explicit role="list"
      "jsx-a11y/no-redundant-roles": ["error", { ul: ["list"], ol: ["list"] }],
      // The recommended options, plus a log: it scrolls, so the keyboard has to reach it (Conversation).
      "jsx-a11y/no-noninteractive-tabindex": ["error", { tags: [], roles: ["tabpanel", "log"], allowExpressionValues: true }],
    },
  },
  {
    // Library components are copied into other people's apps, which don't run
    // the portfolio's LazyMotion provider: `m.*` would render without animating.
    files: ["src/registry/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "motion/react", importNames: ["m"], message: "Library components use `motion`, not `m`: other apps have no LazyMotion provider." },
            { name: "framer-motion", message: "Import from 'motion/react'." },
          ],
        },
      ],
    },
  },
  {
    // Their separators, a code block's and a diff's lines, a chart's points (whose labels can repeat), and an answer's sources have only an index to go by. Off here, not in a comment: a disable comment would warn in the apps they're copied into.
    files: ["src/registry/{select,combobox,autocomplete,mention-input,code-block,chart,diff,sources}/*.tsx"],
    rules: { "react/no-array-index-key": "off" },
  },
  {
    // render={<a href="…" />}: UI SDK fills the link with the component's children, which jsx-a11y can't see.
    // Off here, not in a comment, for the same reason.
    files: ["src/registry/{booking-button,floating-nav,file-tree}/*.tsx"],
    rules: { "jsx-a11y/anchor-has-content": "off" },
  },
]);

export default eslintConfig;
