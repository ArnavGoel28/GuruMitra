import { expect, test } from "@playwright/test";
import { PASSWORD, signUp } from "./helpers";

const PHOTO = { name: "page.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64") };

test("a teacher sets up a week and plans a lesson from the bus route", async ({ page }) => {
  await signUp(page);
  await page.getByRole("link", { name: "Set Up My Week" }).click();
  for (const day of ["Mon", "Wed", "Fri"]) {
    await page.getByRole("button", { name: day }).click();
    await page.getByRole("button", { name: "Add a Lesson" }).click();
    await page.getByLabel("Class", { exact: true }).fill("Class 5");
    await page.getByLabel("Subject").fill("Maths");
  }
  await page.getByRole("button", { name: "Save My Week" }).click();
  await expect(page.getByText("0 of 1 lesson is ready")).toBeVisible();
  await page.getByRole("link", { name: "Plan This Lesson" }).click();
  await expect(page.getByLabel("Class", { exact: true })).toHaveValue("Class 5");
  await page.getByLabel("Topic").fill("Halves");
  await page.getByRole("button", { name: "Write Plan" }).click();
  await expect(page.getByText("Saved to library")).toBeVisible();
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page.getByText("1 of 1 lesson is ready")).toBeVisible();
  await expect(page.locator(".stops").getByRole("link", { name: "Sharing equally" })).toBeVisible();
});

test("a worksheet can be made, checked, edited, found and deleted", async ({ page }) => {
  await signUp(page);
  await page.goto("/worksheets");
  await page.getByLabel("Topic").fill("Fractions");
  await page.getByLabel("Class", { exact: true }).fill("Class 5");
  await page.getByRole("button", { name: "Make Worksheet" }).click();
  await expect(page.getByText("Saved to library")).toBeVisible();
  await expect(page.getByText("Answer:")).toHaveCount(0);
  await page.getByRole("button", { name: "Show Answers" }).click();
  await expect(page.getByText("3/5 km")).toBeVisible();
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Title").fill("Fractions for Friday");
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText("Changes saved")).toBeVisible();
  await page.getByRole("link", { name: "Library", exact: true }).click();
  await page.getByLabel("Search titles").fill("friday");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: /Fractions for Friday/ }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete Worksheet" }).click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByText("Nothing here yet")).toBeVisible();
});

test("marking, scanning, boards and simplifying all save their result", async ({ page }) => {
  await signUp(page);
  await page.goto("/mark");
  await page.locator("input[type=file]").first().setInputFiles(PHOTO);
  await expect(page.getByAltText("Photo 1")).toBeVisible();
  await page.getByRole("button", { name: "Suggest Marks" }).click();
  await expect(page.getByText("out of 3")).toBeVisible();
  await expect(page.getByText("Saved to library")).toBeVisible();

  await page.goto("/scan");
  await page.locator("input[type=file]").setInputFiles(PHOTO);
  await expect(page.getByAltText("Photo 1")).toBeVisible();
  await page.getByRole("button", { name: "Read Photo" }).click();
  await expect(page.getByText("Saved to library")).toBeVisible();
  await expect(page.locator(".doc img")).toHaveCount(0); // An image address written by the AI is never loaded.

  await page.goto("/boards");
  await page.getByLabel("Topic").fill("Water");
  await page.getByLabel("Class", { exact: true }).fill("Class 5");
  await page.getByRole("button", { name: "Lay Out Board" }).click();
  await expect(page.getByText("Evaporation")).toBeVisible();

  await page.goto("/simplify");
  await page.getByLabel("Text").fill("Photosynthesis converts light.");
  await page.getByLabel("Class", { exact: true }).fill("Class 5");
  await page.getByRole("button", { name: "Simplify", exact: true }).click();
  await expect(page.getByText("Chlorophyll")).toBeVisible();
  await expect(page.getByText("Saved to library")).toBeVisible();
});

test("a failed AI request says so, saves nothing and hides provider details", async ({ page }) => {
  await signUp(page);
  await page.goto("/simplify");
  await page.getByLabel("Text").fill("FAIL PLEASE");
  await page.getByLabel("Class", { exact: true }).fill("Class 5");
  await page.getByRole("button", { name: "Simplify", exact: true }).click();
  await expect(page.locator("#result [role=alert]")).toHaveText("The AI couldn't finish that. Try again.");
  await page.goto("/library");
  await expect(page.getByText("Nothing here yet")).toBeVisible();
});

