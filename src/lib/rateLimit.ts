/**
 * Client-side sliding-window login rate limiter.
 * Default: max 5 failed attempts per 60 seconds.
 */
export class LoginRateLimiter {
  private failures: number[] = []

  constructor(
    private readonly maxAttempts = 5,
    private readonly windowMs = 60_000,
  ) {}

  private prune(now: number): void {
    const cutoff = now - this.windowMs
    this.failures = this.failures.filter((ts) => ts > cutoff)
  }

  recordFailure(now = Date.now()): void {
    this.prune(now)
    this.failures.push(now)
  }

  isBlocked(now = Date.now()): boolean {
    this.prune(now)
    return this.failures.length >= this.maxAttempts
  }

  remainingAttempts(now = Date.now()): number {
    this.prune(now)
    return Math.max(0, this.maxAttempts - this.failures.length)
  }

  retryAfterSeconds(now = Date.now()): number {
    this.prune(now)
    if (this.failures.length < this.maxAttempts) return 0
    const oldest = this.failures[0]
    if (oldest === undefined) return 0
    return Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000))
  }

  reset(): void {
    this.failures = []
  }
}
