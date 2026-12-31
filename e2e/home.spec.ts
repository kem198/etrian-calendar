import { expect, test, type Page } from "@playwright/test";

// 前提として保存済みの表示基準を用意する。初期値そのものを見るテストでは使わない
async function seedSavedBasis(page: Page, basis: "solar" | "etrian") {
  await page.addInitScript((savedBasis) => {
    window.localStorage.setItem(
      "etrian-calendar:settings:v1",
      JSON.stringify({ basis: savedBasis }),
    );
  }, basis);
}

test.describe("ページの表示", () => {
  test("日時が 2026-12-19 16:49 のとき、トップページを開くと、今日の太陽暦と世界樹暦が表示される", async ({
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
    await test.step("期待: 太陽暦の日付と世界樹暦が表示される", async () => {
      await expect(page.getByText("12 月 19 日 (土)")).toBeVisible();
      // 時刻は右上の太陽暦側には出さず、左上のゲーム内時間へ分まで含める
      await expect(page.getByText("16:49")).toHaveCount(0);
      // 16:49 は夕方で、ゲーム内時間は午後 4 時 49 分になる
      await expect(
        page.getByText("ゲーム内時間 午後 4 時 49 分"),
      ).toBeAttached();
      // 時計の世界樹暦はルビ付き表示のため、読みは sr-only テキストで保つ
      await expect(
        page.getByText("怒猪ノ月 17 日", { exact: true }).first(),
      ).toBeVisible();
    });
  });

  test("トップページを開くと、favicon の link が出る", async ({ page }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 である", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await page.goto("/");
    });

    // Then
    await test.step("期待: SVG favicon の link が出て、URL が SVG を返す", async () => {
      const iconLink = page.locator('link[rel="icon"][type="image/svg+xml"]');
      await expect(iconLink).toHaveCount(1);
      const href = await iconLink.getAttribute("href");
      expect(href).toBeTruthy();
      const response = await page.request.get(href as string);
      expect(response.ok()).toBe(true);
      expect(response.headers()["content-type"]).toContain("image/svg+xml");
    });
  });

  test("トップページを開くと、OGP 画像の meta が出て PNG が返る", async ({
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
    await test.step("期待: og:image の meta が出て、URL が PNG を返す", async () => {
      const ogImage = page.locator('meta[property="og:image"]');
      await expect(ogImage).toHaveCount(1);
      const content = await ogImage.getAttribute("content");
      expect(content).toBeTruthy();
      // metadataBase で本番の絶対 URL になるため、パスだけを取り出して
      // テストサーバー側の画像を確認する
      const url = new URL(content as string, "https://example.com");
      const response = await page.request.get(url.pathname + url.search);
      expect(response.ok()).toBe(true);
      expect(response.headers()["content-type"]).toContain("image/png");
    });
  });

  test("トップページを開くと、apple-touch-icon の link が出て PNG が返る", async ({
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
    await test.step("期待: apple-touch-icon の link が出て、URL が PNG を返す", async () => {
      const iconLink = page.locator('link[rel="apple-touch-icon"]');
      await expect(iconLink).toHaveCount(1);
      const href = await iconLink.getAttribute("href");
      expect(href).toBeTruthy();
      const response = await page.request.get(href as string);
      expect(response.ok()).toBe(true);
      expect(response.headers()["content-type"]).toContain("image/png");
    });
  });

  test("日時が 2026-12-20 23:59 のとき、日付が変わると、今日の強調が翌日へ移る", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-20 23:59:30 でトップページを開いている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 20, 23, 59, 30) });
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "12 月 20 日",
      );
    });

    // When
    await test.step("操作: 1 分進めて日付をまたぐ", async () => {
      await page.clock.fastForward(60_000);
    });

    // Then
    await test.step("期待: 時計の日付と今日の強調が 21 日へ移る", async () => {
      await expect(page.getByText("12 月 21 日 (月)")).toBeVisible();
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "12 月 21 日",
      );
    });
  });

  test("日時が 2026-12-30 23:59 のとき、日付が変わると、今日の強調と画面の色が鬼乎ノ日へ切り替わる", async ({
    page,
  }) => {
    // Given
    let segmentColorBefore = "";
    await test.step("前提: 日時が 2026-12-30 23:59:30 でトップページを開いている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 30, 23, 59, 30) });
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "12 月 30 日",
      );
      segmentColorBefore = await calendar
        .getByRole("group", { name: "表示基準" })
        .evaluate((element) => getComputedStyle(element).backgroundColor);
    });

    // When
    await test.step("操作: 1 分進めて鬼乎ノ日へまたぐ", async () => {
      await page.clock.fastForward(60_000);
    });

    // Then
    await test.step("期待: 今日の強調が鬼乎ノ日へ移り、切り替え UI の地色が変わる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "12 月 31 日",
      );
      // 正確な色値ではなく、鬼乎ノ日へ切り替わったことだけを見る
      await expect(
        calendar.getByRole("group", { name: "表示基準" }),
      ).not.toHaveCSS("background-color", segmentColorBefore);
    });
  });

  test("日時が 2026-12-31 23:59 で今日を含む月を表示しているとき、年をまたぐと、時計と画面の色が皇帝ノ月へ切り替わり、表示も翌年 1 月へ送られる", async ({
    page,
  }) => {
    // Given
    let segmentColorBefore = "";
    await test.step("前提: 日時が 2026-12-31 23:59:59.800 で、太陽暦基準が保存されている", async () => {
      await page.clock.install({
        time: new Date(2026, 11, 31, 23, 59, 59, 800),
      });
      await page.clock.pauseAt(new Date(2026, 11, 31, 23, 59, 59, 800));
      await seedSavedBasis(page, "solar");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "31",
      );
      segmentColorBefore = await calendar
        .getByRole("group", { name: "表示基準" })
        .evaluate((element) => getComputedStyle(element).backgroundColor);
    });

    // When
    await test.step("操作: 300 ミリ秒進めて年をまたぐ", async () => {
      await page.clock.runFor(300);
    });

    // Then
    await test.step("期待: 時計が 1 月 1 日になり、表示が翌年 1 月へ送られて 1 日が強調され、切り替え UI の地色が変わる", async () => {
      await expect(page.getByText("1 月 1 日 (金)")).toBeVisible();
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2027 年 1 月/ }),
      ).toBeVisible();
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "皇帝ノ月 1 日",
      );
      // 正確な色値ではなく、皇帝ノ月へ切り替わったことだけを見る
      await expect(
        calendar.getByRole("group", { name: "表示基準" }),
      ).not.toHaveCSS("background-color", segmentColorBefore);
    });
  });

  test("日時が 2026-12-30 23:59 で世界樹暦基準の怒猪ノ月を表示しているとき、日付が変わると、鬼乎ノ日のページへ送られて鬼乎ノ日が強調される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-30 23:59:30 で、世界樹暦基準を表示している", async () => {
      await page.clock.install({ time: new Date(2026, 11, 30, 23, 59, 30) });
      await seedSavedBasis(page, "etrian");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2026 年 怒猪ノ月/,
      );
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "28",
      );
    });

    // When
    await test.step("操作: 1 分進めて鬼乎ノ日へまたぐ", async () => {
      await page.clock.fastForward(60_000);
    });

    // Then
    await test.step("期待: 鬼乎ノ日のページが表示され、鬼乎ノ日が強調される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2026 年 鬼乎ノ日/,
      );
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "鬼乎ノ日",
      );
    });
  });

  test("日時が 2026-12-31 23:59 で世界樹暦基準の鬼乎ノ日を表示しているとき、年をまたぐと、皇帝ノ月へ送られて皇帝ノ月 1 日が強調される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-31 23:59:30 で、世界樹暦基準を表示している", async () => {
      await page.clock.install({ time: new Date(2026, 11, 31, 23, 59, 30) });
      await seedSavedBasis(page, "etrian");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2026 年 鬼乎ノ日/,
      );
    });

    // When
    await test.step("操作: 1 分進めて年をまたぐ", async () => {
      await page.clock.fastForward(60_000);
    });

    // Then
    await test.step("期待: 皇帝ノ月が表示され、1 日が強調される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2027 年 皇帝ノ月/,
      );
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "1 月 1 日",
      );
    });
  });

  test("日時が 2027-01-28 23:59 で世界樹暦基準の皇帝ノ月を表示しているとき、日付が変わると、笛鼠ノ月へ送られて笛鼠ノ月 1 日が強調される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2027-01-28 23:59:30 で、世界樹暦基準を表示している", async () => {
      await page.clock.install({ time: new Date(2027, 0, 28, 23, 59, 30) });
      await seedSavedBasis(page, "etrian");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2027 年 皇帝ノ月/,
      );
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "28",
      );
    });

    // When
    await test.step("操作: 1 分進めて笛鼠ノ月へまたぐ", async () => {
      await page.clock.fastForward(60_000);
    });

    // Then
    await test.step("期待: 笛鼠ノ月が表示され、1 日が強調される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2027 年 笛鼠ノ月/,
      );
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "1 月 29 日",
      );
    });
  });

  test("日時が 2026-12-31 23:59 で別月を表示しているとき、年をまたいでも、表示中の月は変わらない", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-31 23:59:30 で、太陽暦基準が保存されていて前月を表示している", async () => {
      await page.clock.install({ time: new Date(2026, 11, 31, 23, 59, 30) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "前月" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 11 月/ }),
      ).toBeVisible();
    });

    // When
    await test.step("操作: 1 分進めて年をまたぐ", async () => {
      await page.clock.fastForward(60_000);
    });

    // Then
    await test.step("期待: 11 月の表示のままで、今日の強調は付かない", async () => {
      await expect(page.getByText("1 月 1 日 (金)")).toBeVisible();
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 11 月/ }),
      ).toBeVisible();
      await expect(calendar.locator('[aria-current="date"]')).toHaveCount(0);
    });
  });
});

