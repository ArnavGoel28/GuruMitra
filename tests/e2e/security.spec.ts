import { expect, test } from "@playwright/test";
import { call, note, signUp } from "./helpers";

test("nothing opens without signing in", async ({ page, request }) => {
  for (const path of ["home", "assistant", "library", "lessons", "worksheets", "boards", "simplify", "mark", "scan", "timetable", "week", "wellbeing", "account", "admin", "welcome"]) {
    await page.goto(`/${path}`);
    await expect(page, path).toHaveURL(/\/sign-in$/);
  }
  const headers = { origin: "http://localhost:3100" };
  for (const [path, method] of [["chat", "POST"], ["studio/lesson", "POST"], ["documents", "POST"], ["documents/x", "DELETE"], ["week", "PUT"], ["admin/x", "PATCH"], ["me", "PATCH"], ["wellbeing", "POST"], ["transcribe", "POST"], ["speech", "POST"], ["wishes", "POST"]])
    expect((await request.fetch(`/api/${path}`, { method, headers, data: {} })).status(), path).toBe(401);
});

test("another person's work can't be read, changed, deleted or overwritten", async ({ browser }) => {
  const [a, b] = await Promise.all([browser.newContext(), browser.newContext()]);
  const [owner, other] = [await a.newPage(), await b.newPage()];
  await signUp(owner);
  await signUp(other);
  const id = crypto.randomUUID();
  expect((await call(owner, "/api/documents", "POST", note(id))).status).toBe(200);
  expect((await call(other, `/api/documents/${id}`, "PATCH", { content: { title: "x", text: "x" } })).status).toBe(404);
  await call(other, `/api/documents/${id}`, "DELETE");
  expect((await call(other, "/api/documents", "POST", note(id))).status).toBeGreaterThanOrEqual(400);
  await other.goto(`/library/${id}`);
  await expect(other.getByText("That page isn't here")).toBeVisible();
  await other.goto(`/worksheets?from=${id}`);
  await expect(other.getByText("That page isn't here")).toBeVisible();

  const chat = crypto.randomUUID();
  await call(owner, "/api/chat", "POST", { id: chat, text: "Owner's secret plan" });
  await call(other, "/api/chat", "POST", { id: chat, text: "Take over" });
  await call(other, `/api/chat/${chat}`, "DELETE");
  await other.goto(`/assistant/${chat}`);
  await expect(other.getByText("That page isn't here")).toBeVisible();
  await owner.goto(`/assistant/${chat}`);
  await expect(owner.locator(".you")).toHaveText("Owner's secret plan");
  await owner.goto(`/library/${id}`);
  await expect(owner.getByText("Only mine")).toBeVisible();
});

test("students can't use teacher tools or raise their own role", async ({ page }) => {
  await signUp(page, "student");
  for (const path of ["lessons", "boards", "mark", "timetable", "week", "admin"]) {
    await page.goto(`/${path}`);
    await expect(page, path).toHaveURL(/\/home$/);
  }
  expect((await call(page, "/api/studio/lesson", "POST", { id: crypto.randomUUID(), input: {} })).status).toBe(403);
  await call(page, "/api/me", "PATCH", { role: "teacher" });
  expect((await call(page, "/api/me", "PATCH", { role: "admin" })).status).toBe(400);
  await call(page, "/api/auth/update-user", "POST", { role: "admin" });
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/home$/);
  await page.goto("/lessons");
  await expect(page).toHaveURL(/\/home$/);
});

test("requests from other sites and bad input are refused", async ({ page }) => {
  await signUp(page);
  const from = (origin?: string) => page.request.fetch("/api/week", { method: "PUT", headers: origin ? { origin } : {}, data: { slots: [] } });
  expect((await from("https://evil.example")).status()).toBe(403);
  expect((await from()).status()).toBe(403);
  expect((await from("http://localhost:3100")).status()).toBe(200);
  expect((await call(page, "/api/week", "PUT", { slots: [{ weekday: 9, start: "25:00", className: "", subject: "" }] })).status).toBe(400);
  expect((await call(page, "/api/studio/constructor", "POST", {})).status).toBe(404);
  expect((await call(page, "/api/chat", "POST", { id: crypto.randomUUID(), text: "x".repeat(7000) })).status).toBe(400);
});

test("AI use is limited, even with many requests at once", async ({ page }) => {
  await signUp(page);
  const results = await page.evaluate(() => Promise.all(Array.from({ length: 12 }, () =>
    fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: crypto.randomUUID(), text: "Hello" }) }).then((r) => r.status))));
  expect(results.filter((s) => s === 200)).toHaveLength(8);
  expect(results.filter((s) => s === 429)).toHaveLength(4);
});

test("pages carry a strict content policy", async ({ page }) => {
  await signUp(page);
  const response = await page.goto("/home");
  const policy = response!.headers()["content-security-policy"]!;
  expect(policy).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic';/);
  expect(policy).toContain("connect-src 'self'");
  expect(response!.headers()["x-powered-by"]).toBeUndefined();
});
