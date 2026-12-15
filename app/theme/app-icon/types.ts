export type AppIconValue = string | number | boolean;

export type AppIconConfig = Readonly<Record<string, AppIconValue>>;

export type AppIconPurpose = "any" | "maskable";

export type AppIconShape = "squircle" | "circle" | "square" | "teardrop" | "any";

export type AppIconSectionId = "background" | "halo1" | "halo2" | "glass" | "ring" | "logo" | "corners";

export interface AppIconGroup {
  id: "texture" | "shadow" | "glow" | "stroke" | null;
  fields: readonly string[];
}

export interface AppIconSection {
  id: AppIconSectionId;
  groups: readonly AppIconGroup[];
}

export interface AppIconSpot {
  id: AppIconSectionId;
  x: number;
  y: number;
}

export interface IconPaint {
  hex: string;
  alpha: number;
}

export interface GradientLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}
