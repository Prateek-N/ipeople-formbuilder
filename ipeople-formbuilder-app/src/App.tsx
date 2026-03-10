import { useEffect, useState } from "react";
import FileUploadField from "./components/FileUploadField";
import FilePreviewList from "./components/FilePreviewList";
import SignatureField from "./components/SignatureField";
import StepFormRenderer from "./components/StepFormRenderer";
import type { Answers, FieldSchema } from "./form/types";
import { isFieldVisible } from "./form/visibility";
import { computeCalculatedValue } from "./form/calculations";

// Helper to safely validate "required" text-like values
function isBlank(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim().length === 0;
  return false;
}

function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [signature, setSignature] = useState<string | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [answers, setAnswers] = useState<Answers>({
    undergradDone: "no",
    agree: false,
    universityName: null,
    graduationYear: null,
    graduationStartYear: null,
    graduationEndYear: null,
    studyDurationYears: null,
  });

  function setAnswer(fieldId: string, value: any) {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
  }

  const yearOptions = [
    { label: "2018", value: "2018" },
    { label: "2019", value: "2019" },
    { label: "2020", value: "2020" },
    { label: "2021", value: "2021" },
    { label: "2022", value: "2022" },
    { label: "2023", value: "2023" },
    { label: "2024", value: "2024" },
    { label: "2025", value: "2025" },
    { label: "2026", value: "2026" },
  ];

  const [fields] = useState<FieldSchema[]>([
    {
      id: "undergradDone",
      label: "Did you finish your undergraduation?",
      type: "radio",
      required: true,
      options: [
        { label: "Yes", value: "yes" },
        { label: "No", value: "no" },
      ],
      skipLogic: {
        rules: [
          {
            conditions: {
              match: "all",
              rules: [{ fieldId: "undergradDone", op: "equals", value: "no" }],
            },
            goToFieldId: "agree",
          },
        ],
      },
    },
    {
      id: "universityName",
      label: "University Name",
      type: "text",
      required: true,
      visibleWhen: {
        match: "all",
        rules: [{ fieldId: "undergradDone", op: "equals", value: "yes" }],
      },
    },
    {
      id: "graduationYear",
      label: "Graduation Year",
      type: "select",
      required: true,
      visibleWhen: {
        match: "all",
        rules: [{ fieldId: "undergradDone", op: "equals", value: "yes" }],
      },
      options: [
        { label: "2020", value: "2020" },
        { label: "2021", value: "2021" },
        { label: "2022", value: "2022" },
        { label: "2023", value: "2023" },
        { label: "2024", value: "2024" },
        { label: "Other", value: "other" },
      ],
    },
    {
      id: "graduationStartYear",
      label: "Graduation Start Year",
      type: "select",
      required: true,
      visibleWhen: {
        match: "all",
        rules: [{ fieldId: "undergradDone", op: "equals", value: "yes" }],
      },
      options: yearOptions,
    },
    {
      id: "graduationEndYear",
      label: "Graduation End Year",
      type: "select",
      required: true,
      visibleWhen: {
        match: "all",
        rules: [{ fieldId: "undergradDone", op: "equals", value: "yes" }],
      },
      options: yearOptions,
    },
    {
      id: "studyDurationYears",
      label: "Years of Study",
      type: "calculated",
      visibleWhen: {
        match: "all",
        rules: [{ fieldId: "undergradDone", op: "equals", value: "yes" }],
      },
      calculated: {
        operator: "subtract",
        deps: ["graduationEndYear", "graduationStartYear"],
        precision: 0,
      },
    },
    {
      id: "agree",
      label: "I agree to provide a signature",
      type: "checkbox",
    },
  ]);

  useEffect(() => {
    setAnswers((prev) => {
      let hasChanges = false;
      const next = { ...prev };

      for (const field of fields) {
        if (field.type === "calculated" && field.calculated) {
          const computed = computeCalculatedValue(field.calculated, prev);

          if (next[field.id] !== computed) {
            next[field.id] = computed;
            hasChanges = true;
          }
        }
      }

      return hasChanges ? next : prev;
    });
  }, [fields, answers.graduationStartYear, answers.graduationEndYear]);

  const educationFieldsVisible = isFieldVisible(
    {
      match: "all",
      rules: [{ fieldId: "undergradDone", op: "equals", value: "yes" }],
    },
    answers
  );

  const signatureVisible = isFieldVisible(
    {
      match: "all",
      rules: [{ fieldId: "agree", op: "isTrue" }],
    },
    answers
  );

  function handleSubmit() {
    setSubmitAttempted(true);

    const errors: string[] = [];

    if (files.length === 0) {
      errors.push("Upload Documents is required.");
    }

    if (educationFieldsVisible) {
      if (isBlank(answers.universityName)) {
        errors.push("University Name is required.");
      }

      if (isBlank(answers.graduationYear)) {
        errors.push("Graduation Year is required.");
      }

      if (isBlank(answers.graduationStartYear)) {
        errors.push("Graduation Start Year is required.");
      }

      if (isBlank(answers.graduationEndYear)) {
        errors.push("Graduation End Year is required.");
      }

      const startYear = Number(answers.graduationStartYear);
      const endYear = Number(answers.graduationEndYear);

      if (
        !isBlank(answers.graduationStartYear) &&
        !isBlank(answers.graduationEndYear) &&
        endYear < startYear
      ) {
        errors.push("Graduation End Year cannot be earlier than Graduation Start Year.");
      }
    }

    if (signatureVisible && !signature) {
      errors.push("Signature is required.");
    }

    if (errors.length > 0) {
      alert(errors.join("\n"));
      return;
    }

    alert(
      `Form is valid ✅ Ready to submit!

Years of Study: ${answers.studyDurationYears ?? "N/A"}`
    );
  }

  return (
    <div style={{ padding: 20, maxWidth: 900 }}>
      <h1 style={{ fontSize: 56 }}>Form Builder</h1>

      <hr style={{ margin: "20px 0" }} />

      <h2>File Upload Field</h2>

      <FileUploadField
        label="Upload Documents"
        multiple={true}
        maxFileSizeMB={5}
        acceptedTypes={["application/pdf", "image/png", "image/jpeg"]}
        required={true}
        onChange={(f) => setFiles(f)}
      />

      <FilePreviewList
        files={files}
        onRemoveAtIndex={(index) => setFiles((prev) => prev.filter((_, i) => i !== index))}
      />

      <div style={{ marginTop: 16 }}>
        <strong>Files selected:</strong> {files.length}
      </div>

      <hr style={{ margin: "30px 0" }} />

      <StepFormRenderer fields={fields} answers={answers} setAnswer={setAnswer} />

      <hr style={{ margin: "30px 0" }} />

      {signatureVisible && (
        <>
          <h2>Signature Field</h2>

          <SignatureField
            label="Sign Here"
            value={signature}
            required={true}
            showError={submitAttempted}
            onChange={(dataUrl) => setSignature(dataUrl)}
          />

          {signature && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 600 }}>Saved Signature Preview:</div>
              <img
                src={signature}
                alt="signature"
                style={{ border: "1px solid #ddd", borderRadius: 8, maxWidth: "100%" }}
              />
            </div>
          )}

          <hr style={{ margin: "30px 0" }} />
        </>
      )}

      <button onClick={handleSubmit}>Submit</button>
    </div>
  );
}

export default App;