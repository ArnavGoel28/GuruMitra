import { z } from "zod";
import { reply } from "@/server/assistant";
import { route } from "@/server/route";

export const maxDuration = 120;

const body = z.object({
  id: z.uuid(),
  text: z.string().trim().max(6000, "use at most 6,000 characters"),
  photo: z.string().regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/).optional(),
}).refine((b) => b.text || b.photo, "write a message first");

export const POST = route({ can: "assistant", ai: true, body }, ({ user, body }) => reply(user, body));
