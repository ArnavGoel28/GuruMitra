# Feature inventory

"Broken today" means the feature calls a model that Google has shut down. "Decision" is the plan for the rebuild.

| Feature | Route | Status | Main defects | Decision |
|---|---|---|---|---|
| Welcome | `/` | Works | Name only, lost on navigation | Replace with landing page and accounts |
| Teacher dashboard | `/teacher/dashboard` | Works | Static links; nothing about the teacher's own work | Rebuild around today's classes and recent work |
| Lesson plans | `/teacher/vidyasutra` | Broken today | Not saved, not streamed | Keep, stream, save |
| Worksheets + answer key | same | Broken today | HTML blob, so questions cannot be edited one by one | Keep, with structured questions |
| Simplifier | same | Broken today | Editing strips all formatting | Keep |
| Worksheet grading | same | Broken today | The model does the arithmetic; no per-question override | Keep; code adds the marks, teacher can override |
| Assistant chat | `/teacher/assistant` | Broken today | No memory; waits for speech on every reply | Rebuild as an agent with tools |
| Scanner, online | `/teacher/chalkboard-scanner` (+ `/online` duplicate) | Broken today | Two identical 185-line files | Merge into one scanner |
| Scanner, offline | `/teacher/chalkboard-scanner/offline` | Partly works | Hand cropping, CDN dependency, English only | Keep; remove hand cropping, self-host OCR |
| Board Buddy | `/teacher/blackboard-designer` | Broken today | Text drawn by an image model is unreliable, especially in Indian scripts | Keep; model returns a layout, code draws it |
| Timetable | `/teacher/timetable` | Broken today | See below | Keep; replace the model with a solver |
| Wellbeing chat | `/teacher/swasthyamitra`, `/student/swasthyamitra` | Broken today | No crisis handling; says "confidential" while text goes to Google | Keep, with crisis handling and honest wording |
| Student dashboard | `/student/dashboard` | Works, unlinked | On a phone the menu fills the first screen and hides the content | Rebuild |
| Student tutor | `/student/vidyasutra` | Broken today, unlinked | Two overlapping tools; Voice button permanently disabled | Merge into one tutor |
| Edit and PDF export | Several | Works | Exports a picture squeezed onto one page; long documents are unreadable and text cannot be selected | Replace with print styles |
| Installable app (PWA) | n/a | Broken | Never registered; committed `sw.js` lists 20 files that no longer exist | Rewrite |

## Timetable detail

- Clash-free results are requested in a prompt and never verified.
- When two classes have lessons in the same period, the grid shows only the first and hides the other (`find` returns one match).
- There is no way to say how many periods a week a subject needs.
- Teacher availability is free text that only the model interprets.
