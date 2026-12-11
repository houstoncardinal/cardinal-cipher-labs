// Fonts offered in the print designer (Google Fonts, loaded only when the designer opens).
export type FontDef = { family: string; category: "Sans" | "Serif" | "Display" | "Script"; weights: number[] };

export const FONTS: FontDef[] = [
  { family: "Inter", category: "Sans", weights: [400, 700] },
  { family: "Montserrat", category: "Sans", weights: [400, 700] },
  { family: "Poppins", category: "Sans", weights: [400, 700] },
  { family: "Raleway", category: "Sans", weights: [400, 700] },
  { family: "Josefin Sans", category: "Sans", weights: [400, 700] },
  { family: "Space Grotesk", category: "Sans", weights: [400, 700] },
  { family: "Playfair Display", category: "Serif", weights: [400, 700] },
  { family: "Lora", category: "Serif", weights: [400, 700] },
  { family: "Merriweather", category: "Serif", weights: [400, 700] },
  { family: "Libre Baskerville", category: "Serif", weights: [400, 700] },
  { family: "Roboto Slab", category: "Serif", weights: [400, 700] },
  { family: "DM Serif Display", category: "Display", weights: [400] },
  { family: "Oswald", category: "Display", weights: [400, 700] },
  { family: "Bebas Neue", category: "Display", weights: [400] },
  { family: "Archivo Black", category: "Display", weights: [400] },
  { family: "Pacifico", category: "Script", weights: [400] },
  { family: "Great Vibes", category: "Script", weights: [400] },
];

let loaded: Promise<void> | null = null;

/** Adds the Google Fonts stylesheet once and resolves when the fonts can be drawn on a canvas. */
export function loadFonts() {
  loaded ??= new Promise<void>((resolve) => {
    const families = FONTS.map((f) => `family=${encodeURIComponent(f.family).replace(/%20/g, "+")}:wght@${f.weights.join(";")}`).join("&");
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    link.onload = () => resolve();
    link.onerror = () => resolve();
    document.head.appendChild(link);
    setTimeout(resolve, 4000);
  });
  return loaded;
}

/** Make sure one family (and weight) is ready before drawing or exporting with it. */
export async function ensureFont(family: string, weight: number | string = 400, italic = false) {
  await loadFonts();
  try {
    await document.fonts.load(`${italic ? "italic " : ""}${weight} 40px "${family}"`);
  } catch {
    /* fall back to whatever the browser has */
  }
}
