# Dependency audit

`npm ci` installs 1,122 packages. `npm audit` on 25 December 2026: **8 critical, 41 high, 35 moderate, 6 low**.

| Package | Finding | Plan |
|---|---|---|
| `next` 15.3.3 | Critical advisories | Upgrade to 16 |
| `genkit`, `@genkit-ai/googleai`, `genkit-cli` | Brings in Express, gRPC, OpenTelemetry and Handlebars, the source of many advisories; streaming and tool approval are easier elsewhere | Replace with the AI SDK |
| `@genkit-ai/next`, `firebase`, `date-fns`, `patch-package` | Never imported | Remove, unless another version of the project uses Firebase |
| `jspdf`, `html2canvas` | Critical advisory in `jspdf`; the four pages that use them have a first load of 310 to 343 kB, against 117 kB for the dashboard | Remove; browsers print to PDF |
| `next-pwa` | Unmaintained; does not register under the App Router | Replace with a small hand-written worker |
| `@mediapipe/tasks-vision` | Used only for hand cropping | Remove here; revisit if the local version's gesture controls are kept |
| `wav` | Writes a 44-byte header | Replace with a small function |
| `recharts`, `react-day-picker`, `embla-carousel-react`, most `@radix-ui/*` | Used only by unused components | Remove |
| `tesseract.js` 6 | Used; downloads its engine from a CDN | Upgrade to 7 and self-host |
| `zod`, `lucide-react`, `idb`, `clsx`, `tailwindcss` | Used | Upgrade |

A trial install of the proposed stack has 0 critical, 0 high and 4 moderate advisories. All four come from one old build tool inside
`drizzle-kit`, which does not ship to users.
