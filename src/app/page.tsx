import { SITE_NAME, SITE_DESCRIPTION } from "@/constants/site"

// Placeholder until the docs page template (designed in the .pen file) lands.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-3 px-6">
      <h1 className="text-2xl font-medium">{SITE_NAME}</h1>
      <p className="text-muted-foreground">{SITE_DESCRIPTION}</p>
    </main>
  )
}
