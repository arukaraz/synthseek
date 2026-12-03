import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "@modules/i18n";
import enSettings from "@modules/i18n/messages/en/settings.json";

import { createMockQuery, type MockQueryResult } from "@test/mocks/trpc.mock";

import { makeEntry } from "@features/settings/components/PatchNotes/__tests__/fixtures";

type WhatsNewData = { entry: ReturnType<typeof makeEntry> | null; pending: boolean; mediaPath: string | null };

const auth = { isAdmin: true };
const dismiss = vi.fn();
let whatsNewQuery: MockQueryResult<WhatsNewData | undefined> = createMockQuery<WhatsNewData | undefined>(undefined);

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: auth.isAdmin, currentUser: null, isLoading: false }),
}));

vi.mock("@hooks/api/queries/useWhatsNew", () => ({
  useWhatsNew: () => whatsNewQuery,
}));

vi.mock("@hooks/api/mutations/updates/useDismissWhatsNew", () => ({
  useDismissWhatsNew: () => ({ mutate: dismiss }),
}));

import { TimelineEntry } from "../TimelineEntry";

beforeAll(() => {
  i18n.addResourceBundle("en", "settings", enSettings, true, true);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  auth.isAdmin = true;
  whatsNewQuery = createMockQuery<WhatsNewData | undefined>(undefined);
});

const noteEntry = makeEntry({ sections: [{ category: "feature", items: ["new thing"] }] });
const SHOWN = [
  {
    title: "The Stage",
    body: "Your music, full screen.",
    media: { type: "video" as const, file: "stage.mp4", alt: "The Stage full screen" },
  },
];

const MEDIA_PATH = "/api/whats-new/media/2.1.0";

function announce(entry: ReturnType<typeof makeEntry>, pending: boolean) {
  whatsNewQuery = createMockQuery<WhatsNewData | undefined>({ entry, pending, mediaPath: MEDIA_PATH });
}

