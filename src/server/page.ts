import "server-only";
import { notFound } from "next/navigation";
import type { Kind } from "@/lib/content";
import { getDocument, type Doc } from "./documents";
import { AppError } from "./errors";
import { listSlots } from "./week";

/** A saved item for a page, or the "not here" page. */
export async function documentOr404<K extends Kind>(userId: string, id: string, ...kinds: K[]) {
  const doc = await getDocument(userId, id).catch((e) => { if (e instanceof AppError) notFound(); throw e; });
  if (kinds.length && !kinds.includes(doc.kind as K)) notFound();
  return doc as Extract<Doc, { kind: K }>;
}

export const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);
export type Search = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The classes in the person's week, to suggest in forms. */
export const classesOf = async (userId: string) => [...new Set((await listSlots(userId)).map((s) => s.className))].sort();
