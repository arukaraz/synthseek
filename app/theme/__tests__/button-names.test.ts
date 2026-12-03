// @vitest-environment node
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  ACCESSIBILITY_ATTRIBUTES,
  TEXT_SIZE_ATTRIBUTE,
  TEXT_SIZE_SCALES,
  TEXT_SIZES,
  type TextSize,
} from "@modules/accessibility";

const THEME = join(resolve(process.cwd(), "app"), "theme");
const CSS = readFileSync(join(THEME, "utilities", "accessibility.css"), "utf8");
const PLAYER = readFileSync(join(THEME, "utilities", "player.css"), "utf8");
const INDEX = readFileSync(join(THEME, "index.css"), "utf8");
const ATTRIBUTE = `:root[${ACCESSIBILITY_ATTRIBUTES.buttonNames}="on"]`;

function remOf(pattern: RegExp, source: string): number {
  return Number(pattern.exec(source)?.[1]);
}

function ruleFor(selector: string): string {
  const start = CSS.indexOf(selector);
  if (start === -1) return "";
  return CSS.slice(start, CSS.indexOf("}", start) + 1);
}

describe("the button names stylesheet", () => {
  it("keeps the name hidden everywhere the setting is not on", () => {
    expect(ruleFor("[data-icon-button-name] {")).toContain("display: none");
  });

  it("shows the name only under the root attribute the setting writes", () => {
    expect(ruleFor(`${ATTRIBUTE} [data-icon-button] [data-icon-button-name]`)).toContain("display: block");
    expect(CSS).not.toMatch(/(^|\n)\[data-icon-button-name\] \{[^}]*display: (block|inline)/);
  });

  it("lets the button grow to hold its name instead of clipping it", () => {
    const rule = ruleFor(`${ATTRIBUTE} [data-icon-button] {`);

    expect(rule).toContain("width: auto");
    expect(rule).toContain("height: auto");
  });

  it("lets a row of buttons wrap instead of overflowing", () => {
    expect(ruleFor(`${ATTRIBUTE} :has(> [data-icon-button])`)).toContain("flex-wrap: wrap");
  });

  it("writes a player control's name from its own attribute, and only while the setting is on", () => {
    expect(ruleFor(`${ATTRIBUTE} [data-button-name]::after`)).toContain("content: attr(data-button-name)");
    expect(CSS.match(/content: attr\(data-button-name\)/g)).toHaveLength(1);
    expect(CSS).not.toMatch(/(^|\n)\[data-button-name\]/);
  });

  it("puts the name of a filled round control under it instead of growing the control", () => {
    expect(ruleFor(`${ATTRIBUTE} [data-button-name]:not([data-button-name-below])`)).toContain("width: auto");
    expect(ruleFor(`${ATTRIBUTE} [data-button-name-below]::after`)).toContain("position: absolute");
  });

  it("sets the wide player bar's height only while the setting is on", () => {
    const owners = [...CSS.matchAll(/([^{}]+)\{[^{}]*--height-player-bar-wide/g)].map((match) => match[1]?.trim());

    expect(owners).toHaveLength(TEXT_SIZES.length * 2);
    for (const owner of owners) expect(owner?.startsWith(ATTRIBUTE)).toBe(true);
    expect(CSS).not.toContain(`:root[${ACCESSIBILITY_ATTRIBUTES.mode}="on"] [data-placement="dock"]`);
  });

  it("writes the attribute the primitive and the root agree on", () => {
    expect(ACCESSIBILITY_ATTRIBUTES.buttonNames).toBe("data-a11y-names");
  });
});

describe("the wide player bar's height with button names on", () => {
  const container = remOf(/--container-player:\s*([\d.]+)rem;/, INDEX);
  const gap = remOf(/@media \(min-width: 40rem\) \{\s*\.player-metrics \{\s*--player-dock-gap:\s*([\d.]+)rem;/, PLAYER);

  function thresholdFor(size: TextSize, height: string): number | undefined {
    const root =
      size === "normal"
        ? `${ATTRIBUTE}:not([${TEXT_SIZE_ATTRIBUTE}])`
        : `${ATTRIBUTE}[${TEXT_SIZE_ATTRIBUTE}="${size}"]`;
    const blocks = [
      ...CSS.matchAll(/@media \(min-width: ([\d.]+)rem\) \{\s*([^{}]+)\{\s*--height-player-bar-wide: ([\d.]+rem);/g),
    ];
    const block = blocks.find((match) => match[2]?.trim() === root && match[3] === height);
    return block?.[1] === undefined ? undefined : Number(block[1]);
  }

  it.each(TEXT_SIZES)(
    "grows the %s bar at the window width where the bar, scaled by its text size, reaches its wide layout",
    (size) => {
      expect(thresholdFor(size, "20rem")).toBe((container + 2 * gap) * TEXT_SIZE_SCALES[size]);
    }
  );

  it.each(TEXT_SIZES)("narrows the %s bar's height at a width scaled by its text size like the first", (size) => {
    const normal = thresholdFor("normal", "17rem");

    expect(normal).toBeDefined();
    expect(thresholdFor(size, "17rem")).toBe((normal ?? 0) * TEXT_SIZE_SCALES[size]);
  });
});

describe("the wide player bar with button names on", () => {
  const DOCK = `${ATTRIBUTE} [data-placement="dock"]`;

  it("lays the bar out in three rows across its whole width: the track and its actions, the transport, the volume", () => {
    expect(ruleFor(`${DOCK} > [data-names-area="bar-top"]`)).toContain("justify-content: space-between");
    expect(ruleFor(`${DOCK} > [data-names-area="bar-top"]`)).toContain("flex-wrap: wrap");
    expect(ruleFor(`${DOCK} > [data-names-area="bar-top"]`)).toContain("reading-flow: flex-visual");
    expect(ruleFor(`${DOCK} [data-bar-area="transport"] {`)).toMatch(
      /order: 1;[^}]*flex-basis: 100%;[^}]*justify-content: space-between/
    );
    expect(ruleFor(`${DOCK} [data-bar-area="volume"] {`)).toMatch(/order: 2;[^}]*flex-basis: 100%/);
    expect(ruleFor(`${DOCK} [data-bar-area="volume"] [role="slider"]`)).toContain("flex: 1");
  });

  it("lets every control be an item of its row instead of keeping a box of its own", () => {
    const start = CSS.indexOf(`${DOCK} [data-bar-area="identity"],`);
    const rule = CSS.slice(start, CSS.indexOf("}", start));

    for (const box of [
      '[data-bar-area="identity"]',
      '[data-names-area="bar-extras"]',
      '[data-bar-area="desktop-extras"]',
      "[data-transport-side]",
    ]) {
      expect(rule).toContain(`${DOCK} ${box}`);
    }
    expect(rule).toContain("display: contents");
  });

  it("puts every icon in a slot of one height with its name under it, so the icons of a row line up", () => {
    expect(ruleFor(`${DOCK} [data-button-name]:not([data-button-name-below]) {`)).toMatch(
      /grid-template-rows: 1\.5rem auto;[^}]*align-content: start/
    );
  });

  it("follows the bar's own width, not the window's, so it never mixes with the narrow bar", () => {
    const start = CSS.indexOf(`${DOCK} > [data-names-area="bar-top"]`);

    const container = remOf(/--container-player:\s*([\d.]+)rem;/, INDEX);

    expect(CSS.slice(CSS.lastIndexOf("@container", start), start)).toMatch(
      new RegExp(`^@container \\(min-width: ${container}rem\\) \\{`)
    );
  });
});
