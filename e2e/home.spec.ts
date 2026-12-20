import { expect, test } from "@playwright/test";

test("日時が 2026-12-19 16:49 のとき、トップページを開くと、今日の太陽暦と世界樹歴が表示される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 である", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
  });

  // When
  await test.step("操作: トップページを開く", async () => {
    await page.goto("/");
  });

  // Then
  await test.step("期待: 太陽暦の日時と世界樹歴が表示される", async () => {
    await expect(page.getByText("12 月 19 日 (土)")).toBeVisible();
    await expect(page.getByText("16:49")).toBeVisible();
    // 月カレンダーのセルにも同じ日付が出るため、時計側 (先頭) を見る
    await expect(page.getByText("怒猪ノ月 17 日").first()).toBeVisible();
  });
});

test("日時が 2026-12-19 16:49 のとき、トップページを開くと、今月の太陽暦基準カレンダーが表示される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 である", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
  });

  // When
  await test.step("操作: トップページを開く", async () => {
    await page.goto("/");
  });

  // Then
  await test.step("期待: 今月の見出しと対応する世界樹歴、今日のセルが表示される", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(calendar).toBeVisible();
    await expect(
      calendar.getByRole("heading", { name: /2026 年 12 月/ }),
    ).toBeVisible();
    await expect(calendar.getByText("怒猪ノ月 1 日")).toBeVisible();
    // 月の切り替わりでない日にも月名が付く
    await expect(calendar.getByText("怒猪ノ月 20 日")).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toContainText("19");
  });
});

test("日時が 2026-12-19 16:49 のとき、次月へ送ると、翌年 1 月のカレンダーが表示され、今日の強調は付かない", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 次月へ送る", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "次月" }).click();
  });

  // Then
  await test.step("期待: 翌年 1 月の見出しと対応する世界樹歴が表示され、今日の強調は無い", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2027 年 1 月/ }),
    ).toBeVisible();
    await expect(calendar.getByText("皇帝ノ月 1 日")).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toHaveCount(0);
  });
});

test("日時が 2026-12-19 16:49 のとき、前月へ送ると、前月のカレンダーが表示される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 前月へ送る", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "前月" }).click();
  });

  // Then
  await test.step("期待: 前月の見出しと対応する世界樹歴が表示される", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2026 年 11 月/ }),
    ).toBeVisible();
    await expect(calendar.getByText("火鳥ノ月 25 日")).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toHaveCount(0);
  });
});

test("日時が 2026-12-19 16:49 で次月を表示しているとき、「今日」を選ぶと、今月のカレンダーへ戻り、今日が強調される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、次月を表示している", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "次月" }).click();
    await expect(
      calendar.getByRole("heading", { name: /2027 年 1 月/ }),
    ).toBeVisible();
  });

  // When
  await test.step("操作: 「今日」を選ぶ", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "今日" }).click();
  });

  // Then
  await test.step("期待: 今月の見出しが表示され、今日のセルが強調される", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2026 年 12 月/ }),
    ).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toContainText("19");
  });
});
