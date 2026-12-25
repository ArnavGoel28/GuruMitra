import "server-only";
import { and, desc, eq, ilike } from "drizzle-orm";
import { CONTENT, type Content, type Kind } from "@/lib/content";
import { getDb, schema } from "./db";
import { AppError } from "./errors";

const { document } = schema;
export type Doc = Omit<typeof document.$inferSelect, "kind" | "content"> & { [K in Kind]: { kind: K; content: Content<K> } }[Kind];

// Every query carries the owner's ID, so another person's document looks the same as one that doesn't exist.
const mine = (userId: string, id: string) => and(eq(document.id, id), eq(document.userId, userId));

export async function listDocuments(userId: string, { kind, search, limit = 100 }: { kind?: Kind; search?: string; limit?: number } = {}) {
  return (await getDb()).select({ id: document.id, kind: document.kind, title: document.title, updatedAt: document.updatedAt })
    .from(document)
    .where(and(
      eq(document.userId, userId),
      kind && eq(document.kind, kind),
      search ? ilike(document.title, `%${search.replace(/[\\%_]/g, "\\$&")}%`) : undefined,
    ))
    .orderBy(desc(document.updatedAt)).limit(limit) as Promise<{ id: string; kind: Kind; title: string; updatedAt: Date }[]>;
}

export async function getDocument(userId: string, id: string): Promise<Doc> {
  const [row] = await (await getDb()).select().from(document).where(mine(userId, id));
  if (!row) throw new AppError(404, "That isn't in your library.");
  return row as Doc;
}

export async function saveDocument<K extends Kind>(userId: string, doc: { id: string; kind: K; content: Content<K>; slotId?: string; forDate?: string }) {
  const db = await getDb();
  if (doc.slotId) {
    const [own] = await db.select({ id: schema.slot.id }).from(schema.slot).where(and(eq(schema.slot.id, doc.slotId), eq(schema.slot.userId, userId)));
    if (!own) throw new AppError(404, "That lesson isn't in your week.");
  }
  const [row] = await db.insert(document).values({ ...doc, userId, title: doc.content.title.slice(0, 200) || "Untitled" }).onConflictDoNothing().returning({ id: document.id });
  // Saving the same thing twice is fine for its owner. For anyone else this is "not found".
  if (!row) await getDocument(userId, doc.id);
}

export async function updateDocument(userId: string, id: string, content: unknown) {
  const { kind } = await getDocument(userId, id);
  const parsed = CONTENT[kind].safeParse(content);
  if (!parsed.success) throw new AppError(400, "That edit couldn't be saved.");
  await (await getDb()).update(document)
    .set({ content: parsed.data, title: parsed.data.title.slice(0, 200) || "Untitled", updatedAt: new Date() })
    .where(mine(userId, id));
}

export async function deleteDocument(userId: string, id: string) {
  await (await getDb()).delete(document).where(mine(userId, id));
}
