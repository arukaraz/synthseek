import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TicketLink } from "../TicketLink";

describe("TicketLink", () => {
  it("opens the ticket page in a new tab without handing it the opener", () => {
    render(<TicketLink url="https://tickets.example/a" artistName="Justice" date="Nov 20, 2026" />);

    const link = screen.getByRole("link", { name: "Tickets for Justice on Nov 20, 2026" });
    expect(link).toHaveAttribute("href", "https://tickets.example/a");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent("Tickets");
  });

  it("keeps its name when it shrinks to the glyph", () => {
    render(<TicketLink url="https://tickets.example/a" artistName="Justice" date="Nov 20, 2026" compact />);

    const link = screen.getByRole("link", { name: "Tickets for Justice on Nov 20, 2026" });
    expect(link).not.toHaveTextContent("Tickets");
  });

  it("draws nothing for a show the source gave no ticket page for", () => {
    const { container } = render(<TicketLink url={null} artistName="Justice" date="Nov 20, 2026" />);

    expect(container).toBeEmptyDOMElement();
  });
});
