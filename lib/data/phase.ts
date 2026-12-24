/**
 * Part of the cache key of everything the [slug] pages read.
 *
 * `next build` gives the shell of a route like /shop/[slug] a copy of the first product page's
 * cached queries. At runtime Next.js answers the first request after an edit from that shell, and
 * doesn't check whether those copies are out of date: a new product was "not found" on its first
 * visit, and changed stock showed its old value. With a different key at runtime the copies never
 * match, and the normal cache, which does respect updateTag(), is asked instead.
 */
export const phase = () => (process.env.NEXT_PHASE === "phase-production-build" ? "build" : "live");
