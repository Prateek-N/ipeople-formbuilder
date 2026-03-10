# Wednesday – Template Review

## Templates Location
src/templates

## Templates Reviewed
1. Employee Template
2. Leave Template
3. IT Support Template

## Observations
- All templates follow FormSchema structure
- Each template contains:
  - id
  - name
  - fields array

## Field Types Used
text, email, date, textarea, dropdown

## Validation Usage
- validation.required used for mandatory fields
- Date fields require validation

## Conditional Logic
- condition object used
- Contains:
  - fieldId
  - operator
  - value
- Used to show/hide fields dynamically

## How to Add a New Field Type
1. Add new type in formSchema.ts
2. Update FieldRenderer component
3. Use new type in templates
4. Add validation rules if needed
5. Test rendering