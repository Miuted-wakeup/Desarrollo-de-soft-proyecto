export interface ReadinessResult {
  readonly ready: boolean;
  readonly cached: boolean;
}

export interface ReadinessCacheOptions {
  readonly ttlMs?: number;
  readonly now?: () => number;
}

const DEFAULT_READINESS_CACHE_MS = 10_000;

/**
 * Wraps a dependency readiness probe with a short-lived TTL cache (default 10s)
 * and in-flight deduplication to protect PostgreSQL from probe bursts.
 */
export function createCachedReadinessCheck(
  checkFn: () => Promise<boolean>,
  options: ReadinessCacheOptions = {}
): () => Promise<ReadinessResult> {
  const ttlMs = options.ttlMs ?? DEFAULT_READINESS_CACHE_MS;
  const now = options.now ?? (() => Date.now());

  let cached: { value: boolean; checkedAt: number } | null = null;
  let inFlight: Promise<boolean> | null = null;

  const executeProbe = async (): Promise<boolean> => {
    try {
      return Boolean(await checkFn());
    } catch {
      return false;
    }
  };

  return async (): Promise<ReadinessResult> => {
    if (ttlMs <= 0) {
      return { ready: await executeProbe(), cached: false };
    }

    const currentTime = now();
    if (cached !== null && currentTime - cached.checkedAt < ttlMs) {
      return { ready: cached.value, cached: true };
    }

    if (inFlight === null) {
      inFlight = executeProbe()
        .then((value) => {
          cached = { value, checkedAt: now() };
          return value;
        })
        .finally(() => {
          inFlight = null;
        });
    }

    const ready = await inFlight;
    return { ready, cached: false };
  };
}
