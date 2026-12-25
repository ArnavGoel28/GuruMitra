import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { call, note, signUp } from "./helpers";

async function check(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  for (const theme of ["light", "dark"]) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(wide, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`), `${path} in ${theme}`).toEqual([]);
  }
}

test("every page fits, is accessible and logs no errors", async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()} ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${page.url()} ${e.message}`));
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/offline-scan", "/privacy", "/suspended"]) await check(page, path);
  await signUp(page);
  const id = crypto.randomUUID();
  await call(page, "/api/documents", "POST", note(id));
  await call(page, "/api/week", "PUT", { slots: [1, 2, 3, 4, 5, 6].flatMap((weekday) => ["09:00", "10:00", "11:00"].map((start) => ({ weekday, start, className: "Class 5", subject: "Maths" }))) });
  for (const path of ["home", "assistant", "library", `library/${id}`, "lessons", "worksheets", "boards", "simplify", "mark", "scan", "timetable", "week", "wellbeing", "account"]) await check(page, `/${path}`);
  expect(errors).toEqual([]);
});
