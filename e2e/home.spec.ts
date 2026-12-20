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
    // 時計の世界樹歴はルビ付き表示のため、読みは sr-only テキストで保つ
    await expect(
      page.getByText("怒猪ノ月 17 日", { exact: true }).first(),
    ).toBeVisible();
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
    await expect(
      calendar.getByText("怒猪ノ月 1 日", { exact: true }),
    ).toBeVisible();
    // 月の切り替わりでない日にも月名が付く
    await expect(
      calendar.getByText("怒猪ノ月 20 日", { exact: true }),
    ).toBeVisible();
    // 対応日は月名と日で改行して表示される
    await expect(
      calendar.getByText("怒猪ノ月", { exact: true }).first(),
    ).toBeVisible();
    await expect(calendar.getByText("20 日", { exact: true })).toBeVisible();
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

test("日時が 2026-12-19 16:49 のとき、世界樹歴基準へ切り替えると、基準日を含む怒猪ノ月と鬼乎ノ日が表示される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 世界樹歴基準へ切り替える", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
  });

  // Then
  await test.step("期待: 怒猪ノ月の見出しと対応する太陽暦、鬼乎ノ日、今日のセルが表示される", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
    ).toBeVisible();
    await expect(calendar.getByText("12 月 3 日")).toBeVisible();
    await expect(calendar.getByText("12 月 19 日")).toBeVisible();
    await expect(calendar.getByText("鬼乎ノ日")).toBeVisible();
    await expect(calendar.getByText("12 月 31 日")).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toContainText("17");
    await expect(calendar.locator('[aria-current="date"]')).toContainText(
      "12 月 19 日",
    );
  });
});

test("日時が 2026-12-19 16:49 で世界樹歴基準を表示しているとき、太陽暦基準へ戻すと、元の 12 月のカレンダーに戻る", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、世界樹歴基準を表示している", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    await expect(
      calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
    ).toBeVisible();
  });

  // When
  await test.step("操作: 太陽暦基準へ戻す", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "太陽暦" }).click();
  });

  // Then
  await test.step("期待: 元の 12 月の見出しが表示され、今日が強調される", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2026 年 12 月/ }),
    ).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toContainText("19");
  });
});

test("日時が 2026-12-19 16:49 で世界樹歴基準を表示しているとき、次月へ送ると、翌年の皇帝ノ月が表示され、今日の強調は付かない", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、世界樹歴基準を表示している", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
  });

  // When
  await test.step("操作: 次月へ送る", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "次月" }).click();
  });

  // Then
  await test.step("期待: 翌年の皇帝ノ月の見出しと対応する太陽暦が表示され、今日の強調は無い", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2027 年 皇帝ノ月/ }),
    ).toBeVisible();
    await expect(calendar.getByText("1 月 1 日")).toBeVisible();
    await expect(calendar.getByText("1 月 28 日")).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toHaveCount(0);
  });
});

test("日時が 2020-02-29 12:00 のとき、世界樹歴基準へ切り替えると、天牛ノ月 3 日のセルが 2 月 28 日と 29 日で 2 つ並ぶ", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2020-02-29 12:00 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2020, 1, 29, 12, 0, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 世界樹歴基準へ切り替える", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
  });

  // Then
  await test.step("期待: 天牛ノ月の見出しと、2 月 28 日・29 日に対応するセルが表示され、29 日が強調される", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2020 年 天牛ノ月/ }),
    ).toBeVisible();
    await expect(calendar.getByText("2 月 28 日")).toBeVisible();
    await expect(calendar.getByText("2 月 29 日")).toBeVisible();
    await expect(calendar.locator('[aria-current="date"]')).toContainText("3");
    await expect(calendar.locator('[aria-current="date"]')).toContainText(
      "2 月 29 日",
    );
  });
});

