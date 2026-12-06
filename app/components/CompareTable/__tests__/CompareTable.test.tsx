import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CompareFactRow } from "../CompareFactRow";
import { CompareTable } from "../CompareTable";

describe("CompareTable", () => {
  it("heads a table of facts with one heading over the values, leaving no column without a name", () => {
    render(
      <CompareTable caption="Its tags" leftHeading="Its tags" rightHeading={null}>
        <CompareFactRow label="Title" value="Dime la razón" />
      </CompareTable>
    );

    const headings = within(screen.getAllByRole("row")[0]).getAllByRole("columnheader");
    expect(headings.map((heading) => heading.textContent)).toEqual(["Field", "Its tags"]);
    expect(headings[1]).toHaveAttribute("colspan", "3");
  });

  it("heads a comparison with both sides and the verdict between them", () => {
    render(
      <CompareTable caption="Compare" leftHeading="We found" rightHeading="This file">
        <CompareFactRow label="Title" value="Dime la razón" />
      </CompareTable>
    );

    const headings = within(screen.getAllByRole("row")[0]).getAllByRole("columnheader");
    expect(headings.map((heading) => heading.textContent)).toEqual(["Field", "We found", "Matches", "This file"]);
  });
});
