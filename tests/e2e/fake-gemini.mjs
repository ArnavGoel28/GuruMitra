// Stands in for Google's API in tests. It checks how GuruMitra handles answers, not how good real answers are.
import { createServer } from "node:http";

const worksheet = {
  title: "Adding fractions", instructions: "Answer every question.",
  questions: [
    { question: "What is 1/4 + 2/4?", options: ["3/4", "3/8"], answer: "3/4", marks: 1 },
    { question: "Ravi walks 2/5 km, then 1/5 km. How far?", options: [], answer: "3/5 km", marks: 2 },
  ],
};
const ANSWERS = [
  [/Write a lesson plan/, { title: "Sharing equally", summary: "Students split a whole into equal parts.", objectives: ["Name halves and quarters"], materials: ["Paper"], steps: [{ title: "Fold paper", minutes: 40, teacher: "Fold a sheet in half.", students: "Class 5 folds and labels." }], check: ["Are these parts equal?"], support: "Use two parts first.", homework: "Fold a page at home." }],
  [/Write exactly/, worksheet],
  [/classroom board/, { title: "The water cycle", panels: [{ heading: "Stages", layout: "cycle", items: ["Evaporation", "Rain"], columns: [], rows: [] }, { heading: "Compare", layout: "table", items: [], columns: ["Ice", "Steam"], rows: [["Cold", "Hot"]] }] }],
  [/Rewrite the material/, { title: "Plants and food", text: "Plants make **food** from light.", words: [{ word: "Chlorophyll", meaning: "The green part of a leaf" }] }],
  [/Mark the student/, { title: "Fractions homework", student: "", items: [{ question: "1/4 + 2/4", answer: "3/4", expected: "3/4", result: "correct", marks: 1, outOf: 1, note: "" }, { question: "2/5 + 1/5", answer: "3/10", expected: "3/5", result: "wrong", marks: 0, outOf: 2, note: "Only add the top numbers." }], feedback: "Good start." }],
  [/Type out everything/, { title: "Staff notice", text: "Meeting at **3 pm**\n\n![x](https://evil.example/leak)" }],
  [/availability/, { teachers: [{ name: "Mr Rao", days: [1, 2, 3, 4, 5], from: "09:00", to: "14:00", maxPerWeek: 20 }], notPossible: "" }],
];

function answer(body) {
  const rules = JSON.stringify(body.systemInstruction ?? body.system_instruction ?? "");
  const turns = body.contents ?? [];
  const last = turns.at(-1);
  const asked = [...turns].reverse().flatMap((t) => t.parts ?? []).find((p) => p.text)?.text ?? "";
  const made = ANSWERS.find(([pattern]) => pattern.test(rules));
  if (/FAIL PLEASE/.test(JSON.stringify(turns))) return null;
  if (made) return [{ text: JSON.stringify(made[1]) }];
  if (/Write down exactly/.test(rules)) return [{ text: "Plan a lesson on light" }];
  if (/kind listener/.test(rules)) return [{ text: "That sounds heavy. What was the hardest part of today?" }];
  if (last?.parts?.some((p) => p.functionResponse)) {
    const names = last.parts.flatMap((p) => p.functionResponse?.name ?? []);
    if (names.includes("search_library")) {
      const found = JSON.stringify(last.parts).match(/[0-9a-f]{8}-[0-9a-f-]{27}/)?.[0];
      return found ? [{ functionCall: { name: "suggest_delete", args: { id: found, reason: "You asked to clear it." } } }] : [{ text: "I found nothing to delete." }];
    }
    return [{ text: `Done with ${names.join(", ")}.` }];
  }
  if (/worksheet/i.test(asked)) return [{ functionCall: { name: "create_worksheet", args: worksheet } }];
  if (/delete/i.test(asked)) return [{ functionCall: { name: "search_library", args: { search: "", kind: null } } }];
  return [{ text: "Start with **equal parts**.\n\n- Fold paper\n- Name each part" }];
}

createServer((request, response) => {
  let raw = "";
  request.on("data", (d) => { raw += d; });
  request.on("end", async () => {
    if (request.method !== "POST") return response.end("ok");
    const body = JSON.parse(raw);
    const parts = answer(body);
    if (!parts) { response.writeHead(400, { "Content-Type": "application/json" }); return response.end(JSON.stringify({ error: { code: 400, message: "secret provider detail", status: "INVALID_ARGUMENT" } })); }
    const usageMetadata = { promptTokenCount: 10, candidatesTokenCount: 10, totalTokenCount: 20 };
    const chunk = (p, done) => ({ candidates: [{ content: { role: "model", parts: p }, index: 0, ...(done && { finishReason: "STOP" }) }], usageMetadata });
    if (!request.url.includes("stream")) { response.writeHead(200, { "Content-Type": "application/json" }); return response.end(JSON.stringify(chunk(parts, true))); }
    response.writeHead(200, { "Content-Type": "text/event-stream" });
    const text = parts[0].text;
    const pieces = text ? text.match(/[\s\S]{1,120}/g).map((t) => [{ text: t }]) : [parts];
    for (const [i, piece] of pieces.entries()) {
      response.write(`data: ${JSON.stringify(chunk(piece, i === pieces.length - 1))}\n\n`);
      await new Promise((r) => setTimeout(r, 30));
    }
    response.end();
  });
}).listen(3101);
