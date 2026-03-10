/*import { FormSchema } from "../types/formSchema";

export const sampleForm: FormSchema = {
  id: "form1",
  name: "Employee Form",
  fields: [
    {
      id: "name",
      label: "Full Name",
      type: "text",
      required: true,
    },
    {
      id: "email",
      label: "Email",
      type: "email",
    },
    {
      id: "dob",
      label: "Date of Birth",
      type: "date",
    },
  ],
};*/



import type { FormSchema } from "../types/formSchema";

export const sampleForm: FormSchema = {
  id: "form1",
  name: "Employee Form",
  fields: [
    {
      id: "name",
      label: "Full Name",
      type: "text",
      validation: {
        required: true,
        minLength: 3,
      },
    },
    {
      id: "department",
      label: "Department",
      type: "dropdown",
      options: ["HR", "Engineering", "Sales"],
      validation: {
        required: true,
      },
    },
    {
      id: "email",
      label: "Email",
      type: "email",
      condition: {
        fieldId: "department",
        operator: "equals",
        value: "HR",
      },
      validation: {
        required: true,
      },
    },
  ],
};