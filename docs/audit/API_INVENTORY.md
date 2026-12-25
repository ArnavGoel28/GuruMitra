# API inventory

There are no HTTP routes. The API is eleven Next.js server functions, each callable by anyone with `POST` and an action
ID found in the page's JavaScript. **All eleven are security-sensitive:** none checks identity, limits rate or caps input
size, and each spends the owner's Gemini quota.

| Function | Consumer | Text model | Status | Defects specific to it |
|---|---|---|---|---|
| `generateLessonPlan` | Generators | 2.0 Flash | Broken | Empty output returned as if it were a lesson |
| `generateWorksheet` | Generators | 2.0 Flash | Broken | Registers a new prompt under the same name on every request; failure returned as success |
| `simplifyContent` | Generators | 2.0 Flash | Broken | `targetAudience` optional, prints "undefined" in the prompt if missing |
| `worksheetAutoCorrector` | Generators | 2.0 Flash | Broken | Score is not checked against the per-question feedback; two photos per request |
| `teacherAssistant` | Assistant | 1.5 Flash | Broken | History dropped; client can forge history; speech blocks reply |
| `emotionalSupport` | Wellbeing | 1.5 Flash | Broken | History dropped; no crisis path; speech blocks reply |
| `chalkboardScanner` | Scanner | 2.0 Flash | Broken | Speech blocks result; no length cap on the speech request |
| `blackboardDesigner` | Board Buddy | 2.0 Flash + 2.0 image | Broken | Three calls in sequence |
| `generateTimetable` | Timetable | 2.0 Flash | Broken | Seven fields are JSON inside strings, so validation cannot see them |
| `conversationalTutor` | Student tutor | 2.0 Flash | Broken | History dropped; gender read from the URL and never set by the app |
| `multimodalTutor` | Student studio | 2.0 Flash | Broken, duplicate | Offers image generation in the UI, but only returns text |

Speech uses `gemini-2.5-flash-preview-tts`, which Google lists for shutdown on 30 January 2027 at the earliest.

## Referenced but missing

- The student Voice button ("coming soon") has no implementation.
- `/` is labelled "New User" in the sidebar and stands in for logging out. There is no session to end.

## Missing for the product to be usable

Accounts, sessions, saved documents, saved conversations, health checks.

## How this was checked

Read every function and its callers; built the app; called the scanner function anonymously and saw it reach Google, which
rejected the placeholder key. Success paths could not be run, because no Gemini key was available and the models are shut down.
