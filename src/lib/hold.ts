/** Where the hold-to-pick pop-up sits over a meal, and which dish the finger is on. All in the overlay's own coordinates. */
type Box = { x: number; y: number; w: number; h: number };
export type HoldBox = Box & { item: number; tail: number; above: boolean };

export const HOLD = { pad: 8, edge: 12, item: 92, height: 156, gap: 14 };

export function holdBox(count: number, tile: Box, layer: { w: number; h: number }): HoldBox {
  const item = Math.min(HOLD.item, (layer.w - 2 * HOLD.edge - 2 * HOLD.pad) / count);
  const w = Math.max(item * count + 2 * HOLD.pad, 176);
  const mid = tile.x + tile.w / 2;
  const x = Math.min(Math.max(mid - w / 2, HOLD.edge), layer.w - HOLD.edge - w);
  // Above the meal, so the finger never covers it; below only when there is no room on top.
  const above = tile.y - HOLD.gap - HOLD.height >= HOLD.edge;
  const y = above ? tile.y - HOLD.gap - HOLD.height : tile.y + tile.h + HOLD.gap;
  return { x, y, w, h: HOLD.height, item, tail: Math.min(Math.max(mid - x, 22), w - 22), above };
}

/** The dish under the finger, or -1 once the finger has slid well away up or down, which cancels. */
export function holdPick(box: HoldBox, tile: Box, count: number, px: number, py: number): number {
  const top = Math.min(box.y, tile.y) - 50, bottom = Math.max(box.y + box.h, tile.y + tile.h) + 50;
  if (py < top || py > bottom) return -1;
  const left = box.x + (box.w - box.item * count) / 2;
  return Math.min(Math.max(Math.floor((px - left) / box.item), 0), count - 1);
}

/** Puts a dish in place of one dish of a meal, without ever listing it twice. */
export const replaceDish = (meal: string[], at: number, id: string) =>
  (meal.length ? meal : ['']).map((x, k) => (k === at ? id : x)).filter((x, k) => k === at || x !== id);
