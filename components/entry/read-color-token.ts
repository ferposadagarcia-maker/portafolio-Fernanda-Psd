/** Reads a hex color token from :root and returns it as 0–255 RGB. */
export function readColorToken(name: string): [number, number, number] {
  const token = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const hex = token.replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((character) => character + character)
          .join("")
      : hex;

  return [
    Number.parseInt(full.slice(0, 2), 16) || 0,
    Number.parseInt(full.slice(2, 4), 16) || 0,
    Number.parseInt(full.slice(4, 6), 16) || 0,
  ];
}
