import type { MetadataRoute } from 'next';
import { getPublishedLayout } from '@/lib/public';
import { shareImageFor, siteUrl } from '@/lib/share';

// Built per request from the cached published wall, so it follows Publish without a redeploy.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const layout = await getPublishedLayout().catch(() => null);
  const prints = (layout?.prints ?? []).filter((p) => p.src && p.sizes.length);
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    ...[...prints]
      .sort((a, b) => a.n.localeCompare(b.n, undefined, { numeric: true }))
      .map((p) => ({ url: `${base}/p/${encodeURIComponent(p.n)}`, images: [shareImageFor(p)], priority: 0.5 })),
  ];
}
