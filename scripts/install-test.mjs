// Installs every registry item into a new Next.js app with stock shadcn, as someone would, then
// builds it and runs its lint. Run `npm run registry:build` first; CI runs it on every push.
// The app goes in a temporary folder and is deleted at the end; KEEP=1 keeps it to look at.
import { spawn } from "node:child_process"
import { createReadStream, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { join, resolve, sep } from "node:path"

const root = resolve(import.meta.dirname, "..")
const pub = join(root, "public")
const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"))

if (!registry.items.every((item) => existsSync(join(pub, "r", `${item.name}.json`)))) {
  console.error("public/r is missing items: run npm run registry:build first.")
  process.exit(1)
}

// The registry as ui.ily2a.net serves it, on a port the system picks.
const server = createServer((request, response) => {
  const file = resolve(pub, `.${decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname)}`)
  if (!file.startsWith(pub + sep) || !existsSync(file) || !statSync(file).isFile()) return void response.writeHead(404).end()
  response.writeHead(200, { "Content-Type": "application/json" })
  createReadStream(file).pipe(response)
})
await new Promise((listening) => server.listen(0, listening))
const registryUrl = `http://localhost:${server.address().port}/r/{name}.json`

const say = (line) => process.stdout.write(`${line}
`)

/** Runs a command, shows what it prints, and gives it back. */
function run(command, cwd) {
  say(`\n$ ${command}`)
  return new Promise((done, fail) => {
    const child = spawn(command, { cwd, shell: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } })
    let output = ""
    child.stdout.on("data", (chunk) => {
      output += chunk
      process.stdout.write(chunk)
    })
    child.stderr.on("data", (chunk) => {
      output += chunk
      process.stderr.write(chunk)
    })
    child.on("close", (code) => (code === 0 ? done(output) : fail(new Error(`"${command}" exited with ${code}`))))
  })
}

const dir = mkdtempSync(join(tmpdir(), "ily2a-install-"))
const app = join(dir, "app")
const started = Date.now()

try {
  await run('npx --yes create-next-app@latest app --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes', dir)
  await run("npx --yes shadcn@latest init --defaults --yes", app)

  const config = JSON.parse(readFileSync(join(app, "components.json"), "utf8"))
  config.registries = { ...config.registries, "@ily2a": registryUrl }
  writeFileSync(join(app, "components.json"), `${JSON.stringify(config, null, 2)}\n`)

  const added = await run(`npx --yes shadcn@latest add ${registry.items.map((item) => `@ily2a/${item.name}`).join(" ")} --yes`, app)
  say(`\nshadcn ${added.includes("Import it from") ? "printed" : "didn't print"} the items' docs lines.`)

  // A page that imports every file the items brought, so the build compiles each one.
  const files = registry.items.flatMap((item) => item.files.map((file) => file.target.replace(/\.tsx?$/, "")))
  const missing = files.filter((file) => !existsSync(join(app, "src", `${file}.tsx`)) && !existsSync(join(app, "src", `${file}.ts`)))
  if (missing.length) throw new Error(`Not installed: ${missing.join(", ")}`)
  writeFileSync(
    join(app, "src/app/page.tsx"),
    [
      '"use client"',
      "",
      ...files.map((file, index) => `import * as file${index} from "@/${file}"`),
      "",
      `const FILES = { ${files.map((file, index) => `"${file}": file${index}`).join(", ")} }`,
      "",
      "export default function Page() {",
      "  return <ul>{Object.entries(FILES).map(([file, exports]) => <li key={file}>{file}: {Object.keys(exports).join(\", \")}</li>)}</ul>",
      "}",
      "",
    ].join("\n"),
  )

  await run("npm run build", app)
  // A warning here shows in the user's editor too.
  await run("npx eslint src/components/ily2a --max-warnings 0", app)
  say(`\nAll ${registry.items.length} items installed, built and linted in a stock app, in ${Math.round((Date.now() - started) / 1000)}s.`)
} finally {
  server.close()
  if (process.env.KEEP) say(`\nKept the app at ${app}`)
  else rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
}
