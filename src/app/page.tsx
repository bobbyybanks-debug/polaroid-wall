import type { Metadata } from 'next';
import { preconnect } from 'react-dom';
import Wall from '@/components/wall/Wall';
import { getPublishedLayout } from '@/lib/public';
import { coverPrint, imageOrigin, shareImageFor } from '@/lib/share';

// Served from the CDN and refreshed on Publish (tag "layout"), or every 5 minutes at most.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const layout = await getPublishedLayout();
  const cover = layout ? coverPrint(layout) : null;
  if (!cover) return {};
  const image = shareImageFor(cover);
  return {
    openGraph: { title: 'Bobby Banks — Polaroids', description: 'An archive of Polaroids by Bobby Banks.', images: [{ url: image }] },
    twitter: { card: 'summary_large_image', images: [image] },
  };
}

export default async function Home() {
  const layout = await getPublishedLayout();
  if (!layout || !layout.prints.length) {
    return (
      <main style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', color: 'var(--ink-muted)', fontSize: 13 }}>
        soon
      </main>
    );
  }
  const origin = imageOrigin(layout);
  if (origin) preconnect(origin);
  return <Wall layout={layout} />;
}
