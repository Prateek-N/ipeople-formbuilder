# Tuesday Study Notes — Form Schema Design

## Field Types
- text, email, number, date, textarea, dropdown, checkbox, radio
- Future: file, signature

## Field Object Shape
Field:
- id
- label
- type
- options? (dropdown/radio)
- validation? (rules like required, minLength, pattern)
- condition? (depends on another field)

## Validation Rules (design)
- required
- minLength / maxLength (text)
- min / max (number)
- pattern (regex)
Plan: later generate Yup schema from these rules.

## Conditional Logic (design)
- condition: { fieldId, operator, value }
Plan: when rendering fields, check condition using current form values.
If condition fails → hide field.

## How it will be used later
- Formik handles values and change events
- Yup uses validation rules to validate values
- Conditional logic uses condition rules to show/hide fields