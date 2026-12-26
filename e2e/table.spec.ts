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
        page.getByRole("heading", { name: "対応表", exact: true }),
      ).toBeVisible();
      await expect(page.getByRole("table").locator("thead th")).toHaveText([
        "#",
        "太陽暦",
        "世界樹歴",
        "読み",
        "英名",
      ]);
      const rows = page.getByRole("table").locator("tbody tr");
      await expect(rows).toHaveCount(365);
      // 並び順そのものが約束のため、先頭と末尾の行で確認する
      await expect(rows.first()).toContainText("1/1");
      await expect(rows.first()).toContainText("皇帝ノ月 1 日");
      await expect(rows.first()).toContainText("こうていのつき");
      await expect(rows.first()).toContainText("Emperor");
      await expect(rows.last()).toContainText("12/31");
      await expect(rows.last()).toContainText("鬼乎ノ日");
      await expect(rows.last()).toContainText("ものかのひ");
      await expect(rows.last()).toContainText("Summoner");
    });
    await test.step("操作: 一番下の「トップへ戻る」でトップページへ戻る", async () => {
      const backLinks = page.getByRole("link", { name: "トップへ戻る" });
      await expect(backLinks).toHaveCount(2);
      await backLinks.last().click();
    });
    await test.step("期待: トップページが表示される", async () => {
      await expect(page).toHaveURL("/", { timeout: 15_000 });
      await expect(
        page.getByRole("region", { name: "月カレンダー" }),
      ).toBeVisible();
    });
  });

  test("トップページを開いているとき、「対応表で見る」を選ぶと、対応表が表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: トップページを開いている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 26, 12, 0, 0) });
      await page.goto("/");
    });

    // When
    await test.step("操作: 「対応表で見る」を選ぶ", async () => {
      await page.getByRole("link", { name: "対応表で見る" }).click();
    });

    // Then
    await test.step("期待: 対応表が表示される", async () => {
      await expect(page).toHaveURL("/table", { timeout: 15_000 });
      await expect(
        page.getByRole("heading", { name: "対応表", exact: true }),
      ).toBeVisible();
    });
  });
});
