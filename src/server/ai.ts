import "server-only";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { APICallError, wrapLanguageModel } from "ai";
import { AppError } from "./errors";

const { env } = process;
const key = env.GOOGLE_GENERATIVE_AI_API_KEY ?? env.GEMINI_API_KEY;
export const aiEnabled = Boolean(key);

// The base URL is only changed by the tests, which run a local stand-in for Google's API.
const google = createGoogleGenerativeAI({ apiKey: key, baseURL: env.GEMINI_BASE_URL });

/** Busy, missing or failing models are worth a second try elsewhere. Refusals of our own request are not. */
const worthRetrying = (error: unknown) => APICallError.isInstance(error) && [404, 429, 500, 502, 503, 504].includes(error.statusCode ?? 0);

export function textModel() {
  if (!key) throw new AppError(503, "The AI isn't set up yet. Add a Gemini key to turn it on.");
  const backup = google(env.AI_FALLBACK_MODEL ?? "gemini-3.5-flash-lite");
  return wrapLanguageModel({
    model: google(env.AI_TEXT_MODEL ?? "gemini-helium"),
    middleware: {
      specificationVersion: "v4",
      wrapStream: async ({ doStream, params }) => {
        try { return await doStream(); } catch (error) { if (worthRetrying(error)) return backup.doStream(params); throw error; }
      },
      wrapGenerate: async ({ doGenerate, params }) => {
        try { return await doGenerate(); } catch (error) { if (worthRetrying(error)) return backup.doGenerate(params); throw error; }
      },
    },
  });
}

export function speechModel() {
  if (!key) throw new AppError(503, "The AI isn't set up yet. Add a Gemini key to turn it on.");
  return google.speech(env.AI_SPEECH_MODEL ?? "gemini-3.8-flash-lite-tts");
}

export function explain(error: unknown) {
  if (error instanceof AppError) return error.message;
  // The provider's own message can contain request details, so only its status is logged.
  console.error(JSON.stringify({ ai: error instanceof Error ? error.name : "unknown", status: APICallError.isInstance(error) ? error.statusCode : undefined }));
  if (APICallError.isInstance(error) && error.statusCode === 429) return "The AI service is busy. Try again in a minute.";
  if (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name)) return "That took too long. Try a shorter request.";
  return "The AI couldn't finish that. Try again.";
}
