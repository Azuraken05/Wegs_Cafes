import { describe, expect, it } from 'vitest'
import { LoginRateLimiter } from '@/lib/rateLimit'

describe('LoginRateLimiter', () => {
  it('blocks after 5 failed attempts within 60 seconds and reports retryAfterSeconds', () => {
    const limiter = new LoginRateLimiter(5, 60_000)
    const start = 1_000_000

    for (let i = 0; i < 4; i++) {
      limiter.recordFailure(start + i * 1000)
      expect(limiter.isBlocked(start + i * 1000)).toBe(false)
    }

    limiter.recordFailure(start + 4000)
    expect(limiter.isBlocked(start + 4000)).toBe(true)
    expect(limiter.remainingAttempts(start + 4000)).toBe(0)
    expect(limiter.retryAfterSeconds(start + 4000)).toBe(56)

    // After 60 seconds from the first failure, slot frees up
    expect(limiter.isBlocked(start + 60_001)).toBe(false)
    expect(limiter.remainingAttempts(start + 60_001)).toBe(1)
  })

  it('clears failures on reset', () => {
    const limiter = new LoginRateLimiter(5, 60_000)
    for (let i = 0; i < 5; i++) limiter.recordFailure(1000)
    expect(limiter.isBlocked(1000)).toBe(true)

    limiter.reset()
    expect(limiter.isBlocked(1000)).toBe(false)
    expect(limiter.remainingAttempts(1000)).toBe(5)
  })
})
