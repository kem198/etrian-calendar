import { expect, test } from "@playwright/test";

test("日時が 2026-12-19 16:49 で保存データが無いとき、トップページを開くと、太陽暦基準の今月と今日のセルが表示される", async ({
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
  await test.step("期待: 太陽暦基準の今月が表示され、今日のセルが強調される", async () => {
    await expect(
      page.getByRole("heading", { name: "2026 年 12 月" }),
    ).toBeVisible();
    const todayCell = page.getByRole("gridcell", {
      name: /2026 年 12 月 19 日.*怒猪ノ月 17 日/,
    });
    await expect(todayCell).toBeVisible();
    await expect(todayCell).toHaveAttribute("aria-current", "date");
    await expect(
      page.getByRole("gridcell", { name: /2026 年 12 月 31 日.*鬼乎ノ日/ }),
    ).toBeVisible();
  });
});

test("太陽暦基準で 2026 年 12 月を表示しているとき、世界樹歴基準へ切り替えて開き直すと、世界樹歴基準のまま表示される", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で太陽暦基準の今月を表示している", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "2026 年 12 月" }),
    ).toBeVisible();
  });

  // When
  await test.step("操作: 世界樹歴基準へ切り替えて開き直す", async () => {
    await page.getByRole("button", { name: "世界樹歴", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "2026 年 怒猪ノ月" }),
    ).toBeVisible();
    await page.reload();
  });

  // Then
  await test.step("期待: 世界樹歴基準で今日を含む月が表示され、鬼乎ノ日が怒猪ノ月 28 日の次にある", async () => {
    await expect(
      page.getByRole("heading", { name: "2026 年 怒猪ノ月" }),
    ).toBeVisible();
    const cells = page.getByRole("gridcell");
    const names = await cells.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("aria-label") ?? ""),
    );
    const lastDayIndex = names.findIndex((name) =>
      name.includes("怒猪ノ月 28 日"),
    );
    expect(lastDayIndex).toBeGreaterThanOrEqual(0);
    expect(names[lastDayIndex + 1]).toContain("鬼乎ノ日");
    await expect(
      page.getByRole("gridcell", {
        name: /怒猪ノ月 17 日.*2026 年 12 月 19 日/,
      }),
    ).toHaveAttribute("aria-current", "date");
  });
});

test("2026 年 12 月を表示しているとき、次月へ送って今日を選ぶと、年をまたいで移動してから今月に戻る", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で今月を表示している", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "2026 年 12 月" }),
    ).toBeVisible();
  });

  // When
  await test.step("操作: 次月へ送り、前月へ戻し、次月へ送ってから今日を選ぶ", async () => {
    await page.getByRole("button", { name: "次月" }).click();
    await expect(
      page.getByRole("heading", { name: "2027 年 1 月" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "前月" }).click();
    await expect(
      page.getByRole("heading", { name: "2026 年 12 月" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "次月" }).click();
    await page.getByRole("button", { name: "今日" }).click();
  });

  // Then
  await test.step("期待: 今日を含む月が表示され、今日のセルが強調される", async () => {
    await expect(
      page.getByRole("heading", { name: "2026 年 12 月" }),
    ).toBeVisible();
    await expect(
      page.getByRole("gridcell", { name: /2026 年 12 月 19 日/ }),
    ).toHaveAttribute("aria-current", "date");
  });
});

test("日時が 2020-02-28 12:00 で世界樹歴基準のとき、天牛ノ月を表示すると、3 日のセルが 2 つ並ぶ", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2020-02-28 12:00 である", async () => {
    await page.clock.install({ time: new Date(2020, 1, 28, 12, 0, 0) });
    await page.goto("/");
  });

  // When
  await test.step("操作: 世界樹歴基準へ切り替える", async () => {
    await page.getByRole("button", { name: "世界樹歴", exact: true }).click();
  });

  // Then
  await test.step("期待: 天牛ノ月 3 日のセルが 2 月 28 日と 29 日で区別されて並ぶ", async () => {
    await expect(
      page.getByRole("heading", { name: "2020 年 天牛ノ月" }),
    ).toBeVisible();
    const cells = page.getByRole("gridcell");
    const names = await cells.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("aria-label") ?? ""),
    );
    const leapCells = names.filter((name) => name.includes("天牛ノ月 3 日"));
    expect(leapCells).toHaveLength(2);
    expect(leapCells[0]).toContain("2020 年 2 月 28 日");
    expect(leapCells[1]).toContain("2020 年 2 月 29 日");
  });
});

test("通常表示で時計が見えているとき、時計を拡大して Esc を押すと、拡大表示から戻る", async ({
  page,
}) => {
  // Given
  await test.step("前提: 日時が 2026-12-19 16:49 で通常表示である", async () => {
    await page.clock.install({ time: new Date(2026, 11, 19, 16, 49, 0) });
    await page.goto("/");
    await expect(page.getByText("16:49")).toBeVisible();
  });

  // When
  await test.step("操作: 時計を拡大し、Esc を押す", async () => {
    await page.getByRole("button", { name: "時計を拡大する" }).click();
    await expect(
      page.getByRole("button", { name: "時計を縮小する" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
  });

  // Then
  await test.step("期待: 通常表示に戻る", async () => {
    await expect(
      page.getByRole("button", { name: "時計を拡大する" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "2026 年 12 月" }),
    ).toBeVisible();
  });
});
