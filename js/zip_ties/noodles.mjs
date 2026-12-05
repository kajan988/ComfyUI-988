/*
 * Minimal stand-ins for the two Open Manager helpers the zip-ties canvas uses.
 * 988 has no link-style system, so links draw at their plain width and no
 * pre-drawn line cache exists.
 */

export function linkGirth() {
  return 0;
}

export function drawnLines() {
  return null;
}