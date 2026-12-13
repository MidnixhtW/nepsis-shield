import { clsx, type ClassValue } from "clsx";

/** Joins class names, skipping the false and empty ones. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}
