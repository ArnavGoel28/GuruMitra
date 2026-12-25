import { z } from "zod";
import { timetable } from "./timetable";

// The shape of everything a person can save. The AI must answer in these shapes too.
const list = z.array(z.string());

export const lesson = z.object({
  title: z.string(),
  summary: z.string().describe("One sentence on what students will be able to do"),
  objectives: list,
  materials: list.describe("Only things a school with few resources would have"),
  steps: z.array(z.object({
    title: z.string(),
    minutes: z.number(),
    teacher: z.string().describe("What the teacher does and says"),
    students: z.string().describe("What each class or group does"),
  })),
  check: list.describe("Questions that show whether students understood"),
  support: z.string().describe("How to help students who are behind and stretch those who are ahead"),
  homework: z.string(),
});

export const worksheet = z.object({
  title: z.string(),
  instructions: z.string(),
  questions: z.array(z.object({
    question: z.string(),
    options: list.describe("Answer choices, or empty for a written answer"),
    answer: z.string(),
    marks: z.number(),
  })),
});

export const board = z.object({
  title: z.string(),
  panels: z.array(z.object({
    heading: z.string(),
    layout: z.enum(["points", "steps", "cycle", "table"]),
    items: list.describe("Short lines for points, steps or cycle. Empty for a table"),
    columns: list.describe("Table headings. Empty unless layout is table"),
    rows: z.array(list).describe("Table rows. Empty unless layout is table"),
  })),
});

export const simple = z.object({
  title: z.string(),
  text: z.string().describe("The simplified text, in short paragraphs of Markdown"),
  words: z.array(z.object({ word: z.string(), meaning: z.string() })).describe("Hard words worth learning"),
});

export const RESULTS = ["correct", "partly", "wrong", "unreadable"] as const;
export const marking = z.object({
  title: z.string(),
  student: z.string().describe("The student's name if it is written on the work, otherwise empty"),
  items: z.array(z.object({
    question: z.string(),
    answer: z.string().describe("What the student wrote"),
    expected: z.string(),
    result: z.enum(RESULTS),
    marks: z.number(),
    outOf: z.number(),
    note: z.string().describe("One short, kind sentence on what went wrong, or empty if correct"),
  })),
  feedback: z.string().describe("Two or three encouraging sentences to the student"),
});

export const notes = z.object({ title: z.string(), text: z.string().describe("Markdown") });

export const CONTENT = { lesson, worksheet, board, simple, marking, notes, timetable } as const;
export type Kind = keyof typeof CONTENT;
export type Content<K extends Kind = Kind> = z.infer<(typeof CONTENT)[K]>;
export const kinds = Object.keys(CONTENT) as [Kind, ...Kind[]];

export const KIND: Record<Kind, { name: string; icon: string }> = {
  lesson: { name: "Lesson plan", icon: "book-open" },
  worksheet: { name: "Worksheet", icon: "note-pencil" },
  board: { name: "Board layout", icon: "chalkboard-simple" },
  simple: { name: "Simplified text", icon: "text-aa" },
  marking: { name: "Marked work", icon: "check-circle" },
  notes: { name: "Notes", icon: "scan" },
  timetable: { name: "Timetable", icon: "calendar-dots" },
};

// Totals are always added up here, never by the model.
export const total = (rows: ({ marks?: number; outOf?: number } | undefined)[] | undefined, key: "marks" | "outOf" = "marks") =>
  (rows ?? []).reduce((sum, row) => sum + (row?.[key] ?? 0), 0);

// What each tool on the site asks for.
const line = (max = 200) => z.string().trim().max(max, `use at most ${max} characters`);
const needed = (max?: number) => line(max).min(1, "this can't be empty");
const photo = z.string().regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "use a JPEG, PNG or WebP photo");
const common = { language: needed(40), request: line(600).default("") };

export const TOOLS = {
  lesson: z.object({
    topic: needed(), className: needed(80), minutes: z.coerce.number().int().min(10).max(180),
    slotId: z.uuid().optional(), date: z.iso.date().optional(), ...common,
  }),
  worksheet: z.object({
    topic: needed(), className: needed(80), count: z.coerce.number().int().min(1, "ask for at least 1").max(20, "ask for at most 20"),
    difficulty: z.enum(["Easy", "Mixed", "Hard"]), sourceId: z.uuid().optional(), ...common,
  }),
  board: z.object({ topic: needed(), className: needed(80), ...common }),
  simple: z.object({ text: needed(12_000), className: needed(80), ...common }),
  marking: z.object({
    work: z.array(photo).min(1, "add a photo of the student's work").max(4), key: z.array(photo).max(2).default([]),
    keyId: z.uuid().optional(), ...common,
  }),
  notes: z.object({ photos: z.array(photo).min(1, "add at least one photo").max(4) }),
} as const;
export type Tool = keyof typeof TOOLS;
export type ToolInput<T extends Tool> = z.output<(typeof TOOLS)[T]>;

export const LANGUAGES = ["English", "Hindi", "Marathi", "Bengali", "Tamil", "Telugu", "Gujarati", "Kannada", "Malayalam", "Punjabi", "Odia", "Urdu"];
