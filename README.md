# Training Assessor Report Generator

A small MVP web application for Training Assessors. It guides the assessor through a structured assessment interview and generates:

1. A copy-ready Team Leader assessment report.
2. A downloadable Competency Assessment Record `.docx` file.

## Tech stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- `docx` npm package
- `file-saver`
- Browser local storage only
- No database
- No login/authentication

## Features

- Mobile-friendly guided wizard
- Back / Next navigation
- Progress indicator
- Local browser state persistence
- Required field validation
- Safety competence warning logic
- Auto-generated editable assessment summary
- Team Leader report preview and copy button
- Downloadable Word competency record
- Reset form button

## Important logic included

- No competency comments sections
- No employee number
- No colleague signature
- No Team Leader signature
- If Safety Competence is marked `Development Required`, the app warns the user that H&S violations normally result in assessment failure
- Safety Development Required blocks outcomes that recommend assessment/sign-off

## Getting started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open the app:

```bash
http://localhost:3000
```

Build for production:

```bash
npm run build
```

Start production build:

```bash
npm start
```

## Project structure

```text
app/
  globals.css
  layout.tsx
  page.tsx
lib/
  docx.ts
  report.ts
types/
  assessment.ts
README.md
package.json
```

## Notes for version 2

Useful next improvements could include saved templates, assessor/team leader dropdowns, PDF export, SharePoint/Teams filing, audit history, and secure login.
