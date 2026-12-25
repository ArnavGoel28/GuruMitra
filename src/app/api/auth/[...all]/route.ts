import { getAuth } from "@/server/auth";
import { AppError } from "@/server/errors";

async function handle(request: Request) {
  try {
    return await (await getAuth()).handler(request);
  } catch (error) {
    if (!(error instanceof AppError)) throw error;
    return Response.json({ message: error.message }, { status: error.status });
  }
}
export { handle as GET, handle as POST };
