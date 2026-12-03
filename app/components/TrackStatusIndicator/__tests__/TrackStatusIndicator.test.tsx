import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { FailureReason, RequestStatus } from "@api/__generated__/types";
import i18n from "@modules/i18n";

import enComponents from "@modules/i18n/messages/en/components.json";
import enStatus from "@modules/i18n/messages/en/status.json";

import { TrackStatusIndicator } from "../TrackStatusIndicator";

beforeAll(() => {
  i18n.addResourceBundle("en", "status", enStatus, true, true);
  i18n.addResourceBundle("en", "components", enComponents, true, true);
});

afterEach(() => {
  cleanup();
});

describe("TrackStatusIndicator", () => {
  it.each(FailureReason.options)("renders a translated label for the %s failure reason", (reason) => {
    render(<TrackStatusIndicator status={RequestStatus.enum.failed} failureReason={reason} />);

    expect(screen.getByText(enStatus.failureReason[reason].label)).toBeInTheDocument();
    expect(screen.queryByText(`failureReason.${reason}.label`)).not.toBeInTheDocument();
  });

  it("names the reason popover after the failure label", async () => {
    const [reason] = FailureReason.options;
    const label = enStatus.failureReason[reason].label;
    render(<TrackStatusIndicator status={RequestStatus.enum.failed} failureReason={reason} />);

    await userEvent.click(screen.getByRole("button", { name: `More info: ${label}` }));

    expect(await screen.findByRole("dialog", { name: label })).toBeInTheDocument();
  });

  it("puts a detail in the label's own column, under the label rather than under the icon", () => {
    render(<TrackStatusIndicator status={RequestStatus.enum.complete} detail="3mo ago" />);

    const detail = screen.getByText("3mo ago");
    expect(detail).toHaveClass("col-start-2");
    expect(detail.parentElement).toHaveClass("grid");
  });

  it("keeps a single row when there is no detail", () => {
    const { container } = render(<TrackStatusIndicator status={RequestStatus.enum.complete} />);

    expect(container.firstElementChild).toHaveClass("flex");
    expect(container.firstElementChild).not.toHaveClass("grid");
  });

  it("falls back to the status label when there is no failure reason", () => {
    render(<TrackStatusIndicator status={RequestStatus.enum.failed} />);

    expect(screen.getByText(enStatus.request.failed.label)).toBeInTheDocument();
  });
});
