import { expect, type Page } from "@playwright/test";

let count = 0;
export const PASSWORD = "chalk-and-slate-9";
export async function signUp(page: Page, role: "teacher" | "student" = "teacher") {
  const email = `person${Date.now()}${count++}@example.com`;
  await page.goto("/sign-up");
  await page.getByLabel("Your name").fill("Asha Verma");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create Account" }).click();
  await page.getByText(role === "teacher" ? "I teach" : "I'm a student").click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL("**/home");
  await page.waitForLoadState("networkidle");
  return email;
}

/** Calls the API from inside the page, with its cookies and origin. */
export const call = (page: Page, path: string, method: string, body?: unknown) =>
  page.evaluate(async ([p, m, b]) => {
    const r = await fetch(p as string, { method: m as string, headers: { "Content-Type": "application/json" }, body: b === undefined ? undefined : JSON.stringify(b) });
    return { status: r.status, text: await r.text() };
  }, [path, method, body] as const);

export const note = (id: string) => ({ id, kind: "notes", content: { title: "Private note", text: "Only mine" } });