test("日時が 2026-12-19 16:49 のとき、世界樹歴基準へ切り替えて再読み込みすると、世界樹歴基準のまま表示される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 世界樹歴基準へ切り替えて再読み込みする", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    await expect(
      calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
    ).toBeVisible();
    await page.reload();
  });

  // Then
  await test.step("期待: 世界樹歴基準の見出しが表示され、世界樹歴ボタンが選択中になる", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
    ).toBeVisible();
    await expect(
      calendar.getByRole("button", { name: "世界樹歴" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(calendar.locator('[aria-current="date"]')).toContainText(
      "12 月 19 日",
    );
  });
});

test("日時が 2026-12-19 16:49 で世界樹歴基準が保存されているとき、トップページを開くと、世界樹歴基準で表示される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、世界樹歴基準が保存されている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "etrian-calendar:settings:v1",
        JSON.stringify({ basis: "etrian" }),
      );
    });
  });

  // When
  await test.step("操作: トップページを開く", async () => {
    await page.goto("/");
  });

  // Then
  await test.step("期待: 世界樹歴基準の見出しが表示され、世界樹歴ボタンが選択中になる", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("heading", { name: /2026 年 怒猪ノ月/ }),
    ).toBeVisible();
    await expect(
      calendar.getByRole("button", { name: "世界樹歴" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});

test("保存された表示基準が壊れているとき、トップページを開くと、初期値の太陽暦基準で表示される", async ({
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
    // 外側の枠は画面の濃い紺にそろえ、若葉と土の色はそのままにする
    const svg = await response.text();
    expect(svg).toContain("#0A2348");
    expect(svg).not.toContain("#16a34a");
    expect(svg).toContain("#22c55e");
    expect(svg).toContain("#92400e");
  });
});

test("日時が 2026-12-31 12:00 のとき、トップページを開くと、鬼乎ノ日の日付が赤く表示される", async ({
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
  await test.step("期待: 太陽暦基準の 31 日と、世界樹歴基準の鬼乎ノ日が赤い", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    // 鬼乎ノ日だけは時計部全体を鬼乎色にして大晦日の特別感を出す
    const clockEtrian = page.locator("header p").nth(1);
    await expect
      .poll(() =>
        clockEtrian.evaluate((element) => getComputedStyle(element).color),
      )
      .toBe("rgb(240, 90, 156)");
    const clockBar = page.locator("header div[aria-hidden='true']");
    await expect
      .poll(() =>
        clockBar.evaluate(
          (element) => getComputedStyle(element).backgroundColor,
        ),
      )
      .toBe("rgb(240, 90, 156)");
    const solarDay = calendar.getByText("31", { exact: true });
    await expect(solarDay).toBeVisible();
    await expect
      .poll(() =>
        solarDay.evaluate((element) => getComputedStyle(element).color),
      )
      .toBe("rgb(227, 13, 115)");
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    const summoner = calendar.getByText("鬼乎ノ日", { exact: true });
    await expect(summoner).toBeVisible();
    await expect
      .poll(() =>
        summoner.evaluate((element) => getComputedStyle(element).color),
      )
      .toBe("rgb(227, 13, 115)");
  });
});