test.describe("月カレンダーと移動", () => {
  test("日時が 2026-12-19 16:49 のとき、トップページを開くと、今月の世界樹暦基準カレンダーが表示される", async ({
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
    await test.step("期待: 怒猪ノ月の見出しと対応する太陽暦、今日のセルが表示され、世界樹暦ボタンが選択中になる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar).toBeVisible();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
      ).toBeVisible();
      await expect(
        calendar.getByRole("button", { name: "世界樹暦" }),
      ).toHaveAttribute("aria-pressed", "true");
      // 対応する太陽暦は月と日で改行して表示される
      await expect(
        calendar.getByText("12 月", { exact: true }).first(),
      ).toBeVisible();
      await expect(calendar.getByText("19 日", { exact: true })).toBeVisible();
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "17",
      );
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "12 月 19 日",
      );
    });
  });

  test("日時が 2026-12-19 16:49 のとき、次月へ送ると、翌年 1 月のカレンダーが表示され、今日の強調は付かない", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 次月へ送る", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "次月" }).click();
    });

    // Then
    await test.step("期待: 翌年 1 月の見出しと対応する世界樹暦が表示され、今日の強調は無い", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2027 年 1 月/ }),
      ).toBeVisible();
      await expect(
        calendar.getByText("皇帝ノ月 1 日", { exact: true }),
      ).toBeVisible();
      await expect(calendar.locator('[aria-current="date"]')).toHaveCount(0);
    });
  });

  test("日時が 2026-12-19 16:49 のとき、前月へ送ると、前月のカレンダーが表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 前月へ送る", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "前月" }).click();
    });

    // Then
    await test.step("期待: 前月の見出しと対応する世界樹暦が表示される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 11 月/ }),
      ).toBeVisible();
      await expect(
        calendar.getByText("火鳥ノ月 25 日", { exact: true }),
      ).toBeVisible();
      await expect(calendar.locator('[aria-current="date"]')).toHaveCount(0);
    });
  });

  test("日時が 2026-12-19 16:49 で次月を表示しているとき、「今日」を選ぶと、今月のカレンダーへ戻り、今日が強調される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、次月を表示している、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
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
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "19",
      );
    });
  });

  test("日時が 2026-12-20 12:00 のとき、翌年と前年へ送ると、表示中の月を保ったまま年だけ移動する", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-20 12:00 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 20, 12, 0, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 太陽暦基準で翌年へ送り、前年で戻す", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "翌年" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2027 年 12 月/ }),
      ).toBeVisible();
      await calendar.getByRole("button", { name: "前年" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
    });

    // Then
    await test.step("期待: 世界樹暦基準でも月を保ったまま年だけ移動する", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "世界樹暦" }).click();
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2026 年 怒猪ノ月/,
      );
      await calendar.getByRole("button", { name: "翌年" }).click();
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2027 年 怒猪ノ月/,
      );
      await calendar.getByRole("button", { name: "前年" }).click();
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2026 年 怒猪ノ月/,
      );
    });
  });

  test("日時が 2026-12-20 18:20 のとき、月を送って戻してから基準を切り替えると、12 月 31 日を含む月が表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-20 18:20 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 20, 18, 20, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 次月へ送って前月で戻し、世界樹暦基準へ切り替える", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "次月" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2027 年 1 月/ }),
      ).toBeVisible();
      await calendar.getByRole("button", { name: "前月" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
      await calendar.getByRole("button", { name: "世界樹暦" }).click();
    });

    // Then
    await test.step("期待: 怒猪ノ月が表示され鬼乎ノ日は翌月の日として薄く出て、戻すと 12 月になる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /怒猪ノ月/,
      );
      await expect(
        calendar.getByText("鬼乎ノ日", { exact: true }),
      ).toBeVisible();
      await expect(calendar.getByText("翌月 12 月 31 日")).toBeAttached();
      await calendar.getByRole("button", { name: "太陽暦" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
    });
  });

  test("日時が 2026-12-19 16:49 で太陽暦基準の 2026 年 12 月を表示しているとき、見出しを選んで 2028 年 1 月を指定して移動すると、2028 年 1 月が表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
    });

    // When
    await test.step("操作: 見出しを選んで 2028 年 1 月を指定して移動する", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar
        .getByRole("button", { name: /年月を指定して移動/ })
        .click();
      const dialog = page.getByRole("dialog", { name: "表示する年月" });
      await dialog.getByRole("combobox", { name: "年" }).selectOption("2028");
      await dialog.getByRole("button", { name: "1 月", exact: true }).click();
      await dialog.getByRole("button", { name: "表示", exact: true }).click();
    });

    // Then
    await test.step("期待: 2028 年 1 月が表示され、ダイアログは閉じている", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2028 年 1 月/ }),
      ).toBeVisible();
      await expect(
        page.getByRole("dialog", { name: "表示する年月" }),
      ).toBeHidden();
    });
  });

  test("日時が 2026-12-19 16:49 で世界樹暦基準の怒猪ノ月を表示しているとき、見出しを選んで翌年の鬼乎ノ日を指定して移動すると、鬼乎ノ日のページが表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、世界樹暦基準を表示している", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "etrian");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2026 年 怒猪ノ月/,
      );
    });

    // When
    await test.step("操作: 見出しを選んで 2027 年の鬼乎ノ日を指定して移動する", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar
        .getByRole("button", { name: /年月を指定して移動/ })
        .click();
      const dialog = page.getByRole("dialog", { name: "表示する年月" });
      await dialog.getByRole("combobox", { name: "年" }).selectOption("2027");
      await dialog
        .getByRole("button", { name: "鬼乎ノ日", exact: true })
        .click();
      await dialog.getByRole("button", { name: "表示", exact: true }).click();
    });

    // Then
    await test.step("期待: 2027 年の鬼乎ノ日のページが表示される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByRole("heading")).toHaveAccessibleName(
        /2027 年 鬼乎ノ日/,
      );
    });
  });

  test("日時が 2026-12-19 16:49 で 2026 年 12 月を表示しているとき、年月指定をキャンセルや Escape で閉じると、表示中の月は変わらない", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 年を選び直してからキャンセルし、もう一度開いて Escape で閉じる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar
        .getByRole("button", { name: /年月を指定して移動/ })
        .click();
      const dialog = page.getByRole("dialog", { name: "表示する年月" });
      await dialog.getByRole("combobox", { name: "年" }).selectOption("2028");
      await dialog
        .getByRole("button", { name: "キャンセル", exact: true })
        .click();
      await calendar
        .getByRole("button", { name: /年月を指定して移動/ })
        .click();
      await page.keyboard.press("Escape");
    });

    // Then
    await test.step("期待: 2026 年 12 月のまま表示される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
      await expect(
        page.getByRole("dialog", { name: "表示する年月" }),
      ).toBeHidden();
    });
  });

  test("日時が 2026-12-19 16:49 で 2026 年 12 月を表示しているとき、年の選択肢は 1900 年から 2100 年までで、2100 年へ移動できる", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 見出しを選んで年の選択肢を確認し、2100 年を指定して移動する", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar
        .getByRole("button", { name: /年月を指定して移動/ })
        .click();
      const dialog = page.getByRole("dialog", { name: "表示する年月" });
      const yearSelect = dialog.getByRole("combobox", { name: "年" });
      const options = yearSelect.locator("option");
      await expect(options.first()).toHaveText("1900 年");
      await expect(options.last()).toHaveText("2100 年");
      await yearSelect.selectOption("2100");
      await dialog.getByRole("button", { name: "表示", exact: true }).click();
    });

    // Then
    await test.step("期待: 2100 年 12 月が表示される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2100 年 12 月/ }),
      ).toBeVisible();
    });
  });
});

