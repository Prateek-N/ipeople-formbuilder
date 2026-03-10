export type AnswerValue = string | number | boolean | null;
export type Answers = Record<string, AnswerValue>;

/**
 * One rule (a single IF condition)
 */
export type VisibilityRule =
  | { fieldId: string; op: "equals"; value: string | number | boolean }
  | { fieldId: string; op: "isTrue" }
  | { fieldId: string; op: "isFalse" };

/**
 * Multiple rules combined with AND / OR
 * match = "all" => AND
 * match = "any" => OR
 */
export type VisibilityConditions = {
  match: "all" | "any";
  rules: VisibilityRule[];
};

/**
 * ✅ Skip Logic (Wednesday)
 * If conditions match, jump to another field
 */
export type SkipRule = {
  conditions: VisibilityConditions;
  goToFieldId: string;
};

export type SkipLogic = {
  rules: SkipRule[];
};

/**
 * ✅ Calculated Fields (Thursday)
 */
export type CalcOperator =
  | "add"
  | "subtract"
  | "multiply"
  | "divide"
  | "diffDays"
  | "diffYears";

export type CalculatedConfig = {
  operator: CalcOperator;
  deps: string[];
  precision?: number;
};

export type FieldType =
  | "text"
  | "number"
  | "date"
  | "select"
  | "radio"
  | "checkbox"
  | "calculated";

export type FieldSchema = {
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { label: string; value: string }[];

  /**
   * Conditional visibility:
   * If visibleWhen is undefined => field always visible
   * If visibleWhen.rules is empty => field always visible
   */
  visibleWhen?: VisibilityConditions;

  /**
   * ✅ Skip logic:
   * If skipLogic rules match, jump to goToFieldId
   */
  skipLogic?: SkipLogic;

  /**
   * ✅ Only used when type === "calculated"
   */
  calculated?: CalculatedConfig;
};