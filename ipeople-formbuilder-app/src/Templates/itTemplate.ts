import type { FormSchema } from "../types/formSchema";

export const itTemplate: FormSchema = {
  id: "it",
  name: "IT Support Request",
  fields: [
    {
      id: "employee",
      label: "Employee Name",
      type: "text"
    },
    {
      id: "issueType",
      label: "Issue Type",
      type: "dropdown",
      options: ["Hardware", "Software"]
    },
    {
      id: "softwareName",
      label: "Software Name",
      type: "text",
      condition: {
        fieldId: "issueType",
        operator: "equals",
        value: "Software"
      }
    }
  ]
};