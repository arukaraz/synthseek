import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";

import enSettings from "@modules/i18n/messages/en/settings.json";

import { createMockMutation } from "@test/mocks/trpc.mock";

import { ENGINE_DEFAULTS, WANTED_TIMING_DEFAULTS } from "../defaults";
import type { WantedCardProps } from "../types";

const update = createMockMutation();

vi.mock("@hooks/api/mutations/settings/useUpdateEngine", () => ({
  useUpdateEngineWanted: () => update,
}));

import { WantedCard } from "../WantedCard";

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const timing = WANTED_TIMING_DEFAULTS;

const initial: WantedCardProps["initial"] = { enabled: false, perRunCap: 10, maxAttempts: 8, timing };

const on: WantedCardProps["initial"] = { ...initial, enabled: true };

const field = (label: string) => screen.getByRole("spinbutton", { name: label });

const unit = (label: string) => screen.getByRole("button", { name: new RegExp(`${label}, unit`) });

const group = (name: string) => within(screen.getByRole("group", { name }));

async function type(label: string, value: string) {
  await userEvent.clear(field(label));
  await userEvent.type(field(label), value);
  await userEvent.tab();
}

async function savedTiming() {
  await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));
  await waitFor(() => expect(update.mutateAsync).toHaveBeenCalledTimes(1));
  return update.mutateAsync.mock.calls[0][0].timing;
}

describe("WantedCard", () => {
  it("renders the card title and controls seeded from the fetched group", () => {
    render(<WantedCard initial={initial} />);

    expect(screen.getByText(enSettings.wanted.title)).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: enSettings.wanted.enabled.label })).not.toBeChecked();
    expect(screen.getByLabelText(enSettings.wanted.perRunCap.ariaLabel)).toHaveValue(10);
    expect(screen.getByLabelText(enSettings.wanted.maxAttempts.ariaLabel)).toHaveValue(8);
  });

  it("saves the full group draft when only the toggle changed", async () => {
    render(<WantedCard initial={{ enabled: false, perRunCap: 25, maxAttempts: 3, timing }} />);

    await userEvent.click(screen.getByRole("switch", { name: enSettings.wanted.enabled.label }));
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(update.mutateAsync).toHaveBeenCalledWith({ enabled: true, perRunCap: 25, maxAttempts: 3, timing });
    });
  });

  it("saves the full group draft when only a numeric field changed", async () => {
    render(<WantedCard initial={on} />);

    fireEvent.change(screen.getByLabelText(enSettings.wanted.perRunCap.ariaLabel), { target: { value: "30" } });
    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));

    await waitFor(() => {
      expect(update.mutateAsync).toHaveBeenCalledWith({ enabled: true, perRunCap: 30, maxAttempts: 8, timing });
    });
  });

  it("resets every field to the engine defaults", async () => {
    render(
      <WantedCard initial={{ enabled: true, perRunCap: 25, maxAttempts: 3, timing: { ...timing, download: [] } }} />
    );

    await userEvent.click(screen.getAllByRole("button", { name: enSettings.shell.resetDefaults.label })[0]);

    expect(field("Download problem, Retry 1 after")).toHaveValue(6);
    expect(screen.getByRole("switch", { name: enSettings.wanted.enabled.label })).not.toBeChecked();
    expect(screen.getByLabelText(enSettings.wanted.perRunCap.ariaLabel)).toHaveValue(ENGINE_DEFAULTS.wanted.perRunCap);
    expect(screen.getByLabelText(enSettings.wanted.maxAttempts.ariaLabel)).toHaveValue(
      ENGINE_DEFAULTS.wanted.maxAttempts
    );
  });

  it("reverts the draft when cancel is pressed", async () => {
    render(<WantedCard initial={initial} />);

    await userEvent.click(screen.getByRole("switch", { name: enSettings.wanted.enabled.label }));
    expect(screen.getByRole("button", { name: enSettings.shell.saveBar.save })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.cancel }));

    expect(screen.queryByRole("button", { name: enSettings.shell.saveBar.save })).not.toBeInTheDocument();
    expect(screen.getByRole("switch", { name: enSettings.wanted.enabled.label })).not.toBeChecked();
  });
});

