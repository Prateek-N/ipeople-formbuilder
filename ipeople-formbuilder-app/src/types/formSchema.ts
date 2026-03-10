export type FieldType =
  | "text"
  | "email"
  | "number"
  | "date"
  | "textarea"
  | "dropdown"
  | "checkbox"
  | "radio"
  | "file";

/** Validation rules you can attach to any field */
export interface ValidationRules {
  required?: boolean;
  minLength?: number;   // for text
  maxLength?: number;   // for text
  min?: number;         // for number
  max?: number;         // for number
  pattern?: string;     // regex as string
}

/** Conditional visibility: show field only when a condition matches */
export interface Condition {
  fieldId: string; // depends on which field
  operator: "equals" | "notEquals" | "contains";
  value: string;
}
/** File upload config (for file field type) */
export interface FileUploadConfig {
  multiple?: boolean;        // allow multiple files
  maxFileSizeMB?: number;    // per-file limit
  acceptedTypes?: string[];  // MIME types, e.g. ["application/pdf","image/png"]
}

export interface Field {
  id: string;
  label: string;
  type: FieldType;

  options?: string[];           // dropdown/radio
  validation?: ValidationRules; // <-- validation rules live here
  condition?: Condition;        // <-- conditional visibility lives here
  fileConfig?: FileUploadConfig; // <-- ONLY for type: "file"
}

export interface FormSchema {
  id: string;
  name: string;
  fields: Field[];
}