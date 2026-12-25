"use client";

import { useRef, useState } from "react";
import { shrink } from "@/lib/client";
import { LANGUAGES } from "@/lib/content";
import { Button, Icon } from "./ui";

export const Language = ({ value }: { value: string }) => (
  <label>Language<select name="language" defaultValue={value}>{LANGUAGES.map((l) => <option key={l}>{l}</option>)}</select></label>
);
export const Request = () => <details><summary>More options<Icon name="caret-down" /></summary>
  <label>Anything else?<textarea name="request" rows={3} maxLength={600} placeholder="For example, use examples from farming" /></label></details>;

export function Segments({ name, legend, options, value }: { name: string; legend: string; options: string[]; value: string }) {
  return <fieldset><legend>{legend}</legend><div className="segments">{options.map((o) =>
    <label key={o}><input type="radio" name={name} value={o} defaultChecked={o === value} /><span>{o}</span></label>)}</div></fieldset>;
}

/** Photos are shrunk on the device and travel with the form as hidden fields. */
export function Photos({ name, label, max, hint }: { name: string; label: string; max: number; hint?: string }) {
  const [photos, setPhotos] = useState<string[]>([]);
  const [problem, setProblem] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  async function add(files: FileList | null) {
    setProblem("");
    try {
      const added = await Promise.all([...(files ?? [])].slice(0, max - photos.length).map((f) => shrink(f)));
      setPhotos((now) => [...now, ...added]);
    } catch (e) { setProblem((e as Error).message); }
    if (picker.current) picker.current.value = "";
  }
  return <div className="photos" role="group" aria-label={label}>
    <span className="label">{label}</span>{hint && <span className="muted small">{hint}</span>}
    {photos.length > 0 && <ul>{photos.map((p, i) => <li key={i}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a local preview that never leaves the device as a URL */}
      <img src={p} alt={`Photo ${i + 1}`} /><button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => setPhotos(photos.filter((_, j) => j !== i))}><Icon name="x" /></button>
      <input type="hidden" name={name} value={p} /></li>)}</ul>}
    {photos.length < max && <Button look="outline" icon="camera" onClick={() => picker.current?.click()}>{photos.length ? "Add Another Photo" : "Add a Photo"}</Button>}
    <input ref={picker} type="file" accept="image/*" multiple={max > 1} hidden aria-label={label} onChange={(e) => add(e.target.files)} />
    {problem && <p role="alert" className="notice">{problem}</p>}
  </div>;
}

export const ClassField = ({ classes, value }: { classes: string[]; value?: string }) => (
  <label>Class<input name="className" required maxLength={80} list="classes" placeholder="Class 5" defaultValue={value ?? classes[0]} />
    <datalist id="classes">{classes.map((c) => <option key={c} value={c} />)}</datalist></label>
);
