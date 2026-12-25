# Architecture decisions

Status: **accepted and built**, starting from this repository's own version. Items marked ◆ are revisited when the team repository and the older
local version can be compared, which waits on whether that code may be public.

## Shape of the system

```mermaid
flowchart TB
  UI[Web app] --> GW[Route wrapper<br/>session · permission · validation · quota · errors · logs]
  GW --> M1[Library<br/>documents]
  GW --> M2[Studio<br/>lesson · worksheet · board · simplify · grade · scan]
  GW --> M3[Timetable solver]
  GW --> M4[Assistant and tutor]
  GW --> M5[Wellbeing]
  M4 -->|scoped tools| M1
  M4 -->|scoped tools| M2
  M2 & M4 & M5 --> AI[AI gateway<br/>models · timeouts · fallback · usage]
  AI --> G[Gemini]
  M1 & M4 --> DB[(Postgres)]
  AI -->|counts only| DB
```

## 1. One deployable app, split into modules

One developer and one product. Separate services would add network calls and deployments without solving a problem that exists. Modules may only
use each other through their exported functions, so one can be split out later. No queue and no cache server: the longest job is a single
streamed AI call.

## 2. HTTP routes behind one wrapper, not server functions

Every route is declared with the permission it needs and the shape of its input. A route without a declared permission does not compile. Sign-in,
permission, origin check, validation, quota, error format and logging happen once, in that wrapper. This replaces eleven unguarded functions.

## 3. Postgres with Drizzle ◆

Documents, conversations and usage belong to a user and are queried by user, kind and date, which suits a relational database. Local development and tests
use an embedded Postgres, so nobody needs to install one. **Revisit:** if the local version's Firebase chat history is substantial, compare the cost of
keeping Firebase against moving it.

## 4. Better Auth for identity

An established library covering email and password, Google sign-in, verification, reset, revocable database sessions and rate limits. Google sign-in only
links to an existing account whose email address is already verified, which stops someone registering another person's address first and waiting for them.

## 5. Roles checked on the server

`teacher`, `student` and `admin`, mapped to named permissions in one table. Teachers and students see only their own data, so choosing either at sign-up
grants nothing extra. Admin can never be self-assigned. Every data function takes the user's ID from the session, never from the request or a model.

## 6. A solver for timetables, a model only for wishes

It runs in the browser, so it costs nothing and works for any signed-in teacher at once. The server checks the result again before saving.
Clashes, capacity, availability and weekly limits are exact rules, so code enforces them and a separate check verifies the result. When no timetable
exists, it says which requirement cannot be met. A model's only job is to turn a sentence like "Mr Rao prefers mornings" into a rule the user confirms.

## 7. One agent, not many

| Task | Approach |
|---|---|
| Lesson, worksheet, board, simplify | One model call with a fixed output shape |
| Grading | Model reads and judges each answer; code adds the marks; teacher can override |
| Timetable | Solver |
| "Plan fractions for classes 3 and 5 and make a worksheet for each" | Agent that plans and calls the tools above |

The assistant can search and read the user's library and create drafts. It has **no delete or overwrite tool**. It can propose a deletion, which appears as a button
that the user presses, and the normal permission-checked route does the work. A successful prompt injection therefore cannot destroy anything.

## 8. Limits enforced in code

- Chat history is loaded from the database. The browser sends only the new message, so earlier turns cannot be forged.
- Tools are created per request and bound to the signed-in user.
- Each run has caps on steps, output length and time, and each user has a per-minute and per-day quota.
- Model output is Markdown rendered without raw HTML. Images are not loaded, because an image address can leak data.
- Text from scans, documents and tools is labelled as untrusted. This helps, but the limits above are what is relied on.

## 9. Wellbeing is handled differently ◆

- A check in code runs before the model and shows Tele-MANAS (14416), Childline (1098) and 112 at once. The model is not what decides whether help is shown.
- Conversations are not stored on the server.
- The page says plainly that messages are processed by Google. It never says "confidential".
- **Revisit:** the team version's safety detection and the local version's offline support may be better starting points.

## 10. Models are configuration

| Use | Default | Why |
|---|---|---|
| Text, vision, agent | `gemini-helium` | Google's current choice for high-volume work; has a free tier |
| Fallback, transcription | `gemini-3.5-flash-lite` | Cheapest current text model |
| Speech | `gemini-3.8-flash-lite-tts` | Replaces the preview model that is being retired |

On the free tier, Google uses submitted content to improve its products, so a deployment with real students needs a paid-tier key.

## 11. Boards are drawn by code ◆

The model returns a layout: panels, points and simple cycles, flows and tables. Code draws it. Labels are therefore correct in every script, the board can be edited, and
it costs one text call instead of an image. **Revisit:** the team version uses Imagen; an optional illustration may be worth keeping.

## 12. Speech only when asked

Text appears as it is generated. "Listen" uses the phone's own voice for the language if it has one, which is free and works offline, and otherwise requests one from Gemini.

## 13. Offline means capture

The scanner page and its OCR engine are cached and work without a network. Scans wait on the device until the user saves them to the library. Signed-in pages
are never cached, because school phones are shared. AI features say that they need a connection.

## 14. Print, not screenshots

Print styles produce selectable text in every script across as many pages as needed, with no extra JavaScript.

## Not chosen

Microservices, a message broker, Redis, a vector database and multi-agent collaboration. Nothing in the product needs them yet.
