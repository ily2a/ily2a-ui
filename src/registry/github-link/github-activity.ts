/** GitHub's own quartiles: 0 is no contributions that day, 4 the busiest. */
export type ContributionLevel = 0 | 1 | 2 | 3 | 4

/** One week, Sunday first. null is a day outside the data, like after today. */
export type ContributionWeek = (ContributionLevel | null)[]

export interface GitHubActivity {
  /** Contributions in the last year. */
  total: number
  /** The weeks with a contribution, oldest first. */
  weeks: ContributionWeek[]
}

interface ApiDay {
  date: string
  level: number
}

function toLevel(level: number): ContributionLevel {
  return Math.min(4, Math.max(0, Math.round(level))) as ContributionLevel
}

/**
 * Groups days (oldest first, YYYY-MM-DD) into Sunday-first weeks, drops the
 * weeks without a contribution and keeps the last `count`. Each week has a
 * slot per weekday, so a week the data starts or stops inside keeps its days
 * on the right rows.
 */
export function toWeeks(days: ApiDay[], count = 26): ContributionWeek[] {
  const weeks: ContributionWeek[] = []
  let week: ContributionWeek | null = null
  for (const { date, level } of days) {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay()
    if (!week || weekday === 0) {
      week = Array<ContributionLevel | null>(7).fill(null)
      weeks.push(week)
    }
    week[weekday] = toLevel(level)
  }
  return weeks.filter((w) => w.some((level) => level !== null && level > 0)).slice(-count)
}

/**
 * A profile's last year of contributions, or null on any failure, so the link
 * works without its card. GitHub has no public API for the graph without a
 * token: this reads it through github-contributions-api.jogruber.de, which
 * reads the public profile page. Call it on the server; Next.js caches it for
 * a day.
 */
export async function fetchGitHubActivity(handle: string, { weeks = 26 }: { weeks?: number } = {}): Promise<GitHubActivity | null> {
  try {
    const init = { signal: AbortSignal.timeout(5000), next: { revalidate: 86400 } } as RequestInit
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(handle)}?y=last`, init)
    if (!res.ok) return null
    const data = (await res.json()) as { total?: { lastYear?: unknown }; contributions?: unknown }
    const total = data.total?.lastYear
    if (typeof total !== "number" || !Array.isArray(data.contributions)) return null
    const list = toWeeks(data.contributions as ApiDay[], weeks)
    return list.length ? { total, weeks: list } : null
  } catch {
    return null
  }
}
