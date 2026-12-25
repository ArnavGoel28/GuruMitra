"use client";

/** Calls our own API and turns any failure into a message that can be shown. */
export async function api<T = { ok: true }>(path: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => { throw new Error("You seem to be offline. Your work is still here, so try again when you're connected."); });
  if (!response.ok) throw new Error(await problem(response));
  return response.json();
}

export const problem = async (response: Response) =>
  ((await response.json().catch(() => ({}))) as { error?: string }).error ?? "Something went wrong. Try again.";

/** What to show for an error thrown by the AI SDK, whose message can be the raw JSON answer. */
export function readable(error: unknown) {
  const text = error instanceof Error ? error.message : "";
  try { return (JSON.parse(text) as { error: string }).error; } catch { /* not JSON */ }
  if (/fetch|network/i.test(text)) return "The connection dropped. Check the network and try again.";
  return /[{<]|error/i.test(text) || !text ? "That didn't finish. Try again." : text;
}

/** Shrinks a photo so it uploads quickly and stays under the server's limit. */
export async function shrink(file: File, longest = 1500) {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => { throw new Error("That file isn't a photo this phone can open."); });
  const scale = Math.min(1, longest / Math.max(picture.width, picture.height));
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(picture.width * scale), height: Math.round(picture.height * scale) });
  canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return canvas.toDataURL("image/jpeg", 0.8);
}

export const toDataUrl = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = Object.assign(new FileReader(), { onload: () => resolve(reader.result as string), onerror: () => reject(new Error("That recording couldn't be read.")) });
  reader.readAsDataURL(blob);
});

const SCRIPTS: [RegExp, string][] = [
  [/[\u0980-\u09ff]/, "bn"], [/[\u0a00-\u0a7f]/, "pa"], [/[\u0a80-\u0aff]/, "gu"], [/[\u0b00-\u0b7f]/, "or"], [/[\u0b80-\u0bff]/, "ta"],
  [/[\u0c00-\u0c7f]/, "te"], [/[\u0c80-\u0cff]/, "kn"], [/[\u0d00-\u0d7f]/, "ml"], [/[\u0600-\u06ff]/, "ur"], [/[\u0900-\u097f]/, "hi"],
];
let playing: HTMLAudioElement | undefined;

export function stopSpeaking() {
  speechSynthesis.cancel();
  playing?.pause();
}

/** Reads aloud with the device's own voice if it has one for the language, which is free, instant and works offline. */
export async function speak(markdown: string, done: () => void) {
  stopSpeaking();
  const text = markdown.replace(/[*_#`>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 2500);
  const language = SCRIPTS.find(([script]) => script.test(text))?.[1] ?? "en";
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith(language));
  const voice = voices.find((v) => v.lang.endsWith("IN")) ?? voices[0];
  if (voice) {
    speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(text), { voice, lang: voice.lang, onend: done, onerror: done }));
    return;
  }
  const response = await fetch("/api/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
  if (!response.ok) throw new Error(await problem(response));
  const url = URL.createObjectURL(await response.blob());
  playing = Object.assign(new Audio(url), { onended: () => { URL.revokeObjectURL(url); done(); } });
  await playing.play();
}
