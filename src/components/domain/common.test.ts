import { describe, expect, it } from "vitest";
import { localToday } from "./common";

describe("localToday", () => {
  it("formats the local calendar date, zero-padded", () => {
    expect(localToday(new Date(2026, 0, 5, 9, 30))).toBe("2026-01-05");
  });

  it("uses the local date rather than the UTC date near midnight", () => {
    const lateEvening = new Date(2026, 11, 4, 23, 59);
    const earlyMorning = new Date(2026, 11, 4, 0, 1);
    expect(localToday(lateEvening)).toBe("2026-12-04");
    expect(localToday(earlyMorning)).toBe("2026-12-04");
  });
});
