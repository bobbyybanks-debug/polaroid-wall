import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { preconnect } from 'react-dom';
import Wall from '@/components/wall/Wall';
import { getPublishedLayout } from '@/lib/public';
import { shuffleLayout } from '@/lib/shuffle';
import { imageOrigin, shareImageFor } from '@/lib/share';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps<'/p/[n]'>): Promise<Metadata> {
  const { n } = await params;
  const layout = await getPublishedLayout().catch(() => null);
  const p = layout?.prints.find((q) => q.n === decodeURIComponent(n));
  if (!p) return {};
  const image = shareImageFor(p);
  return {
    title: `${p.n} — Bobby Banks Polaroids`,
    openGraph: { title: `${p.n} — Bobby Banks Polaroids`, images: [{ url: image }] },
    twitter: { card: 'summary_large_image', images: [image] },
  };
}

export default async function PrintPage({ params }: PageProps<'/p/[n]'>) {
  const { n } = await params;
  const layout = await getPublishedLayout().catch(() => null);
  const number = decodeURIComponent(n);
  if (!layout || !layout.prints.some((p) => p.n === number)) notFound();
  const origin = imageOrigin(layout);
  if (origin) preconnect(origin);
  return <Wall layout={shuffleLayout(layout)} openNumber={number} />;
}
