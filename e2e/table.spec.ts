import { expect, test } from "@playwright/test";

test.describe("対応表", () => {
  test("対応表を開くと、365 日分の世界樹歴と太陽暦の対応が表示され、トップページへ戻れる", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 対応表のページがある", async () => {
      await page.clock.install({ time: new Date(2026, 11, 26, 12, 0, 0) });
    });

    // When
    await test.step("操作: 対応表を開く", async () => {
      await page.goto("/table");
    });

    // Then
    await test.step("期待: 見出しと 365 日分の対応が表示される", async () => {
      await expect(
        page.getByRole("heading", { name: "太陽暦と世界樹歴の対応表" }),
      ).toBeVisible();
      const rows = page.getByRole("table").locator("tbody tr");
      await expect(rows).toHaveCount(365);
      // 並び順そのものが約束のため、先頭と末尾の行で確認する
      await expect(rows.first()).toContainText("皇帝ノ月 1 日");
      await expect(rows.first()).toContainText("1 月 1 日");
      await expect(rows.last()).toContainText("鬼乎ノ日");
      await expect(rows.last()).toContainText("12 月 31 日");
    });
    await test.step("操作: トップページへ戻る", async () => {
      await page.getByRole("link", { name: "冒険者の暦へ戻る" }).click();
    });
    await test.step("期待: トップページが表示される", async () => {
      await expect(page).toHaveURL("/", { timeout: 15_000 });
      await expect(
        page.getByRole("region", { name: "月カレンダー" }),
      ).toBeVisible();
    });
  });

  test("「このアプリについて」を開いているとき、対応表のリンクを選ぶと、対応表が表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: トップページで「このアプリについて」を開いている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 26, 12, 0, 0) });
      await page.goto("/");
      await page.getByRole("button", { name: "このアプリについて" }).click();
      await expect(
        page.getByRole("dialog", { name: "このアプリについて" }),
      ).toBeVisible();
    });

    // When
    await test.step("操作: 対応表のリンクを選ぶ", async () => {
      await page
        .getByRole("dialog", { name: "このアプリについて" })
        .getByRole("link", { name: "太陽暦との対応表を見る" })
        .click();
    });

    // Then
    await test.step("期待: 対応表が表示される", async () => {
      await expect(page).toHaveURL("/table", { timeout: 15_000 });
      await expect(
        page.getByRole("heading", { name: "太陽暦と世界樹歴の対応表" }),
      ).toBeVisible();
    });
  });
});
