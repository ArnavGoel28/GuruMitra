import { eq } from "drizzle-orm";
import { z } from "zod";
import { LANGUAGES } from "@/lib/content";
import { currentUser } from "@/server/access";
import { getDb, schema } from "@/server/db";
import { sameOrigin } from "@/server/route";

// Not built on the usual wrapper, because a new account has no role yet and so no permissions.
const body = z.object({ role: z.enum(["teacher", "student"]).optional(), language: z.enum(LANGUAGES as [string, ...string[]]).optional() });

export async function PATCH(request: Request) {
  const user = sameOrigin(request) ? await currentUser() : null;
  if (!user || user.suspended) return Response.json({ error: "Sign in again." }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Choose one of the options." }, { status: 400 });
  // Choosing a role once is enough. Changing it later would let a student see teacher tools.
  const { role, language } = parsed.data;
  await (await getDb()).update(schema.user)
    .set({ ...(role && !user.role && { role }), ...(language && { language }), updatedAt: new Date() })
    .where(eq(schema.user.id, user.id));
  return Response.json({ ok: true });
}
