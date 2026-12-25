import { codeToHtml, createCssVariablesTheme } from "shiki"
import { Diff } from "@/registry/diff/diff"
import { AFTER, BEFORE, PATCH } from "./diff-sample"

const theme = createCssVariablesTheme({ name: "css-variables", variablePrefix: "--shiki-", fontStyle: true })

export async function DiffDemo() {
  const highlighted = await codeToHtml(AFTER, { lang: "tsx", theme, tabindex: false })
  return <Diff title="components/save-button.tsx" before={BEFORE} after={AFTER} highlighted={highlighted} context={2} className="w-full max-w-xl" />
}

export function PatchDemo() {
  return <Diff patch={PATCH} wrap className="w-full max-w-xl" />
}
