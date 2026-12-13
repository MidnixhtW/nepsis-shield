import { useEffect, useState } from "react";

/**
 * True only once `active` has stayed true for `delay` ms. A load that finishes sooner, or data already on the phone,
 * shows no placeholder at all; a flash of grey bars reads as slower than nothing.
 */
export function useDelayed(active: boolean, delay = 400) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!active) {
      setShown(false);
      return;
    }
    const id = window.setTimeout(() => setShown(true), delay);
    return () => window.clearTimeout(id);
  }, [active, delay]);
  return active && shown;
}
