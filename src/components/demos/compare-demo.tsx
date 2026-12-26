import { useId } from "react"
import { Compare, type CompareProps } from "@/registry/compare/compare"

const PEAKS = [
  "M0 480 170 340l130 110 190-200 210 220 150-110 170 130 180-90v300H0z",
  "M0 560l220-120 190 110 230-140 220 150 340-120v260H0z",
  "M0 640q300-90 600-20t600-30v110H0z",
]
// Steps of two irrational numbers scatter them evenly, with no rows to see.
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: Math.round(((i * 0.7549) % 1) * 1200), y: Math.round(((i * 0.5698) % 1) * 330), r: 1.4 + (i % 3) * 0.9 }))

/** A night over mountains in the page's own colours: its drawing, or the finished picture. */
function Night({ sketch }: { sketch?: boolean }) {
  const id = useId()
  if (sketch) {
    return (
      <svg role="img" aria-label="The drawing: a moon over three ridges, in thin lines" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="block bg-card stroke-primary/70 [&_*]:[vector-effect:non-scaling-stroke]">
        <path d="M0 175H1200M0 350H1200M0 525H1200M300 0V700M600 0V700M900 0V700" strokeDasharray="3 5" className="stroke-primary/25" />
        <circle cx={840} cy={210} r={78} fill="none" />
        <path d="M840 112V308M742 210H938" strokeDasharray="3 5" className="stroke-primary/40" />
        {PEAKS.map((d) => <path key={d} d={d} className="fill-card" />)}
      </svg>
    )
  }
  return (
    <svg role="img" aria-label="The finished picture: a full moon over three ridges at night" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="block">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--scene-1)" />
          <stop offset="0.55" stopColor="var(--scene-3)" />
          <stop offset="0.85" stopColor="var(--scene-5)" />
        </linearGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="var(--scene-7)" stopOpacity={0.5} />
          <stop offset="1" stopColor="var(--scene-7)" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1200} height={700} fill={`url(#${id}sky)`} />
      {STARS.map(({ x, y, r }) => <circle key={x} cx={x} cy={y} r={r} fill="var(--scene-7)" opacity={0.25 + (x % 4) * 0.2} />)}
      <circle cx={840} cy={210} r={230} fill={`url(#${id}glow)`} />
      <circle cx={840} cy={210} r={78} fill="var(--scene-7)" />
      {PEAKS.map((d, i) => <path key={d} d={d} fill={`var(--scene-${3 - i})`} />)}
    </svg>
  )
}

export function CompareDemo(props: Partial<CompareProps>) {
  return <Compare label="A night over the mountains" beforeLabel="Sketch" afterLabel="Final" before={<Night sketch />} after={<Night />} className="max-w-120" {...props} />
}
