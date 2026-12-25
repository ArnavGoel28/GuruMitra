import { z } from "zod";
import { route } from "@/server/route";
import { saveWeek } from "@/server/week";

const text = z.string().trim().min(1, "this can't be empty").max(60);
const body = z.object({
  slots: z.array(z.object({ weekday: z.number().int().min(1).max(6), start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "needs a time"), className: text, subject: text })).max(72),
});
export const PUT = route({ can: "week", body }, ({ user, body }) => saveWeek(user.id, body.slots));