test("日時が 2026-12-19 16:49 のとき、月を移動したり基準を切り替えたりしても、カレンダーの高さは変わらない", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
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
        calendar.evaluate((element) => element.getBoundingClientRect().height),
      )
      .toBe(height);
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    await expect
      .poll(() =>
        calendar.evaluate((element) => element.getBoundingClientRect().height),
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

test("日時が 2026-12-19 16:49 のとき、無限スクロール表示を開くと、月の区切りなく週が連続し、見出しは見えている月に追随する", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 である", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
  });

  // When
  await test.step("操作: ?view=infinite で開く", async () => {
    await page.goto("/?view=infinite");
  });

  // Then
  await test.step("期待: 見出しは上部の 1 つだけで、各日は 1 回だけ現れ、ページはスクロールしない", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(calendar.getByRole("heading")).toHaveCount(1);
    await expect(
      calendar.getByRole("heading", { name: /2026 年 12 月/ }),
    ).toBeVisible();
    // 月の変わり目は 1 日のセルに月名を小さく添える
    await expect(calendar.getByText("12 月", { exact: true })).toBeAttached();
    await expect(calendar.getByText("1 月", { exact: true })).toBeAttached();
    // 前後の月の日を重複させないため、鬼乎ノ日と皇帝ノ月 1 日は 1 回だけ
    await expect(calendar.getByText("鬼乎ノ日", { exact: true })).toHaveCount(
      1,
    );
    await expect(
      calendar.getByText("皇帝ノ月 1 日", { exact: true }),
    ).toHaveCount(1);
    await expect(calendar.getByRole("button", { name: "今日" })).toBeVisible();
    // ページ全体はスクロールせず、内部のスクロールバーも出ない
    const scrollArea = calendar.locator("[data-infinite-scroll]");
    await expect
      .poll(() =>
        page.evaluate(() => [
          document.documentElement.scrollHeight <= window.innerHeight,
          getComputedStyle(document.body).overflowY,
        ]),
      )
      .toEqual([true, "hidden"]);
    await expect
      .poll(() =>
        scrollArea.evaluate((element) => [
          getComputedStyle(element).scrollbarWidth,
          element.scrollHeight > element.clientHeight,
        ]),
      )
      .toEqual(["none", true]);
    // 下へスクロールすると見出しが見えている月へ追随する
    await scrollArea.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      element.dispatchEvent(new Event("scroll"));
    });
    await expect(
      calendar.getByRole("heading", { name: /2027 年 [12] 月/ }),
    ).toBeVisible();
    // 世界樹歴基準では見出しが月名になり、月の変わり目にも月名が出る
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    await expect(calendar.getByRole("heading")).toHaveCount(1);
    await expect(
      calendar.getByRole("heading", { name: /年 .+ノ月/ }),
    ).toBeVisible();
  });
});

test("日時が 2026-12-20 12:00 のとき、日付セルにホバーすると、その月の薄い月色が付き、切り替えボタンはピル型になる", async ({
  page,
}) => {
  let todayBackgroundBefore = "";
  // Given
  await test.step("前提: 日時が 2026-12-20 12:00 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 20, 12, 0, 0) });
    await page.goto("/");
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    todayBackgroundBefore = await calendar
      .locator('[aria-current="date"]')
      .evaluate((element) => getComputedStyle(element).backgroundColor);
  });

  // When
  await test.step("操作: 今日のセルにホバーする", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    const todayCell = calendar.locator('[aria-current="date"]');
    await todayCell.hover();
  });

  // Then
  await test.step("期待: 怒猪ノ月の薄い月色が付き、今日の強調と切り替えのピル型が保たれる", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    const todayCell = calendar.locator('[aria-current="date"]');
    const backgroundOf = (cell: typeof todayCell) =>
      cell.evaluate((element) => getComputedStyle(element).backgroundColor);
    await expect
      .poll(() => backgroundOf(todayCell))
      .not.toBe(todayBackgroundBefore);
    const todayBackground = await backgroundOf(todayCell);
    // 今日の強調は下バーと太字で残り、セルにポインターは付かない
    await expect
      .poll(() =>
        todayCell.evaluate((element) => {
          const style = getComputedStyle(element);
          return [style.borderBottomWidth, style.fontWeight, style.cursor];
        }),
      )
      .toEqual(["3px", "700", "auto"]);
    // 翌月の皇帝ノ月の日は、その月の色になる
    const nextMonthCell = calendar
      .getByText("翌月 皇帝ノ月 1 日", { exact: true })
      .locator("xpath=../..");
    await nextMonthCell.hover();
    await expect
      .poll(() => backgroundOf(nextMonthCell))
      .not.toBe("rgba(0, 0, 0, 0)");
    expect(await backgroundOf(nextMonthCell)).not.toBe(todayBackground);
    // 世界樹歴基準の鬼乎ノ日は赤系の薄い地になる
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    const summonerCell = calendar
      .getByText("鬼乎ノ日", { exact: true })
      .locator("xpath=..");
    await summonerCell.hover();
    await expect
      .poll(() => backgroundOf(summonerCell))
      .not.toBe("rgba(0, 0, 0, 0)");
    expect(await backgroundOf(summonerCell)).not.toBe(todayBackground);
    // 切り替えボタンは ITEM / SKILL の色で、形は簡素なピル型になる
    const solarButton = calendar.getByRole("button", { name: "太陽暦" });
    const etrianButton = calendar.getByRole("button", { name: "世界樹歴" });
    const buttonStyle = (button: typeof solarButton) =>
      button.evaluate((element) => {
        const style = getComputedStyle(element);
        return [
          style.backgroundColor,
          style.clipPath,
          parseFloat(style.borderTopLeftRadius) >= 18,
          style.cursor,
        ];
      });
    await expect
      .poll(() => buttonStyle(solarButton))
      .toEqual(["rgb(20, 105, 97)", "none", true, "pointer"]);
    await expect
      .poll(() => buttonStyle(etrianButton))
      .toEqual(["rgb(143, 224, 232)", "none", true, "pointer"]);
    // 2 つのピルは濃い紺の地で包んで一つの塊にする
    const basisGroup = calendar.getByRole("group", { name: "表示基準" });
    await expect
      .poll(() =>
        basisGroup.evaluate((element) => {
          const style = getComputedStyle(element);
          return [style.backgroundColor, style.paddingTop];
        }),
      )
      .toEqual(["rgb(10, 35, 72)", "4px"]);
  });
});

