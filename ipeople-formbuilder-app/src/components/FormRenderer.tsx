import { useEffect } from "react";
import type { Answers, FieldSchema } from "../form/types";
import { isFieldVisible } from "../form/visibility";

type Props = {
  fields: FieldSchema[];
  answers: Answers;
  setAnswer: (fieldId: string, value: any) => void;
};

export default function FormRenderer({ fields, answers, setAnswer }: Props) {
  useEffect(() => {
    fields.forEach((f) => {
      const visible = isFieldVisible(f.visibleWhen, answers);
      if (!visible && answers[f.id] != null) {
        setAnswer(f.id, null);
      }
    });
  }, [answers, fields, setAnswer]);

  const commonStyle: React.CSSProperties = {
    padding: 10,
    width: "100%",
    borderRadius: 8,
    border: "1px solid #ccc",
  };

  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 560 }}>
      {fields.map((f) => {
        const visible = isFieldVisible(f.visibleWhen, answers);
        if (!visible) return null;

        const value = answers[f.id];

        return (
          <div key={f.id}>
            <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
              {f.label} {f.required ? <span style={{ color: "crimson" }}>*</span> : null}
            </label>

            {f.type === "text" && (
              <input
                value={(value as string) ?? ""}
                onChange={(e) => setAnswer(f.id, e.target.value)}
                style={commonStyle}
              />
            )}

            {f.type === "number" && (
              <input
                type="number"
                value={value === null || value === undefined ? "" : String(value)}
                onChange={(e) => setAnswer(f.id, e.target.value)}
                style={commonStyle}
              />
            )}

            {f.type === "date" && (
              <input
                type="date"
                value={typeof value === "string" ? value : ""}
                onChange={(e) => setAnswer(f.id, e.target.value)}
                style={commonStyle}
              />
            )}

            {f.type === "calculated" && (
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

            {f.type === "checkbox" && (
              <input
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => setAnswer(f.id, e.target.checked)}
              />
            )}

            {f.type === "select" && (
              <select
                value={(value as string) ?? ""}
                onChange={(e) => setAnswer(f.id, e.target.value)}
                style={commonStyle}
              >
                <option value="">Select...</option>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}

            {f.type === "radio" && (
              <div style={{ display: "flex", gap: 12 }}>
                {f.options?.map((o) => (
                  <label key={o.value} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <input
                      type="radio"
                      name={f.id}
                      checked={value === o.value}
                      onChange={() => setAnswer(f.id, o.value)}
                    />
                    {o.label}
                  </label>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}