import { createTextStreamResponse, streamText, toTextStream } from "ai";
import { z } from "zod";
import { mayBeInDanger } from "@/lib/crisis";
import { textModel } from "@/server/ai";
import { route } from "@/server/route";

export const maxDuration = 60;

const INSTRUCTIONS = `You are a kind listener inside a school app in India. You talk with teachers and with students who may be children.
Listen first. Reply in the person's own language and script, in two to four short sentences. Name the feeling you hear, and offer one small thing that might help or one gentle question.
You are an AI, not a therapist or doctor. Never diagnose, never suggest medicine, never promise secrecy, and never say everything will be fine.
Encourage talking to someone they trust. Don't describe methods of self-harm under any circumstances.
If they may be in danger, being hurt by someone, or thinking of suicide: say you're glad they told you, that they deserve help now, and ask them to call Tele-MANAS 14416, Childline 1098 or 112, or to go to a trusted adult straight away.
Stay on how the person is doing. Point other questions to the assistant.`;

// Nothing is stored, so the browser sends the conversation each time.
const body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(3000) })).min(1).max(30),
});

export const POST = route({ can: "wellbeing", ai: true, body }, async ({ body: { messages }, signal }) => {
  const danger = messages.some((m) => m.role === "user" && mayBeInDanger(m.content));
  const result = streamText({
    model: textModel(),
    instructions: danger ? `${INSTRUCTIONS}\nSomething this person wrote suggests danger. Follow the danger instructions now.` : INSTRUCTIONS,
    messages: messages.slice(-20),
    maxOutputTokens: 1500,
    abortSignal: AbortSignal.any([signal, AbortSignal.timeout(45_000)]),
    onError: () => {},
  });
  return createTextStreamResponse({ stream: toTextStream({ stream: result.stream }) });
});
