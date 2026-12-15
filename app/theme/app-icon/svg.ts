import { LOGO_BODY_PATH, LOGO_HOLE_PATHS } from "@components/ui/LogoIcon/constants";

import {
  BLUR_PER_RADIUS,
  DOT_RADIUS,
  GLASS_FADE,
  GLASS_LINE_HEIGHT,
  GRID_WIDTH,
  ICON_BLACK,
  ICON_LOGO_HEIGHT,
  ICON_LOGO_WIDTH,
  ICON_VIEW,
  ICON_WHITE,
  LINE_WIDTH,
} from "./constants";
import type { AppIconConfig, AppIconPurpose, GradientLine, IconPaint } from "./types";

const VIEW = ICON_VIEW;
const HALF = VIEW / 2;
const WHITE = ICON_WHITE;
const PERCENT = 100;

function fmt(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

function numberOf(config: AppIconConfig, name: string): number {
  const value = config[name];
  return typeof value === "number" ? value : 0;
}

function textOf(config: AppIconConfig, name: string): string {
  const value = config[name];
  return typeof value === "string" ? value : "";
}

function isOn(config: AppIconConfig, name: string): boolean {
  return config[name] === true;
}

export function paintOf(config: AppIconConfig, name: string): IconPaint {
  const value = textOf(config, name);
  const alpha = value.length === 9 ? Number.parseInt(value.slice(7, 9), 16) / 255 : 1;
  return { hex: value.length >= 7 ? value.slice(0, 7) : ICON_BLACK, alpha };
}

function gradientLine(angle: number, width: number, height: number): GradientLine {
  const radians = (angle * Math.PI) / 180;
  const dx = Math.sin(radians);
  const dy = -Math.cos(radians);
  const length = Math.abs(width * dx) + Math.abs(height * dy);
  const cx = width / 2;
  const cy = height / 2;
  return {
    x1: cx - (dx * length) / 2,
    y1: cy - (dy * length) / 2,
    x2: cx + (dx * length) / 2,
    y2: cy + (dy * length) / 2,
  };
}

function farthestCorner(x: number, y: number): number {
  return Math.max(Math.hypot(x, y), Math.hypot(VIEW - x, y), Math.hypot(x, VIEW - y), Math.hypot(VIEW - x, VIEW - y));
}

function stop(offset: number, paint: IconPaint, opacity = 1): string {
  return `<stop offset="${fmt(offset)}" stop-color="${paint.hex}" stop-opacity="${fmt(paint.alpha * opacity)}"/>`;
}

function lineAttributes(line: GradientLine): string {
  return `x1="${fmt(line.x1)}" y1="${fmt(line.y1)}" x2="${fmt(line.x2)}" y2="${fmt(line.y2)}"`;
}

function backgroundDefs(config: AppIconConfig): string {
  const stops = [
    stop(0, paintOf(config, "--background-color-1")),
    stop(0.5, paintOf(config, "--background-color-2")),
    stop(1, paintOf(config, "--background-color-3")),
  ].join("");
  const kind = textOf(config, "--background");
  if (kind === "radial") {
    const x = numberOf(config, "--background-x");
    const y = numberOf(config, "--background-y");
    return `<radialGradient id="bg" gradientUnits="userSpaceOnUse" cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(farthestCorner(x, y))}">${stops}</radialGradient>`;
  }
  const line = gradientLine(numberOf(config, "--background-angle"), VIEW, VIEW);
  return `<linearGradient id="bg" gradientUnits="userSpaceOnUse" ${lineAttributes(line)}>${stops}</linearGradient>`;
}

function backgroundLayer(config: AppIconConfig): string {
  if (textOf(config, "--background") === "solid") {
    const paint = paintOf(config, "--background-color-1");
    return `<rect width="${VIEW}" height="${VIEW}" fill="${paint.hex}" fill-opacity="${fmt(paint.alpha)}"/>`;
  }
  return `<rect width="${VIEW}" height="${VIEW}" fill="url(#bg)"/>`;
}

function textureDefs(config: AppIconConfig): string {
  const kind = textOf(config, "--texture");
  if (kind === "none") return "";
  const cell = VIEW / numberOf(config, "--texture-density");
  const paint = paintOf(config, "--texture-color");
  const fill = `fill="${paint.hex}" fill-opacity="${fmt((paint.alpha * numberOf(config, "--texture-opacity")) / PERCENT)}"`;
  const open = `<pattern id="tx" patternUnits="userSpaceOnUse" width="${fmt(cell)}" height="${fmt(cell)}"`;
  if (kind === "dots") {
    return `${open}><circle cx="${fmt(cell / 2)}" cy="${fmt(cell / 2)}" r="${fmt(cell * DOT_RADIUS)}" ${fill}/></pattern>`;
  }
  if (kind === "lines") {
    return `${open} patternTransform="rotate(45)"><rect width="${fmt(cell * LINE_WIDTH)}" height="${fmt(cell)}" ${fill}/></pattern>`;
  }
  const width = fmt(cell * GRID_WIDTH);
  return `${open}><rect width="${fmt(cell)}" height="${width}" ${fill}/><rect width="${width}" height="${fmt(cell)}" ${fill}/></pattern>`;
}

function haloDefs(config: AppIconConfig, index: 1 | 2): string {
  const prefix = `--halo-${index}`;
  if (!isOn(config, prefix)) return "";
  const x = numberOf(config, `${prefix}-x`);
  const y = numberOf(config, `${prefix}-y`);
  const paint = paintOf(config, `${prefix}-color`);
  const strength = numberOf(config, `${prefix}-strength`) / PERCENT;
  const reach = numberOf(config, `${prefix}-size`) / PERCENT;
  return `<radialGradient id="h${index}" gradientUnits="userSpaceOnUse" cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(farthestCorner(x, y))}">${stop(0, paint, strength)}${stop(reach, paint, 0)}</radialGradient>`;
}

function glassDefs(config: AppIconConfig): string {
  if (!isOn(config, "--glass")) return "";
  const white = { hex: WHITE, alpha: 1 };
  return `<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1">${stop(0, white, numberOf(config, "--glass-strength") / PERCENT)}${stop(GLASS_FADE, white, 0)}</linearGradient>`;
}

function glassLayer(config: AppIconConfig): string {
  if (!isOn(config, "--glass")) return "";
  const line = numberOf(config, "--glass-line") / PERCENT;
  return `<rect width="${VIEW}" height="${VIEW}" fill="url(#gl)"/><rect width="${VIEW}" height="${GLASS_LINE_HEIGHT}" fill="${WHITE}" fill-opacity="${fmt(line)}"/>`;
}

function ringLayer(config: AppIconConfig): string {
  if (!isOn(config, "--ring")) return "";
  const inset = numberOf(config, "--ring-inset");
  const side = VIEW - inset * 2;
  const radius = (numberOf(config, "--corner-radius") / PERCENT) * side;
  const paint = paintOf(config, "--ring-color");
  const opacity = (paint.alpha * numberOf(config, "--ring-opacity")) / PERCENT;
  return `<rect x="${fmt(inset)}" y="${fmt(inset)}" width="${fmt(side)}" height="${fmt(side)}" rx="${fmt(radius)}" fill="none" stroke="${paint.hex}" stroke-opacity="${fmt(opacity)}" stroke-width="${fmt(numberOf(config, "--ring-width"))}"/>`;
}

function logoScale(config: AppIconConfig): number {
  return numberOf(config, "--logo-size") / ICON_LOGO_HEIGHT;
}

function logoDefs(config: AppIconConfig): string {
  const height = numberOf(config, "--logo-size");
  const scale = logoScale(config);
  const width = ICON_LOGO_WIDTH * scale;
  const cx = HALF + numberOf(config, "--logo-x");
  const cy = HALF + numberOf(config, "--logo-y");
  const transform = `translate(${fmt(cx)} ${fmt(cy)}) rotate(${fmt(numberOf(config, "--logo-rotate"))}) translate(${fmt(-width / 2)} ${fmt(-height / 2)}) scale(${fmt(scale)})`;
  const outline = [LOGO_BODY_PATH, ...LOGO_HOLE_PATHS].map((part) => `M${part.slice(1)}`).join(" ");
  const path = `<path id="s" fill-rule="evenodd" transform="${transform}" d="${outline}"/>`;
  const line = gradientLine(numberOf(config, "--logo-angle"), ICON_LOGO_WIDTH, ICON_LOGO_HEIGHT);
  const gradient =
    textOf(config, "--logo-fill") === "gradient"
      ? `<linearGradient id="lg" gradientUnits="userSpaceOnUse" ${lineAttributes(line)}>${stop(0, paintOf(config, "--logo-color-1"))}${stop(1, paintOf(config, "--logo-color-2"))}</linearGradient>`
      : "";
  const shadow = isOn(config, "--shadow")
    ? `<filter id="fs" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${fmt(numberOf(config, "--shadow-blur") * BLUR_PER_RADIUS)}"/></filter>`
    : "";
  const glow = isOn(config, "--glow")
    ? `<filter id="fg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${fmt(numberOf(config, "--glow-blur") * BLUR_PER_RADIUS)}"/></filter>`
    : "";
  return `${path}${gradient}${shadow}${glow}`;
}

function logoLayer(config: AppIconConfig): string {
  const parts: string[] = [];
  if (isOn(config, "--shadow")) {
    const paint = paintOf(config, "--shadow-color");
    const opacity = (paint.alpha * numberOf(config, "--shadow-opacity")) / PERCENT;
    parts.push(
      `<use href="#s" fill="${paint.hex}" fill-opacity="${fmt(opacity)}" transform="translate(${fmt(numberOf(config, "--shadow-x"))} ${fmt(numberOf(config, "--shadow-y"))})" filter="url(#fs)"/>`
    );
  }
  if (isOn(config, "--glow")) {
    const paint = paintOf(config, "--glow-color");
    const opacity = (paint.alpha * numberOf(config, "--glow-opacity")) / PERCENT;
    parts.push(`<use href="#s" fill="${paint.hex}" fill-opacity="${fmt(opacity)}" filter="url(#fg)"/>`);
  }
  if (isOn(config, "--stroke")) {
    const paint = paintOf(config, "--stroke-color");
    const width = (numberOf(config, "--stroke-width") * 2) / logoScale(config);
    parts.push(
      `<use href="#s" fill="none" stroke="${paint.hex}" stroke-opacity="${fmt(paint.alpha)}" stroke-width="${fmt(width)}" stroke-linejoin="round"/>`
    );
  }
  const opacity = numberOf(config, "--logo-opacity") / PERCENT;
  if (textOf(config, "--logo-fill") === "gradient") {
    parts.push(`<use href="#s" fill="url(#lg)" fill-opacity="${fmt(opacity)}"/>`);
  } else {
    const paint = paintOf(config, "--logo-color-1");
    parts.push(`<use href="#s" fill="${paint.hex}" fill-opacity="${fmt(paint.alpha * opacity)}"/>`);
  }
  return parts.join("");
}

export function appIconSvg(config: AppIconConfig, purpose: AppIconPurpose, size: number): string {
  const clip =
    purpose === "any"
      ? `<clipPath id="shape"><rect width="${VIEW}" height="${VIEW}" rx="${fmt(numberOf(config, "--corner-radius"))}"/></clipPath>`
      : "";
  const defs = [
    backgroundDefs(config),
    textureDefs(config),
    haloDefs(config, 1),
    haloDefs(config, 2),
    glassDefs(config),
    logoDefs(config),
    clip,
  ].join("");
  const layers = [
    backgroundLayer(config),
    textOf(config, "--texture") === "none" ? "" : `<rect width="${VIEW}" height="${VIEW}" fill="url(#tx)"/>`,
    isOn(config, "--halo-2") ? `<rect width="${VIEW}" height="${VIEW}" fill="url(#h2)"/>` : "",
    isOn(config, "--halo-1") ? `<rect width="${VIEW}" height="${VIEW}" fill="url(#h1)"/>` : "",
    glassLayer(config),
    ringLayer(config),
    logoLayer(config),
  ].join("");
  const body = purpose === "any" ? `<g clip-path="url(#shape)">${layers}</g>` : layers;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${VIEW} ${VIEW}"><defs>${defs}</defs>${body}</svg>`;
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
