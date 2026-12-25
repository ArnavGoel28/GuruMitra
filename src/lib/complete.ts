import { z } from "zod";

/** Fills the gaps in a half-streamed answer, so the page can draw it before it is finished. */
export function complete<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const fill = (s: unknown, v: unknown): unknown => {
    if (s instanceof z.ZodObject) return Object.fromEntries(Object.entries(s.shape).map(([k, child]) => [k, fill(child, (v as Record<string, unknown> | undefined)?.[k])]));
    if (s instanceof z.ZodArray) return Array.isArray(v) ? v.filter((x) => x != null).map((x) => fill(s.element, x)) : [];
    if (s instanceof z.ZodNumber) return typeof v === "number" ? v : 0;
    return v ?? "";
  };
  return fill(schema, value) as z.output<S>;
}
