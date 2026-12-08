import type { Metadata } from 'next';
import { preconnect } from 'react-dom';
import Wall from '@/components/wall/Wall';
import { getPublishedLayout } from '@/lib/public';
import { shuffleLayout } from '@/lib/shuffle';
import { coverPrint, imageOrigin, shareImageFor } from '@/lib/share';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const layout = await getPublishedLayout().catch(() => null);
  const cover = layout ? coverPrint(layout) : null;
  if (!cover) return {};
  const image = shareImageFor(cover);
  return {
    openGraph: { title: 'Bobby Banks — Polaroids', description: 'An archive of Polaroids by Bobby Banks.', images: [{ url: image }] },
    twitter: { card: 'summary_large_image', images: [image] },
  };
}

export default async function Home() {
  const layout = await getPublishedLayout().catch(() => null);
  if (!layout || !layout.prints.length) {
    return (
      <main style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', color: 'var(--ink-muted)', fontSize: 13 }}>
        soon
      </main>
    );
  }
  const origin = imageOrigin(layout);
  if (origin) preconnect(origin);
  // A new order on every visit (the link preview above keeps the published cover).
  return <Wall layout={shuffleLayout(layout)} />;
}
