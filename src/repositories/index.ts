import type { Repositories } from '@/types'
import { createMockRepositories } from './mock/mockRepositories'

/**
 * Single repository registry used across the app.
 * Currently backed by in-memory mock repositories with seed data.
 * In Phase 10, swap this export to Cloudflare Workers / D1 implementations without changing UI code.
 */
export const repositories: Repositories = createMockRepositories()
