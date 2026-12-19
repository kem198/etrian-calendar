import { expect, test } from "@playwright/test";

test("トップページを開くと、今日の太陽暦と世界樹歴が表示される", async ({
  page,
}) => {
  await test.step("前提: 2026 年 12 月 19 日 16 時 49 分である", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
  });

  await test.step("操作: トップページを開く", async () => {
    await page.goto("/");
  });

  await test.step("期待: 太陽暦の日時と世界樹歴が表示される", async () => {
    await expect(page.getByText("12 月 19 日 (土)")).toBeVisible();
    await expect(page.getByText("16:49")).toBeVisible();
    await expect(page.getByText("怒猪ノ月 17 日")).toBeVisible();
  });
});
