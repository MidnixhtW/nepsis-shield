// Places beads and knots along a drawn loop at even spacing, the way they sit on a real cord: by length along the
// curve, not by angle, so they do not bunch where the loop is tight.

export type Point = { x: number; y: number };
export type Placed = Point & { deg: number };

/** Samples a curve given as t in [0, 1] and returns a function from length fraction to point and heading. */
export function alongCurve(curve: (t: number) => Point, samples = 720) {
  const pts: Point[] = [];
  const lens: number[] = [0];
  for (let i = 0; i <= samples; i += 1) {
    pts.push(curve(i / samples));
    if (i > 0) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const total = lens[samples];
  const at = (fraction: number): Placed => {
    const want = Math.min(Math.max(fraction, 0), 1) * total;
    let lo = 0;
    let hi = samples;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (lens[mid] < want) lo = mid;
      else hi = mid;
    }
    const span = lens[hi] - lens[lo] || 1;
    const k = (want - lens[lo]) / span;
    const a = pts[lo];
    const b = pts[hi];
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, deg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  };
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");
  return { at, total, path };
}
