import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import enSettings from "@modules/i18n/messages/en/settings.json";

const state = vi.hoisted(() => {
  const push = vi.fn();
  const replace = vi.fn();
  return {
    pathname: "/settings/account",
    search: "",
    isAdmin: true,
    isLoading: false,
    push,
    replace,
    router: { push, replace },
  };
});

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => state.router,
  useSearchParams: () => new URLSearchParams(state.search),
}));

vi.mock("@modules/providers/AuthProvider", () => ({
  useAuthContext: () => ({ isAdmin: state.isAdmin, isLoading: state.isLoading, currentUser: null }),
}));

vi.mock("@hooks/api/queries/useMaintenanceCounts", () => ({
  useMaintenanceCounts: () => ({ data: undefined }),
}));

vi.mock("../../../hooks/usePresetAttention", () => ({
  usePresetAttention: () => ({ own: false, server: false, members: false }),
}));

vi.mock("@hooks/api/queries/useSystemStatus", () => ({
  useSystemStatus: () => ({ data: undefined }),
}));

vi.mock("@hooks/api/mutations/jobs/useTriggerJob", () => ({
  useTriggerJob: () => ({ mutate: vi.fn() }),
}));

vi.mock("@hooks/ui/player", () => ({
  usePlayerDock: () => "hidden",
}));

import { ContentShell } from "@components/ContentShell";

import { SaveBar } from "../../SaveBar";
import { SEARCH_INPUT_ID } from "../../SettingsSearch";
import { SettingsShell } from "../SettingsShell";

const shell = enSettings.shell;

function renderShell(child = <p>page body</p>) {
  render(<SettingsShell>{child}</SettingsShell>);
  const content = screen.getByTestId("settings-content");
  return {
    sidebar: screen.getByRole("navigation", { name: shell.sidebar.ariaLabel }),
    main: content,
  };
}

beforeEach(() => {
  state.pathname = "/settings/account";
  state.search = "";
  state.isAdmin = true;
  state.isLoading = false;
  state.push.mockReset();
  state.replace.mockReset();
});

function searchBox(): HTMLElement {
  return screen.getByRole("textbox", { name: shell.search.label });
}

describe("SettingsShell search carried by a link", () => {
  it("puts the text of the link in the search and lists what it matches", () => {
    state.pathname = "/settings";
    state.search = "q=theme";
    renderShell();

    expect(searchBox()).toHaveValue("theme");
    expect(screen.queryByText(shell.sidebar.groups.you)).not.toBeInTheDocument();
    expect(state.replace).not.toHaveBeenCalled();
  });

  it("starts empty, with the sections listed, when the link carries no text", () => {
    renderShell();

    expect(searchBox()).toHaveValue("");
    expect(screen.getByText(shell.sidebar.groups.you)).toBeInTheDocument();
  });

  it("leaves a page's own search alone: the text is read at the settings root only", async () => {
    state.pathname = "/settings/calendar/following";
    state.search = "q=radio";
    renderShell();

    expect(searchBox()).toHaveValue("");
    expect(screen.getByText(shell.sidebar.groups.you)).toBeInTheDocument();

    await userEvent.type(searchBox(), "plex");
    await userEvent.clear(searchBox());

    expect(state.replace).not.toHaveBeenCalled();
  });

  it("keeps the text when the root hands over to a page, as a desktop does", () => {
    state.pathname = "/settings";
    state.search = "q=theme";
    const view = render(<SettingsShell>page</SettingsShell>);

    state.pathname = "/settings/overview";
    state.search = "";
    view.rerender(<SettingsShell>page</SettingsShell>);

    expect(searchBox()).toHaveValue("theme");
  });

  it("takes the text of a second link while the settings stay open", () => {
    state.pathname = "/settings";
    state.search = "q=theme";
    const view = render(<SettingsShell>page</SettingsShell>);

    state.search = "q=plex";
    view.rerender(<SettingsShell>page</SettingsShell>);

    expect(searchBox()).toHaveValue("plex");
  });

  it("drops the text from the address once the search is edited, so the link is not applied twice", async () => {
    state.pathname = "/settings";
    state.search = "q=theme";
    renderShell();

    await userEvent.clear(searchBox());

    expect(searchBox()).toHaveValue("");
    expect(state.replace).toHaveBeenCalledWith("/settings", { scroll: false });
  });

  it("leaves the address alone when the search was typed here", async () => {
    renderShell();

    await userEvent.type(searchBox(), "plex");

    expect(searchBox()).toHaveValue("plex");
    expect(state.replace).not.toHaveBeenCalled();
  });
});