describe("WantedCard retry timing", () => {
  it("warns before the intervals and locks them while the sweep is off", () => {
    render(<WantedCard initial={initial} />);

    expect(screen.getByText("Change these at your own risk")).toBeInTheDocument();
    expect(field("Not found, Older releases")).toBeDisabled();
    expect(unit("Download problem, Retry 1 after")).toBeDisabled();
    for (const add of screen.getAllByRole("button", { name: "Add a retry" })) expect(add).toBeDisabled();
  });

  it("corrects an interval under one hour to one hour when the field is left", async () => {
    render(<WantedCard initial={on} />);

    await type("Download problem, Retry 1 after", "0");

    expect(field("Download problem, Retry 1 after")).toHaveValue(1);
    expect((await savedTiming()).download[0]).toEqual({ value: 1, unit: "hours" });
  });

  it("shows the default beside a changed interval and only there", async () => {
    render(<WantedCard initial={on} />);
    expect(screen.queryByText(/^Default:/)).not.toBeInTheDocument();

    await type("Download problem, Retry 1 after", "8");

    expect(screen.getAllByText(/^Default:/)).toHaveLength(1);
    expect(screen.getByText("Default: 6 hours")).toBeInTheDocument();
  });

  it("raises older releases with a newer one, and only once the field is left", async () => {
    render(<WantedCard initial={on} />);
    const newest = field("Not found, Released in the last month");

    await userEvent.clear(newest);
    await userEvent.type(newest, "9");
    expect(field("Not found, Released in the last 3 months")).toHaveValue(4);
    await userEvent.tab();

    expect((await savedTiming()).notFound).toEqual({
      month: { value: 9, unit: "days" },
      quarter: { value: 9, unit: "days" },
      year: { value: 9, unit: "days" },
      older: { value: 14, unit: "days" },
    });
  });

  it("returns an older release to the interval above it when it is set shorter", async () => {
    render(<WantedCard initial={on} />);

    await type("Not found, Released in the last year", "1");

    expect((await savedTiming()).notFound.year).toEqual({ value: 4, unit: "days" });
  });

  it("caps an interval at the most its unit allows when the unit changes", async () => {
    render(<WantedCard initial={{ ...on, timing: { ...timing, download: [{ value: 700, unit: "hours" }] } }} />);

    await userEvent.click(unit("Download problem, Retry 1 after"));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "days" }));

    expect((await savedTiming()).download).toEqual([{ value: 365, unit: "days" }]);
  });

  it("adds a retry up to five per group and takes one away", async () => {
    render(<WantedCard initial={on} />);
    const download = group("Download problem");

    for (let added = 0; added < 3; added += 1) {
      await userEvent.click(download.getByRole("button", { name: "Add a retry" }));
    }

    expect(download.queryByRole("button", { name: "Add a retry" })).not.toBeInTheDocument();
    expect(download.getAllByText("Added by you")).toHaveLength(3);

    await userEvent.click(download.getByRole("button", { name: "Download problem, Remove retry 1" }));
    expect(await savedTiming()).toMatchObject({
      download: [
        { value: 24, unit: "hours" },
        { value: 24, unit: "hours" },
        { value: 24, unit: "hours" },
        { value: 24, unit: "hours" },
      ],
    });
  });

  it("never lets the refused limit fall below the retries listed", async () => {
    render(<WantedCard initial={{ ...on, timing: { ...timing, refused: { ...timing.refused, stopAfter: 2 } } }} />);
    const refused = group("Site refused");

    await userEvent.click(refused.getByRole("button", { name: "Add a retry" }));
    expect(field("Site refused, Stop after")).toHaveValue(3);

    await type("Site refused, Stop after", "1");
    expect((await savedTiming()).refused.stopAfter).toBe(3);
  });

  it("puts only the intervals back with the section's own reset", async () => {
    render(<WantedCard initial={{ ...on, perRunCap: 25, timing: { ...timing, download: [] } }} />);

    await userEvent.click(screen.getAllByRole("button", { name: enSettings.shell.resetDefaults.label })[1]);

    expect(field("Download problem, Retry 1 after")).toHaveValue(6);
    expect(screen.getByLabelText(enSettings.wanted.perRunCap.ariaLabel)).toHaveValue(25);
  });
});
