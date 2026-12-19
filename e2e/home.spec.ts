import { expect, test } from "@playwright/test";

test("トップページにアプリ名が表示される", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "冒険者の暦" })).toBeVisible();
});
