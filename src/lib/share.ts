import type { WallLayout, WallPrint } from './placement/service';

/** The site's public address, no trailing slash. */
export const siteUrl = () => (process.env.SITE_URL?.trim() || 'http://localhost:3000').replace(/\/+$/, '');

/** Origin of the image host, for an early connection hint. */
export const imageOrigin = (layout: WallLayout) => {
  const src = layout.prints.find((p) => p.src)?.src;
  try { return src ? new URL(src).origin : null; } catch { return null; }
};

/** URL of a print's JPEG link-preview copy (made at the third size, or the largest available). */
export const shareImageFor = (p: WallPrint) => `${p.src}/${p.sizes[Math.min(p.sizes.length - 1, 2)]}.jpg`;

/** The print used as the link preview for the whole wall: the large print nearest the middle of the wall. */
export function coverPrint(layout: WallLayout): WallPrint | null {
  const prints = layout.prints.filter((p) => p.src && p.sizes.length);
  if (!prints.length) return null;
  const { frame } = layout;
  const cx = frame.x + frame.w / 2, cy = frame.y + frame.h / 2;
  // Print x, y are centres.
  const dist = (p: WallPrint) => Math.hypot(p.x - cx, p.y - cy);
  const pool = prints.some((p) => p.L) ? prints.filter((p) => p.L) : prints;
  return pool.reduce((best, p) => (dist(p) < dist(best) ? p : best));
}
