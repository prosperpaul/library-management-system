// Book-cloth colours. A title always gets the same one, so a book is
// recognisable by colour wherever it appears.
export const CLOTHS = [
  { bg: "#C93E1C", fg: "#FFF1EA", alt: "#FFB08F" },
  { bg: "#FFC021", fg: "#2B1F00", alt: "#F08A00" },
  { bg: "#F6A5C0", fg: "#3D0A1F", alt: "#D93A6E" },
  { bg: "#93C9F4", fg: "#08263F", alt: "#2873B8" },
  { bg: "#1B6B4B", fg: "#F2FBEF", alt: "#FFC021" },
  { bg: "#2C3C94", fg: "#EEF1FF", alt: "#F6A5C0" },
  { bg: "#6E2448", fg: "#FFE9F1", alt: "#FF8A5C" },
  { bg: "#F58634", fg: "#2E1200", alt: "#FFE0B8" },
  { bg: "#A6DDB8", fg: "#0B2E1D", alt: "#1B6B4B" },
];

export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  // Mix the bits, or similar titles bunch up on a few colours.
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export const clothFor = (text: string) => CLOTHS[hash(text) % CLOTHS.length];

export const initials = (name = "") =>
  name.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
