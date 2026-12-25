import { z } from "zod";
import { deleteDocument, updateDocument } from "@/server/documents";
import { route } from "@/server/route";

export const PATCH = route({ can: "library", body: z.object({ content: z.unknown() }) }, ({ user, params, body }) => updateDocument(user.id, params.id!, body.content));
export const DELETE = route({ can: "library" }, ({ user, params }) => deleteDocument(user.id, params.id!));
