import { useSyncExternalStore } from "react";

/** Phones, and phones held sideways. Keep in step with the same query in globals.css. */
export const PHONE_QUERY = "(max-width: 767px), (max-height: 479px)";
/** Height of the bottom bar in rem (--bar in globals.css). */
const BAR_REM = 3.5;

export type View = { w: number; h: number; rem: number; phone: boolean };
export type Rect = { x: number; y: number; w: number; h: number };
export type Tile = "main" | "top" | "bottom";

let cached: View | null = null;

function read(): View {
  return {
    w: window.innerWidth,
    h: window.innerHeight,
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
    phone: window.matchMedia(PHONE_QUERY).matches,
  };
}
function subscribe(fn: () => void) {
  const onResize = () => {
    cached = read();
    fn();
  };
  onResize();
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);
}

/** Current screen size, or null while rendering on the server. */
export function useView() {
  return useSyncExternalStore(subscribe, () => (cached ??= read()), () => null);
}

/** Space above the bar. */
export const deskHeight = (v: View) => v.h - BAR_REM * v.rem;

/**
 * Where a tile sits on this screen. Wide screens put the side windows in a column on the
 * right; tall ones put them in a row underneath.
 */
export function tileRect(tile: Tile, v: View): Rect {
  const gap = Math.round(1.25 * v.rem);
  const W = v.w - gap * 2;
  const H = deskHeight(v) - gap * 2;
  if (v.w >= 1000 || W > H * 1.3) {
    const side = Math.round(Math.min(Math.max(17 * v.rem, W * 0.3), 28 * v.rem));
    const top = Math.round((H - gap) * 0.53);
    if (tile === "main") return { x: gap, y: gap, w: W - side - gap, h: H };
    const x = gap + W - side;
    return tile === "top"
      ? { x, y: gap, w: side, h: top }
      : { x, y: gap * 2 + top, w: side, h: H - gap - top };
  }
  const main = Math.round((H - gap) * 0.6);
  if (tile === "main") return { x: gap, y: gap, w: W, h: main };
  const half = Math.round((W - gap) / 2);
  return { x: tile === "top" ? gap : gap * 2 + half, y: gap * 2 + main, w: half, h: H - gap - main };
}

/** Keeps a free-floating window reachable when the screen shrinks. */
export function clampRect(r: Rect, v: View): Rect {
  const w = Math.min(r.w, v.w - 24);
  const h = Math.min(r.h, deskHeight(v) - 24);
  return {
    w,
    h,
    x: Math.min(Math.max(r.x, 80 - w), v.w - 80),
    y: Math.min(Math.max(r.y, 0), deskHeight(v) - 40),
  };
}
