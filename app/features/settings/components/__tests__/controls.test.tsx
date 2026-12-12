import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Music } from "lucide-react";
import { useState } from "react";

import "@test/mocks/next.mock";

import { SegmentedControl } from "@components/ui/SegmentedControl";

import { SaveBar } from "../SaveBar";
import { SettingsCard } from "../SettingsCard";
import { SettingsNumberInput } from "../SettingsNumberInput";
import { SettingsSecretInput } from "../SettingsSecretInput";
import { SettingsTabs } from "../SettingsTabs";
import { SECRET_SENTINEL, TYPED_SECRET } from "../constants";

import enSettings from "@modules/i18n/messages/en/settings.json";

const measured = vi.hoisted(() => ({ suffixWidth: 0 }));

vi.mock("@hooks/ui/useElementWidth", () => ({ useElementWidth: () => [vi.fn(), measured.suffixWidth] }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  measured.suffixWidth = 0;
});

describe("SettingsNumberInput", () => {
  it("leaves the value clear of its unit, however wide the unit is", () => {
    measured.suffixWidth = 44;
    render(<SettingsNumberInput value={30} onChange={vi.fn()} suffix="days" ariaLabel="count" />);

    expect(screen.getByLabelText("count").style.paddingRight).toBe("44px");
  });

  it("reserves no room when there is no unit", () => {
    measured.suffixWidth = 44;
    render(<SettingsNumberInput value={30} onChange={vi.fn()} ariaLabel="count" />);

    expect(screen.getByLabelText("count").style.paddingRight).toBe("");
  });

  it("asks for the numeric keyboard unless a decimal one is requested", () => {
    const { rerender } = render(<SettingsNumberInput value={1} onChange={vi.fn()} ariaLabel="count" />);
    expect(screen.getByLabelText("count")).toHaveAttribute("inputmode", "numeric");

    rerender(<SettingsNumberInput value={1} onChange={vi.fn()} inputMode="decimal" ariaLabel="count" />);
    expect(screen.getByLabelText("count")).toHaveAttribute("inputmode", "decimal");
  });

  it("renders the current value and a suffix", () => {
    render(<SettingsNumberInput value={42} onChange={vi.fn()} suffix="ms" ariaLabel="count" />);
    expect(screen.getByLabelText("count")).toHaveValue(42);
    expect(screen.getByText("ms")).toBeInTheDocument();
  });

  it("renders an empty input for a non-finite value", () => {
    render(<SettingsNumberInput value={Number.NaN} onChange={vi.fn()} ariaLabel="count" />);
    expect(screen.getByLabelText("count")).toHaveValue(null);
  });

  it("propagates finite changes", () => {
    const onChange = vi.fn();
    render(<SettingsNumberInput value={1} onChange={onChange} ariaLabel="count" />);
    fireEvent.change(screen.getByLabelText("count"), { target: { value: "5" } });
    expect(onChange).toHaveBeenCalledWith(5);
  });

  it("clamps to max on blur", () => {
    const onChange = vi.fn();
    render(<SettingsNumberInput value={5} onChange={onChange} min={0} max={10} ariaLabel="count" />);
    const input = screen.getByLabelText("count");
    fireEvent.change(input, { target: { value: "99" } });
    fireEvent.blur(input, { target: { value: "99" } });
    expect(onChange).toHaveBeenLastCalledWith(10);
  });

  it("goes back to the number it held when it loses focus emptied, and changes nothing", async () => {
    const onChange = vi.fn();
    render(<SettingsNumberInput value={5} onChange={onChange} min={3} ariaLabel="count" />);
    const input = screen.getByLabelText("count");
    await userEvent.clear(input);
    expect(input).toHaveValue(null);
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(input).toHaveValue(5);
  });

  it("takes its minimum when it loses focus emptied and holds no number to go back to", () => {
    const onChange = vi.fn();
    render(<SettingsNumberInput value={Number.NaN} onChange={onChange} min={3} ariaLabel="count" />);
    fireEvent.blur(screen.getByLabelText("count"), { target: { value: "" } });
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it("holds a whole number when a fraction is typed, while it is typed and once it loses focus", async () => {
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState(4);
      return (
        <SettingsNumberInput
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
          min={1}
          max={50}
          ariaLabel="count"
        />
      );
    }
    render(<Controlled />);
    const input = screen.getByLabelText("count");

    await userEvent.clear(input);
    await userEvent.type(input, "2.5");
    expect(input).toHaveValue(2.5);
    expect(onChange).toHaveBeenLastCalledWith(3);
    await userEvent.tab();

    expect(input).toHaveValue(3);
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it("keeps a fraction where the field takes decimals", () => {
    const onChange = vi.fn();
    render(<SettingsNumberInput value={1} onChange={onChange} inputMode="decimal" ariaLabel="size" />);
    const input = screen.getByLabelText("size");
    fireEvent.change(input, { target: { value: "1.25" } });
    fireEvent.blur(input, { target: { value: "1.25" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(1.25);
  });

  it("clamps to min on blur when below the floor", () => {
    const onChange = vi.fn();
    render(<SettingsNumberInput value={5} onChange={onChange} min={2} max={10} ariaLabel="count" />);
    fireEvent.blur(screen.getByLabelText("count"), { target: { value: "-4" } });
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  it("lets a number be deleted and another typed in its place", async () => {
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState(1440);
      return (
        <SettingsNumberInput
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
          min={5}
          max={1440}
          ariaLabel="count"
        />
      );
    }
    render(<Controlled />);
    const input = screen.getByLabelText("count");

    await userEvent.clear(input);
    expect(input).toHaveValue(null);
    await userEvent.type(input, "45");
    await userEvent.tab();

    expect(input).toHaveValue(45);
    expect(onChange).toHaveBeenLastCalledWith(45);
  });

  it("shows the stored value again once the field loses focus", async () => {
    render(<SettingsNumberInput value={30} onChange={vi.fn()} ariaLabel="count" />);
    const input = screen.getByLabelText("count");

    await userEvent.clear(input);
    await userEvent.tab();

    expect(input).toHaveValue(30);
  });
});

describe("SettingsSecretInput", () => {
  it("masks a typed value and toggles visibility", async () => {
    render(<SettingsSecretInput value="secret" onChange={vi.fn()} source={TYPED_SECRET} ariaLabel="token" />);
    const input = screen.getByLabelText("token");
    expect(input).toHaveAttribute("type", "password");

    await userEvent.click(screen.getByLabelText(enSettings.shell.secretInput.reveal));
    expect(input).toHaveAttribute("type", "text");

    await userEvent.click(screen.getByLabelText(enSettings.shell.secretInput.hide));
    expect(input).toHaveAttribute("type", "password");
  });

  it("propagates changes", () => {
    const onChange = vi.fn();
    render(<SettingsSecretInput value="" onChange={onChange} source={TYPED_SECRET} ariaLabel="token" />);
    fireEvent.change(screen.getByLabelText("token"), { target: { value: "abc" } });
    expect(onChange).toHaveBeenCalledWith("abc");
  });

  it("fetches a saved secret to show it, without touching the form, and masks it again on hide", async () => {
    const reveal = vi.fn().mockResolvedValue("real-saved-key");
    const onChange = vi.fn();
    render(
      <SettingsSecretInput
        value={SECRET_SENTINEL}
        onChange={onChange}
        source={{ kind: "stored", reveal }}
        ariaLabel="token"
      />
    );
    const input = screen.getByLabelText("token");

    await userEvent.click(screen.getByLabelText(enSettings.shell.secretInput.reveal));
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveValue("real-saved-key");
    expect(reveal).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.click(screen.getByLabelText(enSettings.shell.secretInput.hide));
    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveValue(SECRET_SENTINEL);
  });

  it("does not ask the server for a value the user typed over the saved one", async () => {
    const reveal = vi.fn();
    render(
      <SettingsSecretInput value="new-key" onChange={vi.fn()} source={{ kind: "stored", reveal }} ariaLabel="token" />
    );

    await userEvent.click(screen.getByLabelText(enSettings.shell.secretInput.reveal));

    expect(screen.getByLabelText("token")).toHaveValue("new-key");
    expect(reveal).not.toHaveBeenCalled();
  });

  it("stays hidden when the saved secret cannot be fetched", async () => {
    const reveal = vi.fn().mockRejectedValue(new Error("forbidden"));
    render(
      <SettingsSecretInput
        value={SECRET_SENTINEL}
        onChange={vi.fn()}
        source={{ kind: "stored", reveal }}
        ariaLabel="token"
      />
    );

    await userEvent.click(screen.getByLabelText(enSettings.shell.secretInput.reveal));

    const input = screen.getByLabelText("token");
    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveValue(SECRET_SENTINEL);
    expect(screen.getByLabelText(enSettings.shell.secretInput.reveal)).toBeEnabled();
  });

  it("hands an edit of the revealed secret to the form as typed", async () => {
    const onChange = vi.fn();
    render(
      <SettingsSecretInput
        value={SECRET_SENTINEL}
        onChange={onChange}
        source={{ kind: "stored", reveal: vi.fn().mockResolvedValue("abc") }}
        ariaLabel="token"
      />
    );

    await userEvent.click(screen.getByLabelText(enSettings.shell.secretInput.reveal));
    fireEvent.change(screen.getByLabelText("token"), { target: { value: "abcd" } });

    expect(onChange).toHaveBeenCalledWith("abcd");
  });
});

describe("SegmentedControl", () => {
  it("renders options and reports the active one", () => {
    render(
      <SegmentedControl
        value="a"
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
        onChange={vi.fn()}
        ariaLabel="choice"
      />
    );
    expect(screen.getByRole("radio", { name: "Alpha" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveAttribute("aria-checked", "false");
  });

  it("invokes onChange when selecting an option", async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        value="a"
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
        onChange={onChange}
      />
    );
    await userEvent.click(screen.getByRole("radio", { name: "Beta" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("turns off only the option marked disabled", async () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        value="a"
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta", disabled: true },
        ]}
        onChange={onChange}
      />
    );
    expect(screen.getByRole("radio", { name: "Alpha" })).toBeEnabled();
    expect(screen.getByRole("radio", { name: "Beta" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "Beta" }).className).toContain("opacity-40");
    expect(screen.getByRole("radio", { name: "Alpha" }).className).not.toContain("opacity-40");
    await userEvent.click(screen.getByRole("radio", { name: "Beta" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps a wholly disabled control at full strength, as before options could be turned off", () => {
    render(<SegmentedControl value="a" options={[{ value: "a", label: "Alpha" }]} onChange={vi.fn()} disabled />);
    expect(screen.getByRole("radio", { name: "Alpha" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "Alpha" }).className).not.toContain("opacity-40");
  });

  it("stretches to the full width only as a block", () => {
    const options = [{ value: "a", label: "Alpha" }];
    const { rerender } = render(<SegmentedControl value="a" options={options} onChange={vi.fn()} />);
    expect(screen.getByRole("radiogroup").className).toContain("inline-flex");
    rerender(<SegmentedControl value="a" options={options} onChange={vi.fn()} block />);
    expect(screen.getByRole("radiogroup").className).toContain("w-full");
    expect(screen.getByRole("radiogroup").className).not.toContain("inline-flex");
  });
});

describe("SaveBar", () => {
  it("renders nothing when not dirty and not saving", () => {
    const { container } = render(<SaveBar isDirty={false} isSaving={false} onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("invokes save and cancel handlers when dirty", async () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();
    render(<SaveBar isDirty isSaving={false} onSave={onSave} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.save }));
    expect(onSave).toHaveBeenCalledOnce();

    await userEvent.click(screen.getByRole("button", { name: enSettings.shell.saveBar.cancel }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("shows the saving label and disables actions while saving", () => {
    render(<SaveBar isDirty isSaving onSave={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("button", { name: enSettings.shell.saveBar.saving })).toBeDisabled();
  });
});

describe("SettingsCard", () => {
  it("renders the title, inline description, and children", () => {
    render(
      <SettingsCard title="My card" description="Short description">
        <span>body</span>
      </SettingsCard>
    );
    expect(screen.getByRole("heading", { name: /My card/ })).toBeInTheDocument();
    expect(screen.getByText("Short description")).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("renders the optional marker and trailing content", () => {
    render(
      <SettingsCard title="Optional card" optional trailing={<button type="button">Action</button>}>
        <span>body</span>
      </SettingsCard>
    );
    expect(screen.getByText(enSettings.shell.card.optional)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Action" })).toBeInTheDocument();
  });

  it("collapses a long description into a tooltip trigger", () => {
    const longDescription = "x".repeat(80);
    render(
      <SettingsCard title="Long card" description={longDescription}>
        <span>body</span>
      </SettingsCard>
    );
    expect(screen.queryByText(longDescription)).not.toBeInTheDocument();
  });
});

describe("SettingsTabs", () => {
  it("renders tabs and marks the active one based on the pathname", () => {
    render(
      <SettingsTabs
        ariaLabel="Sections"
        items={[
          { href: "/", label: "Home", icon: Music },
          { href: "/other", label: "Other", icon: Music },
        ]}
      />
    );

    const homeLink = screen.getByRole("link", { name: /Home/ });
    expect(homeLink).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Other/ })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("navigation", { name: "Sections" })).toBeInTheDocument();
  });

  it("shows a count only when it is above zero", () => {
    render(
      <SettingsTabs
        ariaLabel="Sections"
        items={[
          { href: "/a", label: "Waiting", icon: Music, count: 4 },
          { href: "/b", label: "Clear", icon: Music, count: 0 },
        ]}
      />
    );

    expect(screen.getByRole("link", { name: /Waiting/ })).toHaveTextContent("4");
    expect(screen.getByRole("link", { name: /Clear/ })).not.toHaveTextContent("0");
  });

  it("brings the active tab into view when the strip is narrower than its tabs", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.tagName === "NAV") return new DOMRect(0, 0, 390, 44);
      if (this.getAttribute("aria-current") === "page") return new DOMRect(340, 0, 120, 40);
      return new DOMRect(0, 0, 0, 0);
    });

    render(
      <SettingsTabs
        ariaLabel="Sections"
        items={[
          { href: "/other", label: "Other", icon: Music },
          { href: "/", label: "Home", icon: Music },
        ]}
      />
    );

    expect(screen.getByRole("navigation", { name: "Sections" }).scrollLeft).toBe(70);
  });

  it("brings the active tab back into view when a count that arrives late pushes it past the edge", () => {
    const activeBox = { left: 250 };
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.tagName === "NAV") return new DOMRect(0, 0, 390, 44);
      if (this.getAttribute("aria-current") === "page") return new DOMRect(activeBox.left, 0, 120, 40);
      return new DOMRect(0, 0, 0, 0);
    });
    const tabs = (waiting: number | undefined) => (
      <SettingsTabs
        ariaLabel="Sections"
        items={[
          { href: "/other", label: "Other", icon: Music, count: waiting },
          { href: "/", label: "Home", icon: Music },
        ]}
      />
    );

    const { rerender } = render(tabs(undefined));
    expect(screen.getByRole("navigation", { name: "Sections" }).scrollLeft).toBe(0);

    activeBox.left = 338;
    rerender(tabs(75));

    expect(screen.getByRole("navigation", { name: "Sections" }).scrollLeft).toBe(68);
  });

  it.each([
    ["an attention mark arrives", { attention: true }],
    ["a label changes", { label: "Andere" }],
  ])("brings the active tab back into view when %s and pushes it past the edge", (_what, later) => {
    const activeBox = { left: 250 };
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      if (this.tagName === "NAV") return new DOMRect(0, 0, 390, 44);
      if (this.getAttribute("aria-current") === "page") return new DOMRect(activeBox.left, 0, 120, 40);
      return new DOMRect(0, 0, 0, 0);
    });
    const tabs = (first: { label?: string; attention?: boolean }) => (
      <SettingsTabs
        ariaLabel="Sections"
        items={[
          { href: "/other", label: "Other", icon: Music, attention: false, ...first },
          { href: "/", label: "Home", icon: Music },
        ]}
      />
    );

    const { rerender } = render(tabs({}));
    expect(screen.getByRole("navigation", { name: "Sections" }).scrollLeft).toBe(0);

    activeBox.left = 300;
    rerender(tabs(later));

    expect(screen.getByRole("navigation", { name: "Sections" }).scrollLeft).toBe(30);
  });
});
