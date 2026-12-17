import { toast } from "sonner";

// A short notice after something is removed, with a button that puts it back.
export function toastUndo(message: string, undo: () => void) {
  toast(message, { duration: 8000, action: { label: "Undo", onClick: undo } });
}

// Puts an item back where it was, or at the end if the list has since grown shorter.
export function insertAt<T>(list: T[], index: number, item: T): T[] {
  const next = [...list];
  next.splice(Math.max(0, Math.min(index, next.length)), 0, item);
  return next;
}
