# Form Logic Documentation

## Overview
This form builder supports conditional visibility, skip logic, and calculated fields.

## Conditional Visibility
Fields may include a `visibleWhen` configuration that determines whether the field should appear.

Example:
University Name appears only when undergradDone = "yes".

## Skip Logic
If a user answers "no" to undergradDone, the form skips directly to the agreement field.

## Calculated Fields
The field `studyDurationYears` is calculated using:
graduationEndYear - graduationStartYear.

Example:
Start: 2020
End: 2024
Result: 4

## Hidden Field Clearing
When a field becomes hidden, its stored value is cleared to avoid invalid submission.

## Validation
Submission requires:
- file upload
- required visible fields
- valid year order
- signature if agreement is checked