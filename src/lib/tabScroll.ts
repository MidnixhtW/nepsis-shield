// Each tab in the bar keeps its own scroll position, as native tab bars do. ScrollToTop reads the pending value
// once after the route changes, so a link anywhere else still lands at the top.
const positions = new Map<string, number>();
let pending: number | null = null;

export function leaveTab(section: string) {
  positions.set(section, window.scrollY);
}

export function enterTab(section: string) {
  pending = positions.get(section) ?? null;
}

export function takePendingTabScroll(): number | null {
  const value = pending;
  pending = null;
  return value;
}
