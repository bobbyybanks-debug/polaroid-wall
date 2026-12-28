import { unstable_cache } from 'next/cache';
import { publishedLayout } from './placement/service';

const cachedLayout = unstable_cache(async () => publishedLayout(), ['published-layout'], { tags: ['layout'], revalidate: 300 });

/**
 * The published wall, cached until the next Publish (tag "layout"). Null when nothing is published,
 * or on a build or preview without a database.
 *
 * Database errors are thrown, not turned into an empty wall: the public pages are cached, and a
 * failed refresh then leaves the last good page up (and a failed production build never goes live).
 */
export async function getPublishedLayout() {
  const offline = process.env.NEXT_PHASE === 'phase-production-build' || !!process.env.VERCEL;
  if (!process.env.DATABASE_URL && offline && process.env.VERCEL_ENV !== 'production') return null;
  return cachedLayout();
}
