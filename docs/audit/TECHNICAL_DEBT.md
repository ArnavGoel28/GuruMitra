# Technical debt

Ordered by impact.

## Critical

1. **Retired models.** Model IDs are written into eight places. Move them to configuration.
2. **Unauthenticated AI calls.** No identity, permissions, quota or input limits.
3. **Unsanitised HTML.** `HtmlRenderer` passes model output *and the user's own messages* to `dangerouslySetInnerHTML`. Text in a
   scanned photo or pasted passage can steer the model into emitting markup that runs in the page.
4. **Vulnerable framework.** `npm audit` reports 8 critical and 41 high advisories, including Next.js itself.
5. **No crisis handling in a wellbeing chat that students can use.**

## High

6. **Chat history silently dropped** (verified on the wire).
7. **Type errors hidden.** `ignoreBuildErrors` and `ignoreDuringBuilds` are on. `tsc` reports five errors, one in each of the three
   chat functions that lose their history.
8. **Privacy wording.** The wellbeing page says "confidential". On Gemini's free tier, Google states that content is used to improve its
   products. Student work and wellbeing messages should only go through a paid-tier key.
9. **Nothing is saved.** A refresh loses all work.
10. **Offline support does not exist** beyond OCR on a page that has already loaded.

## Medium

11. No security headers or content security policy.
12. No tests, CI, structured logs or error reporting.
13. Speech is generated for every reply, asked for or not.
14. PDF export is a one-page screenshot.
15. The mobile menu and remove buttons have no accessible name, and upload areas are `div`s that a keyboard

## Dead or duplicated code

| Item | Size |
|---|---|
| 16 unused UI components | 2,382 of the 8,683 lines in `src` |
| `ChalkboardScannerOnline.tsx` and `online/page.tsx` | Identical, 185 lines each |
| `toWav` | Same function copied into four flows |
| PDF export | Same function copied into four pages (five files, counting the duplicate) |
| Hand-tracking model and WASM | 17.6 MB in `public/wasm`, and it makes scans worse |
| `sw.js`, `workbox-*.js` | Build output committed to git |
| `DELETE`, `.modified`, `docs/blueprint.md`, `.idx/` | Generator leftovers |

# Measured baseline

Production build of the hackathon version, Chromium, localhost, cold cache. Totals include what Next.js prefetches in the first three seconds.

| Page | JavaScript transferred | Everything transferred |
|---|---|---|
| `/` | 124 kB | 213 kB |
| `/teacher/dashboard` | 448 kB | 555 kB |
| `/teacher/vidyasutra` | 448 kB | 557 kB |
| `/teacher/timetable` | 448 kB | 558 kB |
| `/teacher/chalkboard-scanner/offline` | 499 kB | 11,105 kB |

AI latency has no baseline, because every text model the app calls is shut down.
