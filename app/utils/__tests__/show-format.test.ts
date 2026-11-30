import { describe, expect, it } from "vitest";

import { createShow, createShowCity } from "@test/factories";
import {
  cityLabel,
  isFarShow,
  radiusLabel,
  showDateLabel,
  showDateLine,
  showDayNumber,
  showDistanceLabel,
  showMonthLabel,
  showPlace,
  showStatusLabel,
  showTown,
} from "@utils/show-format";

describe("where a show is", () => {
  it("names the town with its country and leaves out what the source did not give", () => {
    expect(showTown(createShow())).toBe("Monterrey, MX");
    expect(showTown(createShow({ countryCode: null }))).toBe("Monterrey");
    expect(showTown(createShow({ city: null, countryCode: null }))).toBe("");
  });

  it("puts the venue before the town and falls back to whichever one exists", () => {
    expect(showPlace(createShow())).toBe("Arena Monterrey · Monterrey, MX");
    expect(showPlace(createShow({ venue: null }))).toBe("Monterrey, MX");
    expect(showPlace(createShow({ city: null, countryCode: null }))).toBe("Arena Monterrey");
  });

  it("labels a city with its region and country", () => {
    expect(cityLabel(createShowCity())).toBe("Monterrey, Nuevo León, MX");
    expect(cityLabel(createShowCity({ region: null }))).toBe("Monterrey, MX");
  });
});

describe("what a show's state reads as", () => {
  it("says nothing for an ordinary scheduled show", () => {
    expect(showStatusLabel(createShow())).toBeNull();
  });

  it("flags a show the member has not seen before", () => {
    expect(showStatusLabel(createShow({ isNew: true }))).toBe("New");
  });

  it("lets a change of plans outrank New", () => {
    expect(showStatusLabel(createShow({ status: "cancelled", isNew: true }))).toBe("Cancelled");
    expect(showStatusLabel(createShow({ status: "postponed" }))).toBe("Postponed");
    expect(showStatusLabel(createShow({ status: "rescheduled" }))).toBe("Rescheduled");
  });
});

describe("how far a show is", () => {
  it("says nothing while the member has no city", () => {
    expect(showDistanceLabel(createShow({ near: false }), false)).toBeNull();
    expect(isFarShow(createShow({ near: false }), false)).toBe(false);
  });

  it("gives the distance of a show inside the member's range", () => {
    expect(showDistanceLabel(createShow({ distanceKm: 12 }), true)).toBe("12 km from you");
    expect(isFarShow(createShow(), true)).toBe(false);
  });

  it("says a show with no coordinates in the member's city is in their city", () => {
    expect(showDistanceLabel(createShow({ distanceKm: null, near: true, inCity: true }), true)).toBe("In your city");
  });

  it("says nothing about the distance of a show it cannot place, as for a member who chose anywhere", () => {
    expect(showDistanceLabel(createShow({ distanceKm: null, near: true, inCity: false }), true)).toBeNull();
  });

  it("marks a show beyond the range as outside it", () => {
    expect(showDistanceLabel(createShow({ distanceKm: 900, near: false }), true)).toBe("Outside your distance");
    expect(isFarShow(createShow({ near: false }), true)).toBe(true);
  });

  it("labels a range in kilometres and no range as anywhere", () => {
    expect(radiusLabel(300)).toBe("300 km");
    expect(radiusLabel(null)).toBe("Anywhere");
  });
});

describe("when a show is", () => {
  it("reads the venue's own calendar day, whatever the viewer's time zone", () => {
    expect(showDateLabel("2026-11-01")).toBe("Nov 1, 2026");
    expect(showMonthLabel("2026-11-01")).toBe("Nov");
    expect(showDayNumber("2026-11-01")).toBe("1");
  });

  it("shows a day it cannot read as it came instead of an invalid date", () => {
    expect(showDateLabel("soon")).toBe("soon");
    expect(showDateLabel("2026-11")).toBe("2026-11");
    expect(showDateLabel("2026-11-18-01")).toBe("2026-11-18-01");
  });

  it("adds a show's state to its date line only when it has one", () => {
    expect(showDateLine(createShow())).toBe("Show on Nov 18, 2026");
    expect(showDateLine(createShow({ status: "cancelled" }))).toBe("Show on Nov 18, 2026 · Cancelled");
  });
});
