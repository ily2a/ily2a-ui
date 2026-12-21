import { Separator } from "@/registry/separator/separator"

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-1 text-center">
      <p className="text-base font-medium text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

/** Three counts with a hairline between each. */
export function SeparatorDemo() {
  return (
    <div className="flex items-stretch gap-6">
      <Stat value="24" label="Projects" />
      <Separator orientation="vertical" />
      <Stat value="1,280" label="Followers" />
      <Separator orientation="vertical" />
      <Stat value="312" label="Following" />
    </div>
  )
}
