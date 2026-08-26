// ─── Best-effort abuse throttle ───────────────────────────────────────────────
// Every scan costs a paid model call, so an unthrottled endpoint is a billing
// vulnerability as much as an availability one. This keeps a short in-memory
// history per client and refuses traffic above two ceilings: a burst guard for
// rapid-fire requests and a sustained guard for slow grinding.
//
// Scope, stated plainly: memory lives inside one serverless instance. Under
// horizontal scaling each instance enforces its own counters, so this raises
// the cost of casual abuse rather than guaranteeing a global ceiling. A shared
// store (Vercel KV, Upstash, or a WAF rule) is the durable answer if this ever
// needs to hold against a determined attacker.

type Window = { windowMs: number; max: number }

const BURST: Window = { windowMs: 60_000, max: 4 } // 4 scans per minute
const SUSTAINED: Window = { windowMs: 15 * 60_000, max: 20 } // 20 scans per 15 min

/** Hard cap on tracked clients so the map cannot grow without bound. */
const MAX_TRACKED_CLIENTS = 5_000

const hits = new Map<string, number[]>()

/**
 * Derive a client key from proxy headers. Vercel sets x-forwarded-for; the
 * left-most entry is the originating client. Requests without any usable
 * address share one bucket, which is intentionally conservative.
 */
export function clientKey(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim()
    if (first) return first
  }
  return headers.get("x-real-ip")?.trim() || "unknown"
}

function prune(now: number) {
  const oldest = now - SUSTAINED.windowMs
  for (const [key, times] of hits) {
    const kept = times.filter((t) => t > oldest)
    if (kept.length === 0) hits.delete(key)
    else hits.set(key, kept)
  }
}

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number }

/**
 * Record a request and report whether it may proceed. Denied requests are not
 * recorded, so a blocked client cannot extend its own penalty by retrying.
 */
export function checkRateLimit(key: string): RateLimitResult {
  const now = Date.now()

  // Opportunistic cleanup keeps memory bounded without a timer.
  if (hits.size > MAX_TRACKED_CLIENTS) prune(now)

  const times = (hits.get(key) ?? []).filter((t) => t > now - SUSTAINED.windowMs)

  for (const window of [BURST, SUSTAINED]) {
    const inWindow = times.filter((t) => t > now - window.windowMs)
    if (inWindow.length >= window.max) {
      const oldestInWindow = Math.min(...inWindow)
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldestInWindow + window.windowMs - now) / 1000),
      )
      hits.set(key, times)
      return { allowed: false, retryAfterSeconds }
    }
  }

  times.push(now)
  hits.set(key, times)
  return { allowed: true }
}

/** Test seam: drop all recorded history. */
export function resetRateLimit() {
  hits.clear()
}
