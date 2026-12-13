/** A class name, or nothing: false, null, undefined and "" are skipped. */
export type ClassPart = string | false | null | undefined;

/** Joins class names with spaces, leaving out the empty ones: classes(css.row, open && css.open). */
export function classes(...parts: ClassPart[]) {
  return parts.filter(Boolean).join(" ");
}
