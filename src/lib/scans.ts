"use client";

import { openDB } from "idb";

// Scans made without internet wait here, on the device, until the person saves them to their library.
export type Scan = { id: string; text: string; at: number };
const open = () => openDB<{ scans: { key: string; value: Scan } }>("gurumitra", 1, { upgrade: (db) => { db.createObjectStore("scans", { keyPath: "id" }); } });

export const addScan = async (text: string) => { await (await open()).put("scans", { id: crypto.randomUUID(), text, at: Date.now() }); };
export const listScans = async () => (await (await open()).getAll("scans")).sort((a, b) => b.at - a.at);
export const removeScan = async (id: string) => (await open()).delete("scans", id);
