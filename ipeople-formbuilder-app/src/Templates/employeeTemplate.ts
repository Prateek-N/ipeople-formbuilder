import type { FormSchema } from "../types/formSchema";

export const employeeTemplate: FormSchema = {
  id: "employee",
  name: "Employee Information",
  fields: [
    {
      id: "name",
      label: "Full Name",
      type: "text",
      validation: { required: true }
    },
    {
      id: "email",
      label: "Email",
      type: "email"
    },
    {
      id: "department",
      label: "Department",
      type: "dropdown",
      options: ["HR", "Engineering", "Sales"]
    }
  ]
};