import type { FormSchema } from "../types/formSchema";

export const leaveTemplate: FormSchema = {
  id: "leave",
  name: "Leave Request",
  fields: [
    {
      id: "employeeName",
      label: "Employee Name",
      type: "text",
      validation: { required: true }
    },
    {
      id: "startDate",
      label: "Start Date",
      type: "date",
      validation: { required: true }
    },
    {
      id: "endDate",
      label: "End Date",
      type: "date",
      validation: { required: true }
    },
    {
      id: "reason",
      label: "Reason",
      type: "textarea"
    }
  ]
};