test.describe("基準の切り替え", () => {
  test("日時が 2026-12-19 16:49 のとき、世界樹暦基準へ切り替えると、基準日を含む怒猪ノ月と鬼乎ノ日が表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 世界樹暦基準へ切り替える", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "世界樹暦" }).click();
    });

    // Then
    await test.step("期待: 怒猪ノ月の見出しと対応する太陽暦、鬼乎ノ日、今日のセルが表示される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
      ).toBeVisible();
      await expect(calendar.getByText("12 月 3 日")).toBeVisible();
      await expect(calendar.getByText("12 月 19 日")).toBeVisible();
      // 鬼乎ノ日は怒猪ノ月の主役ではなく、翌月の日として薄く表示される
      await expect(calendar.getByText("鬼乎ノ日")).toBeVisible();
      await expect(calendar.getByText("翌月 12 月 31 日")).toBeAttached();
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "17",
      );
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "12 月 19 日",
      );
    });
  });

  test("日時が 2026-12-19 16:49 で世界樹暦基準を表示しているとき、太陽暦基準へ切り替えると、12 月のカレンダーが表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、世界樹暦基準を表示している", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "etrian");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
      ).toBeVisible();
    });

    // When
    await test.step("操作: 太陽暦基準へ切り替える", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "太陽暦" }).click();
    });

    // Then
    await test.step("期待: 12 月の見出しが表示され、今日が強調される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "19",
      );
    });
  });

  test("日時が 2026-12-19 16:49 で世界樹暦基準を表示しているとき、次月へ送ると、鬼乎ノ日のページを経て翌年の皇帝ノ月が表示され、今日の強調は付かない", async ({
    page,
  }) => {
    // Given
    let height = 0;
    await test.step("前提: 日時が 2026-12-19 16:49 で、世界樹暦基準の怒猪ノ月を表示している", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "etrian");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
      ).toBeVisible();
      height = await calendar.evaluate(
        (element) => element.getBoundingClientRect().height,
      );
    });

    // When
    await test.step("操作: 次月へ送る", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "次月" }).click();
    });

    // Then
    await test.step("期待: 鬼乎ノ日のページが主役 1 セルと前後の薄表示で表示され、高さは変わらず今日の強調は無い", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 鬼乎ノ日/ }),
      ).toBeVisible();
      await expect(calendar.getByText("12 月 31 日")).toBeAttached();
      // 前は怒猪ノ月の末尾、後は皇帝ノ月の冒頭が薄く表示される
      await expect(calendar.getByText("前月 12 月 30 日")).toBeAttached();
      await expect(calendar.getByText("翌月 1 月 1 日")).toBeAttached();
      await expect(calendar.locator('[aria-current="date"]')).toHaveCount(0);
      await expect
        .poll(() =>
          calendar.evaluate(
            (element) => element.getBoundingClientRect().height,
          ),
        )
        .toBe(height);
    });
    await test.step("期待: もう一度次月へ送ると翌年の皇帝ノ月、前月で戻すと鬼乎ノ日、その前は怒猪ノ月になる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "次月" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2027 年 皇帝ノ月/ }),
      ).toBeVisible();
      await expect(calendar.getByText("1 月 1 日")).toBeAttached();
      await expect(calendar.getByText("1 月 28 日")).toBeAttached();
      // 皇帝ノ月の前は前年の鬼乎ノ日が薄く表示される
      await expect(calendar.getByText("前月 12 月 31 日")).toBeAttached();
      await calendar.getByRole("button", { name: "前月" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 鬼乎ノ日/ }),
      ).toBeVisible();
      await calendar.getByRole("button", { name: "前月" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
      ).toBeVisible();
    });
  });

  test("日時が 2026-12-31 12:00 のとき、世界樹暦基準へ切り替えると、鬼乎ノ日のページが表示され、基準を往復しても戻り、年送りで前年と翌年の鬼乎ノ日へ移動する", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-31 12:00 で、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 31, 12, 0, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 世界樹暦基準へ切り替える", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "世界樹暦" }).click();
    });

    // Then
    await test.step("期待: 鬼乎ノ日のページが表示され、今日のセルが強調される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 鬼乎ノ日/ }),
      ).toBeVisible();
      const todayCell = calendar.locator('[aria-current="date"]');
      await expect(todayCell).toContainText("鬼乎ノ日");
      await expect(todayCell).toContainText("12 月 31 日");
    });
    await test.step("期待: 太陽暦基準では 12 月、戻すと鬼乎ノ日のページになる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "太陽暦" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
      await calendar.getByRole("button", { name: "世界樹暦" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 鬼乎ノ日/ }),
      ).toBeVisible();
    });
    await test.step("期待: 翌年と前年へ送ると、鬼乎ノ日のまま年だけ移動する", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "翌年" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2027 年 鬼乎ノ日/ }),
      ).toBeVisible();
      await calendar.getByRole("button", { name: "前年" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 鬼乎ノ日/ }),
      ).toBeVisible();
      await calendar.getByRole("button", { name: "前年" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2025 年 鬼乎ノ日/ }),
      ).toBeVisible();
    });
  });

  test("日時が 2020-02-29 12:00 のとき、世界樹暦基準へ切り替えると、天牛ノ月 3 日のセルが 2 月 28 日と 29 日で 2 つ並ぶ", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2020-02-29 12:00 で、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2020, 1, 29, 12, 0, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 世界樹暦基準へ切り替える", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "世界樹暦" }).click();
    });

    // Then
    await test.step("期待: 天牛ノ月の見出しと、2 月 28 日・29 日に対応するセルが表示され、29 日が強調される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2020 年 天牛ノ月/ }),
      ).toBeVisible();
      await expect(calendar.getByText("2 月 28 日")).toBeVisible();
      await expect(calendar.getByText("2 月 29 日")).toBeVisible();
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "3",
      );
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "2 月 29 日",
      );
    });
  });

  test("日時が 2026-12-19 16:49 のとき、選択中の表示基準を押すと、反対側の基準へ切り替わる", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、太陽暦基準が保存されていて選択中である", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("button", { name: "太陽暦" }),
      ).toHaveAttribute("aria-pressed", "true");
    });

    // When
    await test.step("操作: 選択中の太陽暦ボタンを押す", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "太陽暦" }).click();
    });

    // Then
    await test.step("期待: 世界樹暦基準へ切り替わり、包みの余白を押しても戻る", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("button", { name: "世界樹暦" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
      ).toBeVisible();
      const group = calendar.getByRole("group", { name: "表示基準" });
      const box = await group.boundingBox();
      if (box === null) {
        throw new Error("表示基準の包みが見つからない");
      }
      await group.click({ position: { x: 1, y: box.height / 2 } });
      await expect(
        calendar.getByRole("button", { name: "太陽暦" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
  });
});

test.describe("表示基準の保存と復元", () => {
  test("日時が 2026-12-19 16:49 のとき、太陽暦基準へ切り替えて再読み込みすると、太陽暦基準のまま表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await page.goto("/");
    });

    // When
    await test.step("操作: 太陽暦基準へ切り替えて再読み込みする", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await calendar.getByRole("button", { name: "太陽暦" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
      await page.reload();
    });

    // Then
    await test.step("期待: 太陽暦基準の見出しが表示され、太陽暦ボタンが選択中になる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
      await expect(
        calendar.getByRole("button", { name: "太陽暦" }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(calendar.locator('[aria-current="date"]')).toContainText(
        "怒猪ノ月 17 日",
      );
    });
  });

  test("日時が 2026-12-19 16:49 で世界樹暦基準が保存されているとき、トップページを開くと、世界樹暦基準で表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、世界樹暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "etrian");
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await page.goto("/");
    });

    // Then
    await test.step("期待: 世界樹暦基準の見出しが表示され、世界樹暦ボタンが選択中になる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
      ).toBeVisible();
      await expect(
        calendar.getByRole("button", { name: "世界樹暦" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
  });

  test("日時が 2026-12-19 16:49 で太陽暦基準が保存されているとき、トップページを開くと、太陽暦基準で表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await page.goto("/");
    });

    // Then
    await test.step("期待: 太陽暦基準の見出しが表示され、太陽暦ボタンが選択中になる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 12 月/ }),
      ).toBeVisible();
      await expect(
        calendar.getByRole("button", { name: "太陽暦" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
  });

  test("保存された表示基準が壊れているとき、トップページを開くと、初期値の世界樹暦基準で表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、保存された表示基準が壊れている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await page.addInitScript(() => {
        window.localStorage.setItem("etrian-calendar:settings:v1", "{壊れた値");
      });
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await page.goto("/");
    });

    // Then
    await test.step("期待: 世界樹暦基準の見出しが表示され、世界樹暦ボタンが選択中になる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
      ).toBeVisible();
      await expect(
        calendar.getByRole("button", { name: "世界樹暦" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
  });
});

