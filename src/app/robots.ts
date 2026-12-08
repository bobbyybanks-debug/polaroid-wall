import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/share';

// Read SITE_URL at request time, not build time.
export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/auth/'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