test("日時が 2026-04-10 12:00 のとき、世界樹歴基準へ切り替えると、時計は怒猪ノ月の色で固定され、見出しの年と月の間に空白が空き、今日の強調に影は付かない", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-04-10 12:00 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 3, 10, 12, 0, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 世界樹歴基準へ切り替える", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
  });

  // Then
  await test.step("期待: 時計の月表示は怒猪ノ月の色で、見出しに空白があり、今日のセルに影は無い", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    const heading = calendar.getByRole("heading", {
      name: /2026 年 王虎ノ月/,
    });
    await expect(heading).toBeVisible();
    // flex の末尾空白は潰れるため、実際の間隔を測る
    await expect
      .poll(() =>
        heading.evaluate((element) => {
          const [year, month] = Array.from(element.children);
          return (
            month.getBoundingClientRect().left -
            year.getBoundingClientRect().right
          );
        }),
      )
      .toBeGreaterThan(3);
    // 時計部は月が変わっても怒猪ノ月の色 #88DAED で固定する
    const clockEtrian = page.locator("header p").nth(1);
    await expect
      .poll(() =>
        clockEtrian.evaluate((element) => getComputedStyle(element).color),
      )
      .toBe("rgb(136, 218, 237)");
    await expect
      .poll(() =>
        calendar
          .locator('[aria-current="date"]')
          .evaluate((element) => getComputedStyle(element).boxShadow),
      )
      .toBe("none");
    // 無限スクロール試作の月見出しでも年と月の間に空白が空く
    await page.goto("/?view=infinite");
    const infiniteHeading = calendar.getByRole("heading", {
      name: /2026 年 王虎ノ月/,
    });
    await expect(infiniteHeading).toBeAttached();
    await expect
      .poll(() =>
        infiniteHeading.evaluate((element) => {
          const [year, month] = Array.from(element.children);
          return (
            month.getBoundingClientRect().left -
            year.getBoundingClientRect().right
          );
        }),
      )
      .toBeGreaterThan(3);
  });
});

test("日時が 2026-12-19 16:49 のとき、基準を切り替えても、ピル型ボタンの位置と大きさは変わらない", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 世界樹歴基準へ切り替える", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    const solarButton = calendar.getByRole("button", { name: "太陽暦" });
    const etrianButton = calendar.getByRole("button", { name: "世界樹歴" });
    const before = [
      await solarButton.boundingBox(),
      await etrianButton.boundingBox(),
    ];
    await etrianButton.click();
    const after = [
      await solarButton.boundingBox(),
      await etrianButton.boundingBox(),
    ];
    expect(after).toEqual(before);
  });

  // Then
  await test.step("期待: 選択中の色が入れ替わる", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("button", { name: "世界樹歴" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
