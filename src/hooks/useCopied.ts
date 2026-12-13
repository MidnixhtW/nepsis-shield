import { useCallback, useEffect, useState } from "react";

/**
 * For copy buttons: `copied` is true for two seconds after `markCopied()`, so the button can read "Copied" in place
 * of a toast. Pass a key to track several buttons with one hook; `copied` then holds the key last copied.
 */
export function useCopied<T = true>() {
  const [copied, setCopied] = useState<T | null>(null);
  useEffect(() => {
    if (copied === null) return;
    const id = window.setTimeout(() => setCopied(null), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);
  const markCopied = useCallback((key?: T) => setCopied((key ?? true) as T), []);
  return [copied, markCopied] as const;
}
