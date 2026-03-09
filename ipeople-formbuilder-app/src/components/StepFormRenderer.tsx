import { useEffect, useMemo, useState } from "react";
import type { Answers, FieldSchema, SkipRule } from "../form/types";
import { isFieldVisible } from "../form/visibility";

type Props = {
  fields: FieldSchema[];
  answers: Answers;
  setAnswer: (fieldId: string, value: any) => void;
};

function findFieldIndex(fields: FieldSchema[], fieldId: string) {
  return fields.findIndex((f) => f.id === fieldId);
}

function ruleMatches(rule: SkipRule, answers: Answers) {
  return isFieldVisible(rule.conditions, answers);
}

export default function StepFormRenderer({ fields, answers, setAnswer }: Props) {
  const visibleFieldIds = useMemo(() => {
    return fields
      .filter((f) => isFieldVisible(f.visibleWhen, answers))
      .map((f) => f.id);
  }, [fields, answers]);

  const [currentVisibleIndex, setCurrentVisibleIndex] = useState(0);

  // keep index safe when visible steps shrink/grow
  useEffect(() => {
    if (currentVisibleIndex >= visibleFieldIds.length) {
      setCurrentVisibleIndex(0);
    }
  }, [currentVisibleIndex, visibleFieldIds.length]);

  // clear hidden field answers
  useEffect(() => {
    fields.forEach((f) => {
      const visible = isFieldVisible(f.visibleWhen, answers);
      if (!visible && answers[f.id] != null) {
        setAnswer(f.id, null);
      }
    });
  }, [answers, fields, setAnswer]);

  const currentFieldId = visibleFieldIds[currentVisibleIndex];
  const currentField = fields.find((f) => f.id === currentFieldId);

  function goNext() {
    if (!currentField) return;

    const skipRules = currentField.skipLogic?.rules ?? [];
    for (const r of skipRules) {
      if (ruleMatches(r, answers)) {
        const destIndexInAll = findFieldIndex(fields, r.goToFieldId);
        if (destIndexInAll === -1) continue;

        const destId = fields[destIndexInAll].id;
        const destVisibleIndex = visibleFieldIds.indexOf(destId);
        if (destVisibleIndex !== -1) {
          setCurrentVisibleIndex(destVisibleIndex);
          return;
        }
      }
    }

    if (currentVisibleIndex < visibleFieldIds.length - 1) {
      setCurrentVisibleIndex((i) => i + 1);
    }
  }

  function goBack() {
    if (currentVisibleIndex > 0) {
      setCurrentVisibleIndex((i) => i - 1);
    }
  }

  if (!currentField) {
    return <div>No fields to display.</div>;
  }

  const value = answers[currentField.id];

  const commonStyle: React.CSSProperties = {
    padding: 10,
    width: "100%",
    borderRadius: 8,
    border: "1px solid #ccc",
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <div style={{ marginBottom: 10, color: "#555" }}>
        Step {currentVisibleIndex + 1} of {visibleFieldIds.length}
      </div>

      <div>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
          {currentField.label}{" "}
          {currentField.required ? <span style={{ color: "crimson" }}>*</span> : null}
        </label>

        {currentField.type === "text" && (
          <input
            value={(value as string) ?? ""}
            onChange={(e) => setAnswer(currentField.id, e.target.value)}
            style={commonStyle}
          />
        )}

        {currentField.type === "number" && (
          <input
            type="number"
            value={value === null || value === undefined ? "" : String(value)}
            onChange={(e) => setAnswer(currentField.id, e.target.value)}
            style={commonStyle}
          />
        )}

        {currentField.type === "date" && (
          <input
            type="date"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => setAnswer(currentField.id, e.target.value)}
            style={commonStyle}
          />
        )}

        {currentField.type === "calculated" && (
          <input
            readOnly
            value={value === null || value === undefined ? "" : String(value)}
            style={{
              ...commonStyle,
              background: "#f5f5f5",
              cursor: "not-allowed",
            }}
          />
        )}

        {currentField.type === "checkbox" && (
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => setAnswer(currentField.id, e.target.checked)}
          />
        )}

        {currentField.type === "select" && (
          <select
            value={(value as string) ?? ""}
            onChange={(e) => setAnswer(currentField.id, e.target.value)}
            style={commonStyle}
          >
            <option value="">Select...</option>
            {currentField.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}

        {currentField.type === "radio" && (
          <div style={{ display: "flex", gap: 12 }}>
            {currentField.options?.map((o) => (
              <label key={o.value} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input
                  type="radio"
                  name={currentField.id}
                  checked={value === o.value}
                  onChange={() => setAnswer(currentField.id, o.value)}
                />
                {o.label}
              </label>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
        <button type="button" onClick={goBack} disabled={currentVisibleIndex === 0}>
          Back
        </button>

        <button
          type="button"
          onClick={goNext}
          disabled={currentVisibleIndex >= visibleFieldIds.length - 1}
        >
          Next
        </button>
      </div>
    </div>
  );
}