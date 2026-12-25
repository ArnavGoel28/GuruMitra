# Project understanding

Audited 25 December 2026. This describes the earlier hackathon version of the app, before the rebuild. That code is not
in this repository.

## What the product is

GuruMitra helps Indian teachers, particularly those teaching several grades in one room, prepare and run classes:
lesson plans, worksheets, grading, board layouts, digitised board photos and timetables, in the language they teach in.
It also has a tutor for students and a wellbeing chat for both. It was built by a team for a hackathon.

## What it is technically

A Next.js 15 app with no backend of its own. Pages call eleven server functions, each of which wraps one or more
Gemini calls through Genkit. There is no database, no accounts and no server-side storage. The only thing that survives
a page refresh is offline scan text, which is kept in the browser's IndexedDB.

## State of the product today

| Finding | Evidence |
|---|---|
| **All eleven AI functions depend on a text model Google has shut down.** `gemini-2.0-flash` ended 1 June 2026, and `gemini-1.5-flash` is gone from Google's model list. | Model IDs in `src/ai`; [Google's deprecations page](https://ai.google.dev/gemini-api/docs/deprecations) |
| **Board images fail too.** `gemini-2.0-flash-preview-image-generation` ended 14 November 2025. | Same |
| **Chats have no memory.** History is passed as `history`, which Genkit 1.x ignores. | Captured the outgoing request: only the last message is sent. TypeScript reports it as an error, but the build ignores type errors. |
| **Anyone can call the AI functions.** There is no sign-in. | An anonymous request reached Google's API |
| **The app does not work offline.** The service worker is never registered. | 0 registrations in Chromium after visiting the app |
| **The user's name is lost after one click.** It lives only in the URL. | Dashboard greets "Asha", then "Teacher" after navigating |

## README claims compared with the code

| Claim | In this repository |
|---|---|
| Fine-tuned Gemma 2B on device, TFLite speech, BERT classifiers | Not present |
| Firestore offline persistence and "LokSewaSync" | `firebase` is installed and never imported |
| Flutter client | Not present |
| SwasthyaMitra works offline | Every reply needs Gemini |
| Scanner works fully offline | Partly: OCR runs in the browser, but its engine and language file are downloaded from a CDN on first use |
| Conflict-free timetables | The model is asked to avoid conflicts. Nothing checks the result |
| 22+ languages | Free-text language field; quality depends on Gemini and has not been evaluated |

## Users and conditions to design for

Low-cost Android phones, slow or missing networks, bright rooms, little preparation time, several grades at once, and
output that ends up on paper or on a physical blackboard.
