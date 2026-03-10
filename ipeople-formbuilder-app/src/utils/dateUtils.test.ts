import { describe, it, expect } from "vitest";
import { toDateOnlyString, fromDateOnlyString } from "./dateUtils";

describe("Date Utils", () => {
  it("should convert Date to YYYY-MM-DD", () => {
    const date = new Date(2026, 1, 23);
    expect(toDateOnlyString(date)).toBe("2026-02-23");
  });

  it("should convert string to Date correctly", () => {
    const date = fromDateOnlyString("2026-02-23");
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(1);
    expect(date.getDate()).toBe(23);
  });

  it("should handle leap year date", () => {
    const date = new Date(2024, 1, 29);
    expect(toDateOnlyString(date)).toBe("2024-02-29");
  });

  it("should not shift date due to timezone", () => {
    const original = "2026-12-31";
    const date = fromDateOnlyString(original);
    const result = toDateOnlyString(date);
    expect(result).toBe(original);
  });
});