test("the assistant answers, uses tools, and only the person can delete", async ({ page }) => {
  await signUp(page);
  await page.keyboard.press("Control+k");
  const box = page.getByLabel("Your message");
  await box.fill("How do I start fractions?");
  await box.press("Enter");
  await expect(page.getByText("Name each part")).toBeVisible();
  await expect(page).toHaveURL(/\/assistant\/[0-9a-f-]{36}$/);
  await box.fill("Now a worksheet");
  await box.press("Enter");
  await expect(page.getByText("Done with create_worksheet.")).toBeVisible();
  await box.fill("Please delete it");
  await box.press("Enter");
  await expect(page.getByText("Delete “Adding fractions”?")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Name each part")).toBeVisible(); // The chat was saved.
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Deleted “Adding fractions”.")).toBeVisible();
  await page.goto("/library");
  await expect(page.getByText("Nothing here yet")).toBeVisible();
  await page.goto("/assistant");
  await page.getByText("Earlier chats").click();
  await page.getByRole("link", { name: "How do I start fractions?" }).click();
  await page.getByRole("button", { name: "Delete Chat" }).click();
  await page.getByRole("button", { name: "Press Again to Delete" }).click();
  await expect(page).toHaveURL(/\/assistant$/);
});

test("speech is written into the message box", async ({ page }) => {
  await signUp(page);
  await page.goto("/assistant");
  await page.getByRole("button", { name: "Speak" }).click();
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Stop recording" }).click();
  await expect(page.getByLabel("Your message")).toHaveValue("Plan a lesson on light");
});

test("helplines appear before and without the AI", async ({ page }) => {
  await signUp(page, "student");
  await page.goto("/wellbeing");
  await expect(page.getByRole("link", { name: /14416/ })).toBeVisible();
  await page.route("**/api/wellbeing", (r) => r.abort());
  await page.getByLabel("Your message").fill("I want to die");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("heading", { name: "You deserve help right now" })).toBeVisible();
  await expect(page.getByRole("link", { name: /1098/ })).toHaveAttribute("href", "tel:1098");
  await page.unroute("**/api/wellbeing");
  await page.getByRole("button", { name: "Clear This Chat" }).click();
  await page.getByLabel("Your message").fill("I am tired");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("That sounds heavy")).toBeVisible();
});

test("a timetable is solved, saved and used as a week", async ({ page }) => {
  await signUp(page);
  await page.goto("/timetable");
  await page.getByLabel("Ask in your own words").fill("Mr Rao only before 14:00");
  await page.getByRole("button", { name: "Change Teacher Settings" }).click();
  await expect(page.getByText("Changed Mr Rao")).toBeVisible();
  await page.getByRole("button", { name: "Make Timetable" }).click();
  await expect(page.getByRole("heading", { name: "No clashes" })).toBeVisible();
  await page.getByRole("button", { name: "Save Timetable" }).click();
  await expect(page).toHaveURL(/\/library\//);
  await page.getByLabel("Show").selectOption("teacher:Mr Rao");
  await page.getByRole("button", { name: "Use as My Week" }).click();
  await expect(page.locator(".stops li").first()).toBeVisible();
  await page.goto("/timetable");
  await page.getByLabel("Students").first().fill("900");
  await page.getByRole("button", { name: "Make Timetable" }).click();
  await expect(page.getByText("This can't work yet")).toBeVisible();
});

test("the offline scanner reads print with no network", async ({ page, context }) => {
  test.setTimeout(90_000);
  await page.goto("/offline-scan");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.getByRole("button", { name: "Get Ready for Offline" }).click();
  await expect(page.getByText("This page now works without internet")).toBeVisible({ timeout: 45_000 });
  const image = await page.evaluate(() => {
    const c = Object.assign(document.createElement("canvas"), { width: 900, height: 260 });
    const x = c.getContext("2d")!;
    x.fillStyle = "#fff"; x.fillRect(0, 0, 900, 260); x.fillStyle = "#000"; x.font = "64px sans-serif"; x.fillText("School opens at nine", 60, 150);
    return c.toDataURL("image/png").split(",")[1]!;
  });
  await context.setOffline(true);
  await page.reload();
  await page.locator("input[type=file]").setInputFiles({ name: "board.png", mimeType: "image/png", buffer: Buffer.from(image, "base64") });
  await expect(page.getByLabel("What it says")).toHaveValue(/School opens at nine/, { timeout: 45_000 });
  await page.getByRole("button", { name: "Keep on This Device" }).click();
  await expect(page.getByRole("heading", { name: "Kept on this device" })).toBeVisible();
  await context.setOffline(false);
  await signUp(page);
  await page.goto("/scan");
  await page.getByRole("button", { name: "Save to Library" }).click();
  await expect(page.locator(".doc")).toContainText("School opens at nine");
});

test("signing out, signing in and deleting the account", async ({ page }) => {
  const email = await signUp(page);
  await page.getByRole("link", { name: "Your account" }).click();
  await page.getByLabel("Language").selectOption("Hindi");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Sign Out" }).click();
  await expect(page).toHaveURL(/3100\/$/);
  await page.goto("/home");
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("wrong-password-1");
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page.locator("form [role=alert]")).toBeVisible();
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForURL("**/home");
  await page.goto("/lessons");
  await expect(page.getByLabel("Language")).toHaveValue("Hindi");
  await page.goto("/account");
  await page.getByRole("button", { name: "Delete My Account" }).click();
  await page.getByLabel("Your password").fill(PASSWORD);
  await page.getByRole("button", { name: "Delete Everything" }).click();
  await expect(page).toHaveURL(/3100\/$/);
  await page.goto("/home");
  await expect(page).toHaveURL(/\/sign-in$/);
});
