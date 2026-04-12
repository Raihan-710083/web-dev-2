const DEFAULT_STALE_TIME_MS = 30_000

class QueryClient {
  constructor() {
    this.cache = new Map()
  }

  async fetchQuery(key, fetcher, options = {}) {
    const staleTime = typeof options.staleTime === 'number' ? options.staleTime : DEFAULT_STALE_TIME_MS
    const now = Date.now()
    const cached = this.cache.get(key)

    if (!options.force && cached && now - cached.updatedAt < staleTime) {
      return cached.value
    }

    const value = await fetcher()
    this.cache.set(key, {
      value,
      updatedAt: now,
    })

    return value
  }

  invalidate(matchers = []) {
    if (!Array.isArray(matchers) || matchers.length === 0) {
      this.cache.clear()
      return
    }

    for (const key of this.cache.keys()) {
      if (matchers.some((matcher) => key.startsWith(matcher))) {
        this.cache.delete(key)
      }
    }
  }
}

export const queryClient = new QueryClient()
