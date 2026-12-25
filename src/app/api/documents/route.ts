import { z } from "zod";
import { notes } from "@/lib/content";
import { clashes, timetable } from "@/lib/timetable";
import { allows } from "@/server/access";
import { saveDocument } from "@/server/documents";
import { AppError } from "@/server/errors";
import { route } from "@/server/route";

// Only what is made in the browser is saved this way. Everything the AI makes is saved by the server.
const body = z.discriminatedUnion("kind", [
  z.object({ id: z.uuid(), kind: z.literal("notes"), content: notes }),
  z.object({ id: z.uuid(), kind: z.literal("timetable"), content: timetable }),
]);

export const POST = route({ can: "library", body }, async ({ user, body }) => {
  if (body.kind === "timetable") {
    if (!allows(user.role, "timetable")) throw new AppError(403, "Your account can't do this.");
    if (clashes(body.content.setup, body.content.lessons).length) throw new AppError(400, "This timetable has clashes.");
  }
  await saveDocument(user.id, body);
});
