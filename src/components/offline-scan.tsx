"use client";

import { useEffect, useRef, useState } from "react";
import type { Worker } from "tesseract.js";
import { shrink } from "@/lib/client";
import { addScan, listScans, removeScan, type Scan } from "@/lib/scans";
import { Button } from "./ui";

export function OfflineScan() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const worker = useRef<Promise<Worker>>(null);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listScans().then(setScans, () => {});
    if (process.env.NODE_ENV === "production") void navigator.serviceWorker?.register("/sw.js").catch(() => {});
    return () => { void worker.current?.then((w) => w.terminate(), () => {}); };
  }, []);

  // Everything the reader needs comes from this site and is kept on the device after the first time.
  const reader = () => (worker.current ??= import("tesseract.js").then(({ createWorker }) => createWorker(["eng", "hin"], 1, {
    workerPath: "/ocr/worker.min.js", corePath: "/ocr", langPath: "/ocr", workerBlobURL: false,
    logger: (m) => { if (m.status === "recognizing text") setStatus(`Reading, ${Math.round(m.progress * 100)}%`); },
  })).catch((e) => { worker.current = null; throw e; }));

  async function prepare() {
    setProblem(""); setStatus("Getting ready. The first time downloads about 10 MB.");
    try { await reader(); setStatus("Ready. This page now works without internet."); }
    catch { setStatus(""); setProblem("The reader couldn't be downloaded. Connect to the internet once, then it works offline."); }
  }
  async function read(file?: File) {
    if (!file) return;
    setProblem(""); setText(""); setStatus("Opening the reader");
    try {
      const photo = await shrink(file, 2200);
      const { data } = await (await reader()).recognize(photo);
      if (data.text.trim()) setText(data.text.trim()); else setProblem("No words were found. Try a closer, brighter photo taken straight on.");
    } catch (e) { setProblem(e instanceof Error && e.message.startsWith("That file") ? e.message : "The reader couldn't start. Connect to the internet once so it can download, then it works offline."); }
    setStatus("");
  }
  async function save() {
    try { await addScan(text); setScans(await listScans()); setText(""); }
    catch { setProblem("This device wouldn't store the scan. Copy the text before you leave the page."); }
  }

  return <>
    <div className="card form">
      <div className="actions"><Button look="large" icon="camera" disabled={!!status && !status.startsWith("Ready")} onClick={() => picker.current?.click()}>Take or Choose a Photo</Button>
        <Button look="outline large" onClick={prepare}>Get Ready for Offline</Button></div>
      <input ref={picker} type="file" accept="image/*" hidden aria-label="Photo to read" onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ""; }} />
      {status && <p role="status" className="muted">{status}</p>}
      {problem && <p role="alert" className="notice">{problem}</p>}
      {text && <><label>What it says<textarea rows={10} value={text} onChange={(e) => setText(e.target.value)} /></label><Button onClick={save}>Keep on This Device</Button></>}
    </div>
    {scans.length > 0 && <section><h2>Kept on this device</h2><ul className="rows">{scans.map((s) => <li key={s.id} className="card"><p className="clip">{s.text}</p>
      <Button look="ghost" icon="trash" onClick={async () => { await removeScan(s.id); setScans(await listScans()); }}>Delete</Button></li>)}</ul></section>}
  </>;
}
