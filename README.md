# GuruMitra

A teaching app for schools where one teacher often has several classes, few resources and a weak connection. Teachers plan lessons, make worksheets,
mark homework and build clash-free timetables. Students get a patient tutor. It works in 12 Indian languages.

> 🏆 **Winner, first place: Google Cloud Agentic AI Day Hackathon 2025.** Our team won the challenge "Empowering teachers in multi-grade classrooms"
> with the original GuruMitra, at an event that drew 57,000+ participants and 9,100+ teams from across India.
> [Read Google's announcement](https://blog.google/intl/en-in/company-news/seizing-our-moment-in-guinness-world-records/).

This repository is a full rebuild of that winning project as a personal project.

| For teachers | For students | For everyone |
|---|---|---|
| Home page that shows the day as a bus route, one stop per lesson | Tutor that gives hints, not finished homework | Library with editing, printing and reading aloud |
| Lesson plans, worksheets, board layouts, suggested marks | Practice worksheets | Simplify a hard text |
| School timetable without clashes | | Photo to notes, and a scanner that works offline |
| Assistant that searches your work and makes drafts | | Wellbeing chat with helplines always in view |

## Run it

Needs Node 22 or newer.

```sh
npm ci
cp .env.example .env.local   # add a Gemini key to turn the AI on; nothing else is needed locally
npm run dev
```

Without `DATABASE_URL` it uses a database embedded in the app, kept in `.data/`.

| Command | What it does |
|---|---|
| `npm test` | Rules that need no browser: timetable, dates, danger check |
| `npm run build && npm run test:e2e` | Whole journeys, permissions, accessibility and phone layout in a real browser |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm run db:generate` | Writes a migration after `src/server/schema.ts` changes |
| `npm run make-admin -- person@example.com` | Makes an existing account an admin |

The browser tests use a stand-in for Google's API. They prove how GuruMitra handles answers, not how good real answers are.

## Find your way around

| Folder | Holds |
|---|---|
| `src/app/(site)` | Public pages, the same for everyone |
| `src/app/(app)` | Signed-in pages |
| `src/app/api` | Every endpoint, each declaring its permission and input |
| `src/server` | Data, sign-in, permissions, limits and AI. Never sent to the browser |
| `src/lib` | Shared shapes and rules, including the timetable solver |

More: [architecture decisions](docs/ARCHITECTURE_DECISIONS.md), [design system](docs/design/DESIGN_SYSTEM.md),
[running it live](docs/OPERATIONS.md), [what is unfinished](docs/OPEN_ISSUES.md), [audit of the old version](docs/audit).
