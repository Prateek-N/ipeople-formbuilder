import { describe, test, expect } from "vitest";
import { isFieldVisible } from "../form/visibility";

describe("Visibility Logic", () => {
  test("field is visible when no conditions exist", () => {
    expect(isFieldVisible(undefined, {})).toBe(true);
  });

  test("field is visible when equals rule matches", () => {
    const conditions = {
      match: "all" as const,
      rules: [{ fieldId: "undergradDone", op: "equals" as const, value: "yes" }],
    };

    const answers = { undergradDone: "yes" };

    expect(isFieldVisible(conditions, answers)).toBe(true);
  });

  test("field is hidden when equals rule does not match", () => {
    const conditions = {
      match: "all" as const,
      rules: [{ fieldId: "undergradDone", op: "equals" as const, value: "yes" }],
    };

    const answers = { undergradDone: "no" };

    expect(isFieldVisible(conditions, answers)).toBe(false);
  });

  test("isTrue rule works correctly", () => {
    const conditions = {
      match: "all" as const,
      rules: [{ fieldId: "agree", op: "isTrue" as const }],
    };

    const answers = { agree: true };

    expect(isFieldVisible(conditions, answers)).toBe(true);
  });

  test("match any works when one rule passes", () => {
    const conditions = {
      match: "any" as const,
      rules: [
        { fieldId: "undergradDone", op: "equals" as const, value: "yes" },
        { fieldId: "agree", op: "isTrue" as const },
      ],
    };

    const answers = { undergradDone: "no", agree: true };

    expect(isFieldVisible(conditions, answers)).toBe(true);
  });
});