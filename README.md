# Bug Report Builder

Turn rough QA testing notes into a clean, developer-ready bug report in
Markdown — the same structure a manual tester writes in Jira, GitHub Issues,
or a test-management tool, generated live as you type.

Built by **Sohaib bin Naseer** (Frontend Developer & Manual QA Tester, Lahore)
as part of an SQA + web development portfolio:
[github.com/sohaib3294](https://github.com/sohaib3294)

## Why I built it

In manual testing, the bug report *is* the deliverable. A vague report
("login not working") bounces back from developers; a structured one
(severity, environment, numbered steps, expected vs. actual) gets fixed.
This tool enforces that structure with required-field validation, so a
report can't be copied or downloaded half-finished.

## Features

- **Structured form** — title, severity, priority, module, build/version,
  device, browser, preconditions, steps, expected result, actual result, notes
- **Live Markdown preview** that updates on every keystroke
- **Required-field validation** — copy/download are blocked until title,
  severity, priority, steps, expected and actual results are filled in,
  and focus jumps to the first missing field
- **Auto-numbered steps** — write one step per line; existing numbering
  (`1.` / `2)`) is stripped and re-numbered cleanly
- **Copy to clipboard** or **download as `.md`** (filename slugified
  from the bug title, e.g. `login-accepts-an-invalid-email-format.md`)
- **Draft auto-save** in `localStorage` — refresh the page and your
  half-written report is still there; Clear wipes it
- **Load sample** button with a realistic login-validation bug to explore
- Responsive single-column layout on mobile, visible focus states,
  `prefers-reduced-motion` respected

## Example output

```markdown
# Bug: Login accepts an invalid email format

| Field | Value |
| --- | --- |
| Severity | Major |
| Priority | High |
| Module | Authentication |
| Build / Version | v1.4.2 (staging) |

## Steps to Reproduce
1. Open the login page
2. Enter "not-an-email" in the email field
3. Enter any password and tap Login

## Expected Result
A validation error: "Enter a valid email address". The form is not submitted.

## Actual Result
The form submits and shows a generic "Something went wrong" server error.
```

## Tech stack

- HTML5 (semantic form, `fieldset`/`legend`, ARIA live status)
- CSS3 (grid layout, sticky preview, monochrome editorial style)
- Vanilla JavaScript — no framework, no build step, no dependencies

## How to run

No install needed. Either:

1. Open `index.html` directly in a browser, or
2. Serve the folder: `npx serve .` (or any static server) and open the URL.

## Project structure

```
bug-report-builder/
├── index.html   # form + preview markup
├── style.css    # layout and typography
├── app.js       # Markdown generation, validation, draft saving
└── README.md
```

`app.js` keeps the report logic (`buildMarkdown`, `validate`,
`numberedSteps`, `slugify`) as pure functions separate from the DOM wiring,
and exports them when run under Node — so the format can be unit-tested
without a browser:

```bash
node -e "const {buildMarkdown, SAMPLE} = require('./app.js'); console.log(buildMarkdown(SAMPLE))"
```

## Concepts learned

- Separating pure logic from DOM code so it stays testable
- Form validation UX: block the action, name the missing fields, move focus
- `localStorage` draft persistence and its failure modes (private mode,
  corrupted JSON) handled with `try/catch`
- Clipboard API with a graceful fallback, and `Blob` + object URL downloads
- Severity vs. priority as distinct fields — impact on the user is not the
  same as urgency for the team
