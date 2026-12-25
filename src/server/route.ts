import "server-only";
import type { z } from "zod";
import { allows, currentUser, type Permission, type Role, type User } from "./access";
import { AppError } from "./errors";
import { spendAiRequest } from "./quota";

type Context<B> = { user: User & { role: Role }; body: B; params: Record<string, string>; signal: AbortSignal };
type Options<S extends z.ZodType> = { can: Permission; body?: S; ai?: boolean };

const MAX_BODY = 4_200_000; // Vercel refuses requests above 4.5 MB.
const fail = (status: number, error: string) => Response.json({ error }, { status });

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return origin !== null && URL.canParse(origin) && new URL(origin).host === host;
}

// Every API route goes through here: origin, session, permission, input, quota, errors and logs.
export function route<S extends z.ZodType>(options: Options<S>, handler: (context: Context<z.output<S>>) => Promise<unknown>) {
  return async (request: Request, { params }: { params: Promise<Record<string, string>> }) => {
    const started = Date.now();
    const id = crypto.randomUUID();
    let status = 200;
    let userId: string | undefined;
    try {
      if (request.method !== "GET" && !sameOrigin(request)) throw new AppError(403, "This request came from another site.");
      const user = await currentUser();
      if (!user) throw new AppError(401, "Your session has ended. Sign in again.");
      userId = user.id;
      if (user.suspended) throw new AppError(403, "This account is suspended.");
      if (!user.role || !allows(user.role, options.can)) throw new AppError(403, "Your account can't do this.");

      let body = undefined as z.output<S>;
      if (options.body) {
        const raw = await request.text();
        if (raw.length > MAX_BODY) throw new AppError(413, "That's too large. Use fewer or smaller photos.");
        let json: unknown;
        try { json = JSON.parse(raw); } catch { throw new AppError(400, "The request wasn't readable."); }
        const parsed = options.body.safeParse(json);
        if (!parsed.success) {
          const issue = parsed.error.issues[0];
          throw new AppError(400, `Check ${issue?.path.join(" ") || "the form"}: ${issue?.message ?? "something is missing"}`);
        }
        body = parsed.data;
      }
      if (options.ai) await spendAiRequest(user.id);

      const result = await handler({ user: user as User & { role: Role }, body, params: await params, signal: request.signal });
      return result instanceof Response ? result : Response.json(result ?? { ok: true });
    } catch (error) {
      if (error instanceof AppError) {
        status = error.status;
        return fail(error.status, error.message);
      }
      status = 500;
      // A failed query's own message lists the values it was saving, so only the cause below it is logged.
      const cause = error instanceof Error ? (error.cause instanceof Error ? error.cause : error.message.startsWith("Failed query") ? undefined : error) : undefined;
      console.error(JSON.stringify({ id, error: cause ? `${cause.name}: ${cause.message}` : "unknown" }));
      return fail(500, "Something went wrong on our side. Try again.");
    } finally {
      // No request content is logged, because it can hold children's work.
      console.log(JSON.stringify({ id, method: request.method, path: new URL(request.url).pathname, status, ms: Date.now() - started, userId }));
    }
  };
}
