import type { Answers, VisibilityConditions, VisibilityRule } from "./types";

function evaluateRule(rule: VisibilityRule, answers: Answers): boolean {
  const actual = answers[rule.fieldId];

  if (rule.op === "equals") return actual === rule.value;
  if (rule.op === "isTrue") return actual === true;
  if (rule.op === "isFalse") return actual === false;

  return true;
}

/**
 * Returns true if the field should be visible.
 */
export function isFieldVisible(
  conditions: VisibilityConditions | undefined,
  answers: Answers
): boolean {
  // No conditions => always show
  if (!conditions) return true;

  // No rules => always show
  if (!conditions.rules || conditions.rules.length === 0) return true;

  const results = conditions.rules.map((r) => evaluateRule(r, answers));

  // AND / OR behavior
  if (conditions.match === "all") return results.every(Boolean);
  return results.some(Boolean);
}