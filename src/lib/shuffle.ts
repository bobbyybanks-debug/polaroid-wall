import type { WallLayout } from './placement/service';

/**
 * A fresh order for every visit: the wall keeps its places (position, tilt, stacking), and the
 * prints are dealt into them at random. A print only moves to a place cut for the same shape
 * (same film size, same way up, same Large setting), so nothing ends up overlapping in a way
 * the published layout didn't already allow.
 */
export function shuffleLayout(layout: WallLayout, random: () => number = Math.random): WallLayout {
  // Group places by shape: Large or not, which way up, and edge lengths within a few px (scans of
  // one film differ by a few px; wide, square and mini differ by 40+ px on an edge).
  const TOL = 16;
  const groups: number[][] = [];
  const byKind = new Map<string, number[]>();
  layout.prints.forEach((p, i) => {
    const k = `${p.L ? 'L' : 'S'}:${p.w >= p.h ? 'land' : 'port'}:${Math.round(Math.max(p.w, p.h))}`;
    const g = byKind.get(k);
    if (g) g.push(i); else byKind.set(k, [i]);
  });
  const short = (i: number) => Math.min(layout.prints[i].w, layout.prints[i].h);
  for (const kind of byKind.values()) {
    kind.sort((a, b) => short(a) - short(b));
    let cur: number[] = [];
    for (const i of kind) {
      if (cur.length && short(i) - short(cur[0]) > TOL) { groups.push(cur); cur = []; }
      cur.push(i);
    }
    if (cur.length) groups.push(cur);
  }

  const prints = layout.prints.slice();
  for (const slots of groups) {
    // Fisher–Yates over who sits in this group's places.
    const who = slots.slice();
    for (let i = who.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [who[i], who[j]] = [who[j], who[i]];
    }
    slots.forEach((slot, k) => {
      const place = layout.prints[slot], print = layout.prints[who[k]];
      prints[slot] = { ...print, x: place.x, y: place.y, r: place.r, z: place.z };
    });
  }
  return { ...layout, prints };
}