test.describe("あしらいと配置", () => {
  test("日時が 2026-12-31 12:00 のとき、トップページを開くと、鬼乎ノ日の日付が赤く表示される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-31 12:00 である、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 31, 12, 0, 0) });
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // Then
    await test.step("期待: 太陽暦基準の 31 日と、世界樹暦基準の鬼乎ノ日が赤い", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      // 太陽暦基準の対応日ラベルは「鬼乎ノ日」だけで「1 日」は付かない
      await expect(
        calendar.getByText("鬼乎ノ日", { exact: true }).first(),
      ).toBeAttached();
      await expect(
        calendar.getByText("鬼乎ノ日 1 日", { exact: true }),
      ).toHaveCount(0);
      const solarDay = calendar.getByText("31", { exact: true });
      await expect(solarDay).toBeVisible();
      // 鬼乎ノ日は通常の日と違う色で、大晦日の特別感を出す
      const normalDay = calendar.getByText("15", { exact: true });
      const colorOf = (day: typeof solarDay) =>
        day.evaluate((element) => getComputedStyle(element).color);
      expect(await colorOf(solarDay)).not.toBe(await colorOf(normalDay));
      await calendar.getByRole("button", { name: "世界樹暦" }).click();
      // 世界樹暦基準では鬼乎ノ日のページになり、主役セルの月名が赤い
      await expect(
        calendar.getByRole("heading", { name: /2026 年 鬼乎ノ日/ }),
      ).toBeVisible();
      const summoner = calendar
        .locator('[aria-current="date"]')
        .getByText("鬼乎ノ日", { exact: true });
      await expect(summoner).toBeVisible();
      const normalEtrianDay = calendar.getByText("15", { exact: true });
      expect(await colorOf(summoner)).not.toBe(await colorOf(normalEtrianDay));
    });
  });

  test("日時が 2026-12-19 16:49 のとき、月を移動したり基準を切り替えたりしても、カレンダーの高さは変わらない", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 前後の月の日を確認し、週数の違う月へ移動して基準を切り替える", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByText(/前月/).first()).toBeVisible();
      await expect(calendar.getByText(/翌月/).first()).toBeVisible();
      const height = await calendar.evaluate(
        (element) => element.getBoundingClientRect().height,
      );
      await calendar.getByRole("button", { name: "次月" }).click();
      await calendar.getByRole("button", { name: "次月" }).click();
      await expect(
        calendar.getByRole("heading", { name: /2027 年 2 月/ }),
      ).toBeVisible();
      await expect
        .poll(() =>
          calendar.evaluate(
            (element) => element.getBoundingClientRect().height,
          ),
        )
        .toBe(height);
      await calendar.getByRole("button", { name: "世界樹暦" }).click();
      await expect
        .poll(() =>
          calendar.evaluate(
            (element) => element.getBoundingClientRect().height,
          ),
        )
        .toBe(height);
    });

    // Then
    await test.step("期待: 高さが変わらず、前後の月の日も表示される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(calendar.getByText(/前月/).first()).toBeVisible();
      await expect(calendar.getByText(/翌月/).first()).toBeVisible();
    });
  });

  test("日時が 2026-12-19 16:49 のとき、基準を切り替えても、セグメント型ボタンの位置と大きさは変わらない", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    await test.step("操作: 世界樹暦基準へ切り替える", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      const solarButton = calendar.getByRole("button", { name: "太陽暦" });
      const etrianButton = calendar.getByRole("button", { name: "世界樹暦" });
      const before = [
        await solarButton.boundingBox(),
        await etrianButton.boundingBox(),
      ];
      await etrianButton.click();
      const after = [
        await solarButton.boundingBox(),
        await etrianButton.boundingBox(),
      ];
      // サブピクセルの丸めで 0.1px 未満ずれることがあるため、
      // 位置と大きさは 1px 以内の一致で見る
      for (const [index, box] of after.entries()) {
        const beforeBox = before[index];
        if (!box || !beforeBox) throw new Error("ボタンの位置が取れない");
        expect(Math.abs(box.x - beforeBox.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.y - beforeBox.y)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.width - beforeBox.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(box.height - beforeBox.height)).toBeLessThanOrEqual(1);
      }
    });

    // Then
    await test.step("期待: 選択中の色が入れ替わる", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      await expect(
        calendar.getByRole("button", { name: "世界樹暦" }),
      ).toHaveAttribute("aria-pressed", "true");
    });
  });

  test("日時が 2026-12-31 12:00 のとき、トップページを開くと、今日の鬼乎ノ日セルが淡い地色で強調される", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-31 12:00 である", async () => {
      await page.clock.install({ time: new Date(2026, 11, 31, 12, 0, 0) });
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await page.goto("/");
    });

    // Then
    await test.step("期待: 今日セルは淡い地色で強調される", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      const todayCell = calendar.locator('[aria-current="date"]');
      await expect(todayCell).not.toHaveCSS(
        "background-color",
        "rgba(0, 0, 0, 0)",
      );
    });
  });

  test("日時が 2026-12-20 18:20 で幅が 320px のとき、世界樹暦基準で表示すると、対応日ラベルがセル内に収まる", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-20 18:20 で、幅 320px で世界樹暦基準が保存されている", async () => {
      await page.setViewportSize({ width: 320, height: 900 });
      await page.clock.install({ time: new Date(2026, 11, 20, 18, 20, 0) });
      await seedSavedBasis(page, "etrian");
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await page.goto("/");
    });

    // Then
    await test.step("期待: 今日セルの対応日ラベルがセルからはみ出さない", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      const todayCell = calendar.locator('[aria-current="date"]');
      const cellBox = await todayCell.boundingBox();
      const labelBox = await todayCell
        .locator(":scope > span")
        .nth(1)
        .boundingBox();
      expect(cellBox).not.toBeNull();
      expect(labelBox).not.toBeNull();
      if (cellBox && labelBox) {
        expect(labelBox.x).toBeGreaterThanOrEqual(cellBox.x);
        expect(labelBox.x + labelBox.width).toBeLessThanOrEqual(
          cellBox.x + cellBox.width,
        );
      }
      const labelOverflow = await todayCell
        .locator(":scope > span")
        .nth(1)
        .evaluate((element) => element.scrollWidth - element.clientWidth);
      expect(labelOverflow).toBeLessThanOrEqual(0);
      // ルビが見出しの上に切れずに出る
      const headingBox = await calendar.getByRole("heading").boundingBox();
      const switchBox = await calendar
        .getByRole("group", { name: "表示基準" })
        .boundingBox();
      expect(headingBox).not.toBeNull();
      expect(switchBox).not.toBeNull();
      if (headingBox && switchBox) {
        expect(headingBox.y).toBeGreaterThan(switchBox.y + switchBox.height);
      }
    });
  });

  test("日時が 2026-12-31 12:00 のとき、トップページを開くと、時計パネル全体が通常時と違う鬼乎色になる", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-31 12:00 である", async () => {
      await page.clock.install({ time: new Date(2026, 11, 31, 12, 0, 0) });
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await page.goto("/");
    });

    // Then
    await test.step("期待: パネル背景が鬼乎色系で、通常時の青ではない", async () => {
      await expect(page.getByText("鬼乎ノ日").first()).toBeVisible();
      await expect(page.getByText("鬼乎ノ日 1 日")).toHaveCount(0);
      // ページ地に色が付く (正確な色値は固定せず、通常時の淡い青色でもない)
      await expect(page.locator("main")).not.toHaveCSS(
        "background-color",
        "rgba(0, 0, 0, 0)",
      );
      await expect(page.locator("main")).not.toHaveCSS(
        "background-color",
        "rgb(234, 244, 251)",
      );
      const panel = page.locator("header");
      const background = await panel.evaluate(
        (element) => getComputedStyle(element).backgroundImage,
      );
      // 通常時の深い青グラデーションの色が含まれない
      expect(background).not.toContain("13, 90, 148");
      expect(background).not.toBe("none");
    });
  });

  test("日時が 2026-12-20 12:00 のとき、切り替え UI を押しても、どちらのボタンも動かない", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-20 12:00 で、トップページを開いている、太陽暦基準が保存されている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 20, 12, 0, 0) });
      await seedSavedBasis(page, "solar");
      await page.goto("/");
    });

    // When
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    const etrianButton = calendar.getByRole("button", { name: "世界樹暦" });
    const solarButton = calendar.getByRole("button", { name: "太陽暦" });
    const before = {
      solar: await solarButton.boundingBox(),
      etrian: await etrianButton.boundingBox(),
    };
    await test.step("操作: 世界樹暦ボタンを押し込む", async () => {
      const box = before.etrian;
      if (!box) throw new Error("世界樹暦ボタンの位置が取れない");
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
    });

    // Then
    await test.step("期待: 押している間も両ボタンの位置は変わらない", async () => {
      const during = {
        solar: await solarButton.boundingBox(),
        etrian: await etrianButton.boundingBox(),
      };
      expect(during.solar?.y).toBe(before.solar?.y);
      expect(during.etrian?.y).toBe(before.etrian?.y);
      await page.mouse.up();
    });
  });

  test("日時が 2026-12-20 12:00 で幅が 320px のとき、トップページを開くと、年移動と今日が収まり見出しが中央に来る", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-20 12:00 で、幅 320px である", async () => {
      await page.setViewportSize({ width: 320, height: 900 });
      await page.clock.install({ time: new Date(2026, 11, 20, 12, 0, 0) });
    });

    // When
    await test.step("操作: トップページを開く", async () => {
      await page.goto("/");
    });

    // Then
    await test.step("期待: 前年・翌年・今日が表示され、見出しの中心が画面中央に合う", async () => {
      const calendar = page.getByRole("region", { name: "月カレンダー" });
      for (const name of ["前年", "前月", "次月", "翌年", "今日"]) {
        await expect(calendar.getByRole("button", { name })).toBeVisible();
      }
      const headingBox = await calendar.getByRole("heading").boundingBox();
      if (!headingBox) throw new Error("見出しの位置が取れない");
      expect(
        Math.abs(headingBox.x + headingBox.width / 2 - 160),
      ).toBeLessThanOrEqual(1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
});

test.describe("このアプリについて", () => {
  test("トップページを開いているとき、「このアプリについて」を開くと、アプリと世界樹暦の説明がモーダルで表示され、閉じるとカレンダーに戻る", async ({
    page,
  }) => {
    // Given
    await test.step("前提: 日時が 2026-12-21 12:00 で、トップページを開いている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 21, 12, 0, 0) });
      await page.goto("/");
    });

    // When
    await test.step("操作: 「このアプリについて」を開く", async () => {
      await page.getByRole("button", { name: "このアプリについて" }).click();
    });

    // Then
    await test.step("期待: 確定した節の見出しとリンクが表示される", async () => {
      const dialog = page.getByRole("dialog", { name: "このアプリについて" });
      await expect(dialog).toBeVisible();
      for (const heading of [
        "このアプリは何？",
        "世界樹暦とは",
        "閏年の扱い",
        "クレジット",
        "インスピレーション元",
        "参考文献",
        "情報の取り扱い・免責事項",
        "更新履歴",
      ]) {
        await expect(
          dialog.getByRole("heading", { name: heading, exact: true }),
        ).toBeVisible();
      }
      await expect(
        dialog.getByRole("link", { name: "GitHub" }),
      ).toHaveAttribute("href", "https://github.com/kem198/etrian-calendar");
      // カレンダーの切り替え UI がモーダルの上に透けて出ない
      const isDialogOnTop = await dialog.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const topElement = document.elementFromPoint(
          rect.x + rect.width / 2,
          rect.y + rect.height / 2,
        );
        return topElement !== null && element.contains(topElement);
      });
      expect(isDialogOnTop).toBe(true);
    });
    await test.step("操作: 目次から情報の取り扱い・免責事項へ飛ぶ", async () => {
      const dialog = page.getByRole("dialog", { name: "このアプリについて" });
      await dialog
        .getByRole("navigation", { name: "目次" })
        .getByRole("button", { name: "情報の取り扱い・免責事項" })
        .click();
      await expect(
        dialog.getByRole("heading", { name: "情報の取り扱い・免責事項" }),
      ).toBeInViewport();
      // URL にハッシュを残さない
      expect(new URL(page.url()).hash).toBe("");
    });
    await test.step("操作: 更新履歴の「表示する」を押す", async () => {
      const dialog = page.getByRole("dialog", { name: "このアプリについて" });
      // 更新履歴は最初は全部隠れている
      await expect(dialog.getByText("アプリを公開しました。")).toBeHidden();
      await dialog.getByText("表示する", { exact: true }).click();
      await expect(dialog.getByText("アプリを公開しました。")).toBeVisible();
    });
    await test.step("期待: 閉じるとモーダルが消えてカレンダーが見える", async () => {
      const dialog = page.getByRole("dialog", { name: "このアプリについて" });
      await dialog.getByRole("button", { name: "閉じる" }).click();
      await expect(dialog).toBeHidden();
      await expect(
        page.getByRole("region", { name: "月カレンダー" }),
      ).toBeVisible();
    });
  });

  test("「このアプリについて」を開いているとき、Escape キーを押すと、モーダルが閉じる", async ({
    page,
  }) => {
    // Given
    await test.step("前提: トップページで「このアプリについて」を開いている", async () => {
      await page.clock.install({ time: new Date(2026, 11, 21, 12, 0, 0) });
      await page.goto("/");
      await page.getByRole("button", { name: "このアプリについて" }).click();
      await expect(
        page.getByRole("dialog", { name: "このアプリについて" }),
      ).toBeVisible();
    });

    // When
    await test.step("操作: Escape キーを押す", async () => {
      await page.keyboard.press("Escape");
    });

    // Then
    await test.step("期待: モーダルが閉じる", async () => {
      await expect(
        page.getByRole("dialog", { name: "このアプリについて" }),
      ).toBeHidden();
    });
  });
});
