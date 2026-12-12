// Small in-memory limiter. Good enough to slow down brute-force and spam on a single server;
// on serverless hosts each instance keeps its own counters (best effort).
const buckets = global._rateBuckets || (global._rateBuckets = new Map());

export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  entry.count += 1;
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  }
  return { ok: entry.count <= limit, remaining: Math.max(0, limit - entry.count) };
}
