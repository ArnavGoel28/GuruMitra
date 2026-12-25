import { deleteConversation } from "@/server/assistant";
import { route } from "@/server/route";

export const DELETE = route({ can: "assistant" }, ({ user, params }) => deleteConversation(user.id, params.id!));
