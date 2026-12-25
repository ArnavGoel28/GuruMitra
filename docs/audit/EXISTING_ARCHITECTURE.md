# Existing architecture

```mermaid
flowchart LR
  subgraph Browser
    P[Pages] --> C[TeacherStateContext<br/>memory only]
    P --> O[Tesseract OCR + MediaPipe hands]
    O --> I[(IndexedDB scans)]
  end
  O -. first use .-> CDN[jsDelivr]
  P -->|Server Actions, no auth| F[11 Genkit flows]
  F -->|text, vision| G[Gemini]
  F -->|speech, image| G
```

| Layer | What is there |
|---|---|
| Framework | Next.js 15.3.3 App Router, React 18, Tailwind 3, shadcn/Radix components |
| Server | Eleven `'use server'` functions in `src/ai/flows`. No route handlers and no middleware |
| Data | None on the server. `src/lib/offlineStore.ts` stores scan text in the browser |
| State | One React context holds results for four teacher tools; chats use local component state |
| Identity | A name typed on the first page and put in the query string |
| Hosting | `apphosting.yaml` for Firebase; README links to a Vercel deployment |
| Tests, CI, logging, monitoring | None. Errors go to `console.error` |

## How a request runs

**Text tools** (lesson, worksheet, simplify, timetable, grading): form → server function → one Gemini call → full result
returned at once. Nothing is streamed, so the user waits on a spinner for the whole generation.

**Assistant and wellbeing chat:** message → text model → speech model → both returned together. The text is ready but is
held back until the audio finishes, on every message, whether or not anyone plays it.

**Board designer:** text → image → speech, one after the other, although the image does not use the text's result.

**Scanner online:** photo as base64 → vision model → speech model → both returned.

**Scanner offline:** photo → MediaPipe looks for a *hand* → if found, the image is cropped to the hand and only that
region is read → text saved to IndexedDB. Cropping to the hand discards the writing on the board.

## Trust boundaries

There is one public boundary, from browser to server functions, and nothing guards it. Model output returns across it as HTML and
is inserted into the page unsanitised.
