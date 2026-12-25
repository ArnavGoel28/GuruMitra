import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/server/db";
import { AppError } from "@/server/errors";
import { route } from "@/server/route";

export const PATCH = route({ can: "admin", body: z.object({ suspended: z.boolean() }) }, async ({ user, params, body }) => {
  if (params.id === user.id) throw new AppError(400, "You can't suspend your own account.");
  const db = await getDb();
  await db.update(schema.user).set({ suspended: body.suspended }).where(eq(schema.user.id, params.id!));
  if (body.suspended) await db.delete(schema.session).where(eq(schema.session.userId, params.id!));
});
