import { useEffect } from "react";
import { useLocation } from "react-router";
import { takePendingTabScroll } from "@/lib/tabScroll";

export function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    const restore = takePendingTabScroll();
    window.requestAnimationFrame(() => {
      if (restore !== null) {
        window.scrollTo({ top: restore, left: 0, behavior: "auto" });
        return;
      }
      // Links like /settings#prayer-reminders land on that section instead of the top.
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      if (target) target.scrollIntoView({ block: "start" });
      else window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
  }, [pathname, search, hash]);

  return null;
}
