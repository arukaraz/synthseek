import { THEME_COLOR_NAME, THEME_COLOR_SELECTOR, THEME_SURFACE_TOKEN } from "./constants";
import { followThemeChanges } from "./follow";

export function readSurfaceColor(target: Document): string | null {
  const view = target.defaultView;
  if (view === null) return null;
  const value = view.getComputedStyle(target.documentElement).getPropertyValue(THEME_SURFACE_TOKEN).trim();
  if (value === "") return null;
  const canvas = target.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  try {
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (context === null) return null;
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
    return `rgb(${red} ${green} ${blue})`;
  } catch {
    return null;
  }
}

export function applyStatusBarColor(
  target: Document,
  read: (target: Document) => string | null = readSurfaceColor
): void {
  const color = read(target);
  if (color === null) return;
  const existing = target.head.querySelector<HTMLMetaElement>(THEME_COLOR_SELECTOR);
  if (existing !== null) {
    if (existing.content !== color) existing.content = color;
    return;
  }
  const meta = target.createElement("meta");
  meta.name = THEME_COLOR_NAME;
  meta.content = color;
  target.head.appendChild(meta);
}

export function followStatusBarColor(target: Document): () => void {
  return followThemeChanges(target, () => applyStatusBarColor(target));
}
