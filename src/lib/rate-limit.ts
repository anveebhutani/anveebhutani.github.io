const attempts = new Map<string, number[]>()

/** Per-server memory limit: slows down bots without storing anyone's IP address. */
export function tooManyAttempts(key: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now()
  if (attempts.size > 5000) attempts.clear()
  const recent = (attempts.get(key) || []).filter((time) => now - time < windowMs)
  recent.push(now)
  attempts.set(key, recent)
  return recent.length > limit
}
