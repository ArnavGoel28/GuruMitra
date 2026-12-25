"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { listScans, removeScan, type Scan } from "@/lib/scans";
import { Button } from "./ui";

export function ImportScans() {
  const router = useRouter();
  const [scans, setScans] = useState<Scan[]>([]);
  const [problem, setProblem] = useState("");
  useEffect(() => { listScans().then(setScans, () => {}); }, []);
  async function save(scan: Scan) {
    try {
      // The scan's own ID becomes the document's, so trying twice can't save it twice.
      await api("/api/documents", "POST", { id: scan.id, kind: "notes", content: { title: scan.text.split("\n")[0]!.slice(0, 80) || "Scan", text: scan.text } });
      await removeScan(scan.id);
      router.push(`/library/${scan.id}`);
    } catch (e) { setProblem((e as Error).message); }
  }
  if (!scans.length) return null;
  return <section><h2>Scanned without internet</h2>{problem && <p role="alert" className="notice">{problem}</p>}
    <ul className="rows">{scans.map((s) => <li key={s.id} className="card"><p className="clip">{s.text}</p><Button look="outline" onClick={() => save(s)}>Save to Library</Button></li>)}</ul></section>;
}
