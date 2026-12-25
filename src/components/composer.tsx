"use client";

import { useEffect, useRef, useState } from "react";
import { api, shrink, toDataUrl } from "@/lib/client";
import { Icon } from "./ui";

type Props = { placeholder: string; busy: boolean; onSend: (text: string, photo?: string) => void; onStop: () => void; photos?: boolean };

export function Composer({ placeholder, busy, onSend, onStop, photos }: Props) {
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [problem, setProblem] = useState("");
  const [voice, setVoice] = useState<"idle" | "recording" | "writing">("idle");
  const picker = useRef<HTMLInputElement>(null);
  const recorder = useRef<MediaRecorder>(null);
  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), []);

  const send = () => {
    if (busy || !(text.trim() || photo)) return;
    onSend(text.trim(), photo);
    setText(""); setPhoto(undefined); setProblem("");
  };

  async function record() {
    if (voice === "recording") { recorder.current?.stop(); return; }
    setProblem("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const pieces: Blob[] = [];
      const r = new MediaRecorder(stream, { audioBitsPerSecond: 24_000 });
      recorder.current = r;
      r.ondataavailable = (e) => pieces.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setVoice("writing");
        try {
          const { text: heard } = await api<{ text: string }>("/api/transcribe", "POST", { audio: await toDataUrl(new Blob(pieces, { type: r.mimeType.split(";")[0] })) });
          if (heard) setText((now) => (now ? `${now} ${heard}` : heard));
          else setProblem("No words were heard. Try again closer to the microphone.");
        } catch (e) { setProblem((e as Error).message); }
        setVoice("idle");
      };
      r.start();
      setVoice("recording");
      setTimeout(() => r.state === "recording" && r.stop(), 90_000);
    } catch { setProblem("The microphone is off. Allow it in your browser's settings to speak."); }
  }

  return <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
    {photo && <div className="attached">
      {/* eslint-disable-next-line @next/next/no-img-element -- a local preview */}
      <img src={photo} alt="Your photo" /><button type="button" aria-label="Remove photo" onClick={() => setPhoto(undefined)}><Icon name="x" /></button></div>}
    <textarea aria-label="Your message" rows={1} maxLength={3000} placeholder={voice === "recording" ? "Listening…" : voice === "writing" ? "Writing down what you said…" : placeholder}
      value={text} onChange={(e) => setText(e.target.value)}
      onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
    <div>
      {photos && <><button type="button" className="round first" aria-label="Attach a photo" onClick={() => picker.current?.click()}><Icon name="plus" /></button>
        <input ref={picker} type="file" accept="image/*" hidden onChange={async (e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) try { setPhoto(await shrink(file)); } catch (x) { setProblem((x as Error).message); } }} /></>}
      <button type="button" className={`round ${voice === "recording" ? "recording" : ""}`} disabled={voice === "writing"} aria-label={voice === "recording" ? "Stop recording" : "Speak"} onClick={record}><Icon name={voice === "recording" ? "stop" : "microphone"} /></button>
      {busy ? <button type="button" className="round send" aria-label="Stop" onClick={onStop}><Icon name="stop" /></button>
        : <button className="round send" aria-label="Send" disabled={!(text.trim() || photo)}><Icon name="arrow-up" /></button>}
    </div>
    {problem && <p role="alert" className="notice">{problem}</p>}
  </form>;
}
