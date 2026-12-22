import { Shimmer } from "@/registry/shimmer/shimmer"

export function ShimmerDemo() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <Shimmer className="text-lg leading-[1.4] font-medium">Drafting a reply…</Shimmer>
      <Shimmer className="text-sm" duration={2.6}>Searching the docs for dialog…</Shimmer>
    </div>
  )
}
