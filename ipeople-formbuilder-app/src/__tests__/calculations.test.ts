import { describe, test, expect } from "vitest";
import { computeCalculatedValue } from "../form/calculations";

describe("Calculated Fields", () => {
  test("subtract operator works", () => {
    const config = {
      operator: "subtract" as const,
      deps: ["end", "start"],
      precision: 0,
    };

    const answers = {
      start: "2020",
      end: "2024",
    };

    expect(computeCalculatedValue(config, answers)).toBe(4);
  });

  test("returns null when dependency missing", () => {
    const config = {
      operator: "subtract" as const,
      deps: ["end", "start"],
      precision: 0,
    };

    const answers = {
      start: "2020",
    };

    expect(computeCalculatedValue(config, answers)).toBeNull();
  });

  test("diffDays works correctly", () => {
    const config = {
      operator: "diffDays" as const,
      deps: ["start", "end"],
      precision: 0,
    };

    const answers = {
      start: "2024-01-01",
      end: "2024-01-05",
    };

    expect(computeCalculatedValue(config, answers)).toBe(4);
  });

  test("diffYears works correctly", () => {
    const config = {
      operator: "diffYears" as const,
      deps: ["start", "end"],
      precision: 0,
    };

    const answers = {
      start: "2020-01-01",
      end: "2024-01-01",
    };

    expect(computeCalculatedValue(config, answers)).toBe(4);
  });

  test("division by zero returns null", () => {
    const config = {
      operator: "divide" as const,
      deps: ["a", "b"],
      precision: 2,
    };

    const answers = {
      a: 10,
      b: 0,
    };

    expect(computeCalculatedValue(config, answers)).toBeNull();
  });
});