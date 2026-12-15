import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import enThemeEditor from "@modules/i18n/messages/en/themeEditor.json";
import { APP_ICON_FILE } from "@theme/app-icon";
import { toHex } from "@theme/custom";
import type { ThemeDraft } from "@theme/custom";

import { makeDraft, makeEditor } from "../../VisualMode/__tests__/fixtures";
import { AppIconBuilder } from "../AppIconBuilder";
import { SECTION_DOM_PREFIX } from "../constants";

const mocks = vi.hoisted(() => ({ alignTopWithin: vi.fn(), revealNearest: vi.fn() }));

vi.mock("@utils/scroll-within", () => ({ alignTopWithin: mocks.alignTopWithin, revealNearest: mocks.revealNearest }));

const copy = enThemeEditor.appIcon;

function Harness({ draft = makeDraft(), change }: { draft?: ThemeDraft; change?: (draft: ThemeDraft) => void }) {
  const [current, setCurrent] = useState(draft);
  const editor = makeEditor({
    draft: current,
    saved: draft,
    change: (next) => {
      change?.(next);
      setCurrent(next);
    },
  });
  return <AppIconBuilder editor={editor} />;
}

function header(name: string): HTMLElement {
  const found = screen
    .getAllByRole("button")
    .find((button) => button.hasAttribute("aria-expanded") && button.textContent?.includes(name));
  if (found === undefined) throw new Error(`no header for ${name}`);
  return found;
}

describe("AppIconBuilder", () => {
  it("opens the section of a spot, closes the others and marks the spot", async () => {
    render(<Harness />);
    expect(header(copy.sections.logo.name)).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("button", { name: `Edit ${copy.sections.glass.name}` }));

    expect(header(copy.sections.glass.name)).toHaveAttribute("aria-expanded", "true");
    expect(header(copy.sections.logo.name)).toHaveAttribute("aria-expanded", "false");
    const card = header(copy.sections.glass.name).closest(`#${SECTION_DOM_PREFIX}glass`);
    expect(card).not.toBeNull();
    expect(mocks.alignTopWithin.mock.lastCall?.[0]).toBe(card);
    expect(mocks.revealNearest.mock.lastCall?.[0]).toBe(mocks.alignTopWithin.mock.lastCall?.[1]);
    expect(screen.getByRole("button", { name: `Edit ${copy.sections.glass.name}` })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  it("writes a switch into the icon file, dots the section, and takes it back out on reset", async () => {
    const change = vi.fn<(draft: ThemeDraft) => void>();
    render(<Harness change={change} />);
    await userEvent.click(screen.getByRole("button", { name: `Edit ${copy.sections.glass.name}` }));
    const row = document.querySelector<HTMLElement>('[data-icon-field="--glass"]');
    if (row === null) throw new Error("no glass row");

    await userEvent.click(within(row).getByRole("switch"));

    expect(change.mock.lastCall?.[0].files[APP_ICON_FILE]).toBe("@app-icon {\n  --glass: off;\n}\n");
    expect(within(header(copy.sections.glass.name)).getByText(enThemeEditor.bar.unsaved)).toBeInTheDocument();

    await userEvent.click(within(row).getByRole("button", { name: `Reset ${copy.fields["--glass"].label}` }));

    expect(change.mock.lastCall?.[0].files[APP_ICON_FILE]).toBe("@app-icon {\n}\n");
  });

  it("keeps a translucent color's opacity when a new hue is picked, and shows it", async () => {
    const change = vi.fn<(draft: ThemeDraft) => void>();
    const halfAlpha = "80";
    const start = toHex({ l: 0.9, c: 0.1, h: 170, alpha: 1 });
    const picked = toHex({ l: 0.3, c: 0.05, h: 250, alpha: 1 });
    const draft = makeDraft(undefined, {
      [APP_ICON_FILE]: `@app-icon {\n  --halo-1-color: ${start}${halfAlpha};\n}\n`,
    });
    render(<Harness draft={draft} change={change} />);
    await userEvent.click(screen.getByRole("button", { name: `Edit ${copy.sections.halo1.name}` }));
    const row = document.querySelector<HTMLElement>('[data-icon-field="--halo-1-color"]');
    if (row === null) throw new Error("no halo color row");

    expect(within(row).getByText(`${start} 50% opaque`)).toBeInTheDocument();

    const picker = row.querySelector<HTMLInputElement>('input[type="color"]');
    if (picker === null) throw new Error("no picker");
    fireEvent.input(picker, { target: { value: picked } });

    expect(change.mock.lastCall?.[0].files[APP_ICON_FILE]).toContain(`--halo-1-color: ${picked}${halfAlpha};`);
  });

  it("puts each section's toggle inside a heading, so its subsections nest under it", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: `Edit ${copy.sections.background.name}` }));

    const toggle = header(copy.sections.background.name);
    expect(toggle.parentElement?.tagName).toBe("H3");
    expect(screen.getByRole("heading", { level: 4, name: copy.groups.texture })).toBeInTheDocument();
  });

  it("hides the spots when asked", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("switch", { name: copy.showSpots }));
    expect(screen.queryByRole("button", { name: `Edit ${copy.sections.glass.name}` })).not.toBeInTheDocument();
  });
});
