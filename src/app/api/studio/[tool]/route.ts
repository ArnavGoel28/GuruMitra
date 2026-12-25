import { z } from "zod";
import { TOOLS, type Tool } from "@/lib/content";
import type { Permission } from "@/server/access";
import { route } from "@/server/route";
import { runTool } from "@/server/studio";

export const maxDuration = 120;

const CAN: Record<Tool, Permission> = { lesson: "lesson", worksheet: "worksheet", board: "board", simple: "simplify", marking: "marking", notes: "scan" };
const handlers = Object.fromEntries((Object.keys(TOOLS) as Tool[]).map((tool) => [
  tool,
  route(
    { can: CAN[tool], ai: true, body: z.object({ id: z.uuid(), input: TOOLS[tool] as z.ZodType }) },
    ({ body, user, signal }) => runTool(tool, body.input as never, { id: body.id, userId: user.id, signal }),
  ),
]));

export async function POST(request: Request, context: { params: Promise<{ tool: string }> }) {
  const { tool } = await context.params;
  const handler = Object.hasOwn(handlers, tool) ? handlers[tool] : undefined;
  return handler ? handler(request, context) : Response.json({ error: "There's no such tool." }, { status: 404 });
}
