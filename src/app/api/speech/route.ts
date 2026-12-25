import { generateSpeech } from "ai";
import { z } from "zod";
import { explain, speechModel } from "@/server/ai";
import { AppError } from "@/server/errors";
import { route } from "@/server/route";

export const maxDuration = 60;

// Only used when the device has no voice for the language.
export const POST = route({ can: "assistant", ai: true, body: z.object({ text: z.string().min(1).max(2500) }) }, async ({ body: { text }, signal }) => {
  try {
    const { audio } = await generateSpeech({ model: speechModel(), text, abortSignal: AbortSignal.any([signal, AbortSignal.timeout(50_000)]) });
    return new Response(new Uint8Array(audio.uint8Array), { headers: { "Content-Type": audio.mediaType, "Cache-Control": "no-store" } });
  } catch (error) { throw new AppError(502, explain(error)); }
});
