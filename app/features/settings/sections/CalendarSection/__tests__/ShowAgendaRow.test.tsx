import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createShow } from "@test/factories";

import { ShowAgendaRow } from "../components/ShowAgendaRow";

const FAR_AND_POSTPONED = createShow({ status: "postponed", distanceKm: 412, near: false });

describe("ShowAgendaRow", () => {
  it("gives the status and the distance a column of their own on a wide list, and lets both wrap", () => {
    render(<ShowAgendaRow show={FAR_AND_POSTPONED} hasCity layout="wide" />);

    const status = screen.getByText("Postponed");
    const distance = screen.getByText("Outside your distance").parentElement;
    for (const cell of [status, distance]) {
      expect(cell).toHaveClass("break-words");
      expect(cell).not.toHaveClass("truncate");
    }
  });

  it("puts the status and the distance under the place on a narrow list", () => {
    render(<ShowAgendaRow show={FAR_AND_POSTPONED} hasCity layout="narrow" />);

    expect(screen.getByText("Postponed · Outside your distance")).toHaveClass("break-words");
  });
});
