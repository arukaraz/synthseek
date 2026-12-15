import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import enThemeEditor from "@modules/i18n/messages/en/themeEditor.json";
import { APP_ICON_FILE } from "@theme/app-icon";
import type { ThemeDraft } from "@theme/custom";

import { makeDraft, makeEditor } from "../../VisualMode/__tests__/fixtures";
import { AppIconBuilder } from "../AppIconBuilder";

const mocks = vi.hoisted(() => ({ alignTopWithin: vi.fn() }));

vi.mock("@utils/scroll-within", () => ({ alignTopWithin: mocks.alignTopWithin }));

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
    expect(mocks.alignTopWithin.mock.lastCall?.[0]).toBe(header(copy.sections.glass.name).parentElement);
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

  it("hides the spots when asked", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("switch", { name: copy.showSpots }));
    expect(screen.queryByRole("button", { name: `Edit ${copy.sections.glass.name}` })).not.toBeInTheDocument();
  });
});
