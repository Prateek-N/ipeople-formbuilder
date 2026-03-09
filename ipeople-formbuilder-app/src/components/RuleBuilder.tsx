import type { FieldSchema, VisibilityConditions, VisibilityRule } from "../form/types";

type Props = {
  allFields: FieldSchema[];
  currentFieldId: string; // the field we are editing (don’t allow selecting itself)
  value?: VisibilityConditions;
  onChange: (next: VisibilityConditions | undefined) => void;
};

const OP_OPTIONS: VisibilityRule["op"][] = ["equals", "isTrue", "isFalse"];

export default function RuleBuilder({ allFields, currentFieldId, value, onChange }: Props) {
  const conditions: VisibilityConditions = value ?? { match: "all", rules: [] };

  const availableFields = allFields.filter((f) => f.id !== currentFieldId);

  function updateMatch(match: "all" | "any") {
    onChange({ ...conditions, match });
  }

  function addRule() {
    const firstOtherField = availableFields[0]?.id ?? "";
    const newRule: VisibilityRule = firstOtherField
      ? { fieldId: firstOtherField, op: "equals", value: "yes" }
      : { fieldId: "", op: "isTrue" };

    onChange({ ...conditions, rules: [...conditions.rules, newRule] });
  }

  function removeRule(index: number) {
    const nextRules = conditions.rules.filter((_, i) => i !== index);
    if (nextRules.length === 0) {
      onChange(undefined); // no conditions => always visible
      return;
    }
    onChange({ ...conditions, rules: nextRules });
  }

  function updateRule(index: number, next: VisibilityRule) {
    const nextRules = conditions.rules.map((r, i) => (i === index ? next : r));
    onChange({ ...conditions, rules: nextRules });
  }

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12, marginTop: 12 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <strong>Conditional Visibility</strong>

        <label style={{ marginLeft: "auto" }}>
          Match:
          <select
            style={{ marginLeft: 8 }}
            value={conditions.match}
            onChange={(e) => updateMatch(e.target.value as "all" | "any")}
          >
            <option value="all">ALL (AND)</option>
            <option value="any">ANY (OR)</option>
          </select>
        </label>
      </div>

      {conditions.rules.length === 0 ? (
        <div style={{ marginTop: 10, color: "#666" }}>No rules yet. Add one rule.</div>
      ) : (
        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>
          {conditions.rules.map((rule, idx) => (
            <div key={idx} style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span>IF</span>

              {/* Field dropdown */}
              <select
                value={rule.fieldId}
                onChange={(e) => {
                  const fieldId = e.target.value;

                  // keep op/value consistent
                  if (rule.op === "equals") {
                    updateRule(idx, { ...rule, fieldId });
                  } else {
                    updateRule(idx, { ...rule, fieldId });
                  }
                }}
              >
                {availableFields.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>

              {/* Operator dropdown */}
              <select
                value={rule.op}
                onChange={(e) => {
                  const op = e.target.value as VisibilityRule["op"];
                  if (op === "equals") updateRule(idx, { fieldId: rule.fieldId, op, value: "yes" });
                  else updateRule(idx, { fieldId: rule.fieldId, op });
                }}
              >
                {OP_OPTIONS.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>

              {/* Value input only for equals */}
              {rule.op === "equals" && (
                <input
                  placeholder="value"
                  value={String(rule.value ?? "")}
                  onChange={(e) =>
                    updateRule(idx, { fieldId: rule.fieldId, op: "equals", value: e.target.value })
                  }
                />
              )}

              <button type="button" onClick={() => removeRule(idx)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 12 }}>
        <button type="button" onClick={addRule}>
          + Add rule
        </button>
      </div>
    </div>
  );
}