describe("SettingsShell layout", () => {
  it("shows only the sidebar on a phone at the settings root", () => {
    state.pathname = "/settings";
    const { sidebar, main } = renderShell();
    expect(sidebar).toHaveClass("flex");
    expect(sidebar).not.toHaveClass("hidden");
    expect(main).toHaveClass("hidden", "md:flex");
  });

  it("shows only the page on a phone below the root", () => {
    const { sidebar, main } = renderShell();
    expect(sidebar).toHaveClass("hidden", "md:flex");
    expect(main).toHaveClass("flex");
    expect(main).not.toHaveClass("hidden");
  });

  it("renders the page inside the content region", () => {
    const { main } = renderShell();
    expect(main).toHaveTextContent("page body");
  });

  it("leaves the one main landmark of the page to the content shell around it", () => {
    render(
      <ContentShell>
        <SettingsShell>
          <p>page body</p>
        </SettingsShell>
      </ContentShell>
    );
    const mains = screen.getAllByRole("main");
    expect(mains).toHaveLength(1);
    expect(mains[0]).toHaveTextContent("page body");
  });

  it("hosts the page save bar for dirty cards on the page", () => {
    renderShell(<SaveBar isDirty isSaving={false} onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("region", { name: shell.saveBar.region })).toBeInTheDocument();
  });
});

describe("SettingsShell access", () => {
  it("shows a member the access denied page on a server page", () => {
    state.isAdmin = false;
    state.pathname = "/settings/download/sources";
    renderShell();
    expect(screen.getByRole("heading", { name: shell.accessDenied.title })).toBeInTheDocument();
    expect(screen.queryByText("page body")).not.toBeInTheDocument();
  });

  it("shows an admin the server page", () => {
    state.pathname = "/settings/download/sources";
    renderShell();
    expect(screen.getByText("page body")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: shell.accessDenied.title })).not.toBeInTheDocument();
  });

  it("shows a member their own pages", () => {
    state.isAdmin = false;
    state.pathname = "/settings/connections/services";
    renderShell();
    expect(screen.getByText("page body")).toBeInTheDocument();
  });

  it("does not deny access while the session is still loading", () => {
    state.isAdmin = false;
    state.isLoading = true;
    state.pathname = "/settings/members";
    renderShell();
    expect(screen.getByText("page body")).toBeInTheDocument();
  });
});

describe("SettingsShell shortcuts", () => {
  it("opens the palette on Ctrl+K", async () => {
    renderShell();
    expect(screen.queryByRole("dialog", { name: shell.palette.title })).not.toBeInTheDocument();
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("dialog", { name: shell.palette.title })).toBeInTheDocument();
  });

  it("focuses the sidebar search on /", async () => {
    renderShell();
    await userEvent.keyboard("/");
    const search = document.getElementById(SEARCH_INPUT_ID);
    expect(search).not.toBeNull();
    expect(search).toHaveFocus();
    expect(search).toHaveValue("");
  });

  it("leaves / to the field being typed in", async () => {
    renderShell(<input aria-label="other field" />);
    const other = screen.getByRole("textbox", { name: "other field" });
    await userEvent.click(other);
    await userEvent.keyboard("/");
    expect(other).toHaveFocus();
    expect(other).toHaveValue("/");
  });
});
