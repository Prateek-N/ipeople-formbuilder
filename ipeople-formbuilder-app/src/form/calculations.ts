import type { Answers, CalculatedConfig, AnswerValue } from "./types";

function toNumber(v: AnswerValue): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function toDate(v: AnswerValue): Date | null {
  if (!v) return null;
  if (typeof v === "string") {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function roundToPrecision(value: number, precision?: number): number {
  if (typeof precision !== "number") return value;
  const factor = Math.pow(10, precision);
  return Math.round(value * factor) / factor;
}

export function computeCalculatedValue(
  config: CalculatedConfig,
  answers: Answers
): AnswerValue {
  const { operator, deps, precision } = config;
  const values = deps.map((id) => answers[id] ?? null);

  if (
    operator === "add" ||
    operator === "subtract" ||
    operator === "multiply" ||
    operator === "divide"
  ) {
    const a = toNumber(values[0]);
    const b = toNumber(values[1]);

    if (a === null || b === null) return null;

    let result: number;

    if (operator === "add") result = a + b;
    else if (operator === "subtract") result = a - b;
    else if (operator === "multiply") result = a * b;
    else {
      if (b === 0) return null;
      result = a / b;
    }

    return roundToPrecision(result, precision);
  }

  if (operator === "diffDays") {
    const start = toDate(values[0]);
    const end = toDate(values[1]);

    if (!start || !end) return null;

    const ms = end.getTime() - start.getTime();
    const days = ms / (1000 * 60 * 60 * 24);

    return roundToPrecision(days, precision);
  }

  if (operator === "diffYears") {
    const start = toDate(values[0]);
    const end = toDate(values[1]);

    if (!start || !end) return null;

    const ms = end.getTime() - start.getTime();
    const years = ms / (1000 * 60 * 60 * 24 * 365.25);

    return roundToPrecision(years, precision);
  }

  return null;
}