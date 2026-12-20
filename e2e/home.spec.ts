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
    await expect(clockEtrian).toHaveCSS("color", "rgb(247, 198, 221)");
    const clockBar = page.locator("header div[aria-hidden='true']");
    await expect(clockBar).toHaveCSS("background-color", "rgb(247, 198, 221)");
    // 太陽暦基準の対応日ラベルは「鬼乎ノ日」だけで「1 日」は付かない
    await expect(
      calendar.getByText("鬼乎ノ日", { exact: true }).first(),
    ).toBeAttached();
    await expect(
      calendar.getByText("鬼乎ノ日 1 日", { exact: true }),
    ).toHaveCount(0);
    const solarDay = calendar.getByText("31", { exact: true });
    await expect(solarDay).toBeVisible();
    await expect(solarDay).toHaveCSS("color", "rgb(168, 67, 111)");
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    const summoner = calendar.getByText("鬼乎ノ日", { exact: true });
    await expect(summoner).toBeVisible();
    await expect(summoner).toHaveCSS("color", "rgb(168, 67, 111)");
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

test("日時が 2026-12-20 12:00 のとき、日付セルにホバーすると、その月の薄い月色が付き、切り替えはセグメント型になる", async ({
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
  await test.step("期待: 怒猪ノ月の薄い月色が付き、今日の強調と切り替えのセグメント型が保たれる", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    const todayCell = calendar.locator('[aria-current="date"]');
    const backgroundOf = (cell: typeof todayCell) =>
      cell.evaluate((element) => getComputedStyle(element).backgroundColor);
    await expect(todayCell).not.toHaveCSS(
      "background-color",
      todayBackgroundBefore,
    );
    const todayBackground = await backgroundOf(todayCell);
    // 今日の強調は淡い地色と太字で残り、セルにポインターは付かない
    await expect(todayCell).toHaveCSS("font-weight", "700");
    await expect(todayCell).toHaveCSS("cursor", "auto");
    // 翌月の皇帝ノ月の日は、その月の色になる
    const nextMonthCell = calendar
      .getByText("翌月 皇帝ノ月 1 日", { exact: true })
      .locator("xpath=../..");
    await nextMonthCell.hover();
    await expect(nextMonthCell).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
    expect(await backgroundOf(nextMonthCell)).not.toBe(todayBackground);
    // 世界樹歴基準の鬼乎ノ日は赤系の薄い地になる
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    const summonerCell = calendar
      .getByText("鬼乎ノ日", { exact: true })
      .locator("xpath=..");
    await summonerCell.hover();
    await expect(summonerCell).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
    expect(await backgroundOf(summonerCell)).not.toBe(todayBackground);
    // 切り替えはセグメント型で、選択中は aria-pressed で分かる
    const solarButton = calendar.getByRole("button", { name: "太陽暦" });
    const etrianButton = calendar.getByRole("button", { name: "世界樹歴" });
    await expect(etrianButton).toHaveAttribute("aria-pressed", "true");
    await expect(solarButton).toHaveAttribute("aria-pressed", "false");
    for (const button of [solarButton, etrianButton]) {
      await expect(button).toHaveCSS("cursor", "pointer");
    }
  });
});