describe("TimelineEntry", () => {
  it("renders the version tag and title for the latest variant", () => {
    render(<TimelineEntry entry={noteEntry} variant="latest" />);
    expect(screen.getByText(`v${noteEntry.version}`)).toBeInTheDocument();
    expect(screen.getByText(noteEntry.title)).toBeInTheDocument();
  });

  it("shows the new badge for the latest and new variants", () => {
    const { rerender } = render(<TimelineEntry entry={noteEntry} variant="latest" />);
    expect(screen.getByText(enSettings.updates.badge.new)).toBeInTheDocument();

    rerender(<TimelineEntry entry={noteEntry} variant="new" />);
    expect(screen.getByText(enSettings.updates.badge.new)).toBeInTheDocument();
  });

  it("shows the current badge for the current variant", () => {
    render(<TimelineEntry entry={noteEntry} variant="current" />);
    expect(screen.getByText(enSettings.updates.badge.current)).toBeInTheDocument();
    expect(screen.queryByText(enSettings.updates.badge.new)).not.toBeInTheDocument();
  });

  it("renders the entry body inline for non-past variants", () => {
    render(<TimelineEntry entry={noteEntry} variant="current" />);
    expect(screen.getByText("new thing")).toBeInTheDocument();
  });

  it("keeps the past variant body collapsed until expanded", async () => {
    render(<TimelineEntry entry={noteEntry} variant="past" />);

    const toggle = screen.getByRole("button", { name: enSettings.updates.notes.expand });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("new thing")).not.toBeInTheDocument();

    await userEvent.click(toggle);

    const collapse = screen.getByRole("button", { name: enSettings.updates.notes.collapse });
    expect(collapse).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("new thing")).toBeInTheDocument();
  });

  it("collapses the past variant body again on a second click", async () => {
    render(<TimelineEntry entry={noteEntry} variant="past" />);

    await userEvent.click(screen.getByRole("button", { name: enSettings.updates.notes.expand }));
    await userEvent.click(screen.getByRole("button", { name: enSettings.updates.notes.collapse }));

    expect(screen.queryByText("new thing")).not.toBeInTheDocument();
  });

  it.each(["latest", "current", "past"] as const)(
    "gives a %s entry a button that opens that update's own What's new with its video",
    async (variant) => {
      const entry = makeEntry({ version: "2.1.0", title: "An older release", highlights: SHOWN });
      announce(entry, false);
      const { container } = render(<TimelineEntry entry={entry} variant={variant} />);

      await userEvent.click(screen.getByRole("button", { name: enSettings.updates.whatsNew.open }));

      const dialog = screen.getByRole("dialog", { name: enSettings.updates.whatsNew.heading });
      expect(dialog).toHaveTextContent("v2.1.0");
      expect(dialog).toHaveTextContent("The Stage");
      expect(container.ownerDocument.querySelector(`video[src="${MEDIA_PATH}/stage.mp4"]`)).not.toBeNull();
    }
  );

  it("gives no What's new button to an update whose What's new has no picture or video", () => {
    const plain = [{ title: "Presets for requests", body: "Save how you like to request." }];
    announce(noteEntry, false);
    const { rerender } = render(<TimelineEntry entry={noteEntry} variant="latest" />);
    expect(screen.queryByRole("button", { name: enSettings.updates.whatsNew.open })).not.toBeInTheDocument();

    const plainEntry = makeEntry({ highlights: plain });
    announce(plainEntry, false);
    rerender(<TimelineEntry entry={plainEntry} variant="past" />);
    expect(screen.queryByRole("button", { name: enSettings.updates.whatsNew.open })).not.toBeInTheDocument();

    const mixedEntry = makeEntry({ highlights: [...plain, ...SHOWN] });
    announce(mixedEntry, false);
    rerender(<TimelineEntry entry={mixedEntry} variant="past" />);
    expect(screen.getByRole("button", { name: enSettings.updates.whatsNew.open })).toBeInTheDocument();
  });

  it("gives no What's new button to an update other than the announced one, since only its media is served", () => {
    announce(makeEntry({ version: "2.3.0", highlights: SHOWN }), false);
    render(<TimelineEntry entry={makeEntry({ version: "2.2.0", highlights: SHOWN })} variant="past" />);

    expect(screen.queryByRole("button", { name: enSettings.updates.whatsNew.open })).not.toBeInTheDocument();
  });

  it("gives no What's new button while the announced update has no media path", () => {
    const entry = makeEntry({ version: "2.3.0", highlights: SHOWN });
    whatsNewQuery = createMockQuery<WhatsNewData | undefined>({ entry, pending: false, mediaPath: null });
    render(<TimelineEntry entry={entry} variant="latest" />);

    expect(screen.queryByRole("button", { name: enSettings.updates.whatsNew.open })).not.toBeInTheDocument();
  });

  it("gives a member no What's new button, since What's new is for administrators", () => {
    auth.isAdmin = false;
    const entry = makeEntry({ highlights: SHOWN });
    announce(entry, false);
    render(<TimelineEntry entry={entry} variant="latest" />);

    expect(screen.queryByRole("button", { name: enSettings.updates.whatsNew.open })).not.toBeInTheDocument();
  });

  it("marks the announced update as seen when its What's new closes only while it is pending", async () => {
    const entry = makeEntry({ version: "2.3.0", highlights: SHOWN });
    announce(entry, false);
    const { rerender } = render(<TimelineEntry entry={entry} variant="latest" />);

    await userEvent.click(screen.getByRole("button", { name: enSettings.updates.whatsNew.open }));
    await userEvent.keyboard("{Escape}");
    expect(dismiss).not.toHaveBeenCalled();

    announce(entry, true);
    rerender(<TimelineEntry entry={entry} variant="latest" />);
    await userEvent.click(screen.getByRole("button", { name: enSettings.updates.whatsNew.open }));
    await userEvent.keyboard("{Escape}");
    expect(dismiss).toHaveBeenCalledWith({ version: "2.3.0" });
  });
});