test("日時が 2026-04-10 12:00 のとき、世界樹歴基準へ切り替えると、時計は怒猪ノ月の色で固定され、見出しの年と月の間に空白が空く", async ({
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
  await test.step("期待: 時計の月表示は怒猪ノ月の色で、見出しに空白がある", async () => {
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
    await expect(clockEtrian).toHaveCSS("color", "rgb(136, 218, 237)");
  });
});

test("日時が 2026-12-19 16:49 のとき、基準を切り替えても、セグメント型ボタンの位置と大きさは変わらない", async ({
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

test("日時が 2026-12-19 16:49 のとき、選択中の表示基準を押すと、反対側の基準へ切り替わる", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、太陽暦基準が選択中である", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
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
  await test.step("期待: 世界樹歴基準へ切り替わり、包みの余白を押しても戻る", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(
      calendar.getByRole("button", { name: "世界樹歴" }),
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

test("日時が 2026-12-19 16:49 のとき、表示基準のボタンにホバーしても、選択中が読めて全ボタンが押せる見た目になる", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 選択中と未選択の表示基準ボタンに順にホバーする", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    const selected = calendar.getByRole("button", { name: "太陽暦" });
    const unselected = calendar.getByRole("button", { name: "世界樹歴" });
    await expect(selected).toHaveAttribute("aria-pressed", "true");
    const styleOf = (button: typeof selected) =>
      button.evaluate((element) => {
        const style = getComputedStyle(element);
        return { background: style.backgroundColor, color: style.color };
      });
    const selectedBefore = await styleOf(selected);
    const unselectedBefore = await styleOf(unselected);
    // 選択中と未選択は文字色で見分けられる
    expect(selectedBefore.color).not.toBe(unselectedBefore.color);

    await selected.hover();
    // 選択中はホバーで面も文字も変わらず、読めるままになる
    expect(await styleOf(selected)).toEqual(selectedBefore);

    await unselected.hover();
    const unselectedHover = await styleOf(unselected);
    // 未選択は薄い面が出るが、選択中の文字色にはならない
    expect(unselectedHover.background).not.toBe(unselectedBefore.background);
    expect(unselectedHover.color).not.toBe(selectedBefore.color);
  });

  // Then
  await test.step("期待: 全ボタンでポインターになる", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    for (const name of ["太陽暦", "世界樹歴", "前月", "今日", "次月"]) {
      await expect(calendar.getByRole("button", { name })).toHaveCSS(
        "cursor",
        "pointer",
      );
    }
  });
});

test("日時が 2026-12-31 12:00 のとき、トップページを開くと、今日の鬼乎ノ日セルが淡い地色と太字で強調される", async ({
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
  await test.step("期待: 今日セルは淡い地色と太字で、枠や影や下バーは付かない", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    const todayCell = calendar.locator('[aria-current="date"]');
    await expect(todayCell).toHaveCSS("border-bottom-width", "0px");
    await expect(todayCell).toHaveCSS("box-shadow", "none");
    await expect(todayCell).toHaveCSS("font-weight", "700");
    await expect(todayCell).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
  });
});

test("日時が 2026-12-19 16:49 のとき、月を送ったり基準を切り替えたりすると、見出しの下バーが表示月の月色になる", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
  });

  // When
  const calendar = page.getByRole("region", { name: "月カレンダー" });
  const headingBarColor = async () => {
    const heading = calendar.getByRole("heading");
    return heading
      .locator(':scope > span[aria-hidden="true"]')
      .last()
      .evaluate((element) => getComputedStyle(element).backgroundColor);
  };
  let solarBarColor = "";
  await test.step("操作: 太陽暦基準で次月へ送る", async () => {
    solarBarColor = await headingBarColor();
    await calendar.getByRole("button", { name: "次月" }).click();
    await expect(
      calendar.getByRole("heading", { name: /2027 年 1 月/ }),
    ).toBeVisible();
  });

  // Then
  await test.step("期待: 太陽暦基準でも月で下バーの色が変わる", async () => {
    expect(await headingBarColor()).not.toBe(solarBarColor);
  });
  await test.step("期待: 世界樹歴基準では下バーが見出しの月名と同じ色になる", async () => {
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
    const heading = calendar.getByRole("heading");
    await expect(heading).toHaveAccessibleName(/皇帝ノ月/);
    const monthNameColor = await heading
      .locator(":scope > span")
      .nth(1)
      .evaluate((element) => getComputedStyle(element).color);
    expect(await headingBarColor()).toBe(monthNameColor);
    const etrianBarColor = await headingBarColor();
    await calendar.getByRole("button", { name: "次月" }).click();
    await expect(calendar.getByRole("heading")).toHaveAccessibleName(
      /笛鼠ノ月/,
    );
    expect(await headingBarColor()).not.toBe(etrianBarColor);
  });
});

test("日時が 2026-12-20 18:20 で幅が 320px のとき、世界樹歴基準へ切り替えると、対応日ラベルがセル内に収まる", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-20 18:20 で、幅 320px で開いている", async () => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.clock.install({ time: new Date(2026, 11, 20, 18, 20, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 世界樹歴基準へ切り替える", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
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
    // ページ地は淡ピンク格子になる
    await expect(page.locator("main")).toHaveCSS(
      "background-color",
      "rgb(251, 238, 243)",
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

test("日時が 2026-12-20 18:20 のとき、月を送って戻してから基準を切り替えると、12 月 31 日を含む月が表示される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-20 18:20 で、トップページを開いている", async () => {
    await page.clock.install({ time: new Date(2026, 11, 20, 18, 20, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 次月へ送って前月で戻し、世界樹歴基準へ切り替える", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await calendar.getByRole("button", { name: "次月" }).click();
    await expect(
      calendar.getByRole("heading", { name: /2027 年 1 月/ }),
    ).toBeVisible();
    await calendar.getByRole("button", { name: "前月" }).click();
    await expect(
      calendar.getByRole("heading", { name: /2026 年 12 月/ }),
    ).toBeVisible();
    await calendar.getByRole("button", { name: "世界樹歴" }).click();
  });

  // Then
  await test.step("期待: 鬼乎ノ日を含む怒猪ノ月が表示され、戻すと 12 月になる", async () => {
    const calendar = page.getByRole("region", { name: "月カレンダー" });
    await expect(calendar.getByRole("heading")).toHaveAccessibleName(
      /怒猪ノ月/,
    );
    await expect(calendar.getByText("鬼乎ノ日", { exact: true })).toBeVisible();
    await calendar.getByRole("button", { name: "太陽暦" }).click();
    await expect(
      calendar.getByRole("heading", { name: /2026 年 12 月/ }),
    ).toBeVisible();
  });
});
