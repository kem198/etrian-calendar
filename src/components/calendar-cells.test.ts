import { describe, expect, test } from "vitest";
import { monthCells } from "./calendar-cells";

describe("月カレンダーのセル生成", () => {
  test("太陽暦基準で 2026 年 12 月を表示するとき、セルを作ると、前後の月で埋めた 42 セルになる", () => {
    // Given
    const year = 2026;
    const month = 12;

    // When
    const cells = monthCells(year, month, "solar");

    // Then
    expect(cells).toHaveLength(42);
    // 12 月 1 日は火曜日のため、前月は 11 月 29 日と 30 日の 2 セル
    expect(cells[0]).toMatchObject({
      primaryLabel: "29",
      secondaryLabel: "前月 戌神ノ月 25 日",
      solarDate: { year: 2026, month: 11, day: 29 },
      isAdjacentMonth: true,
    });
    expect(cells[2]).toMatchObject({
      primaryLabel: "1",
      solarDate: { year: 2026, month: 12, day: 1 },
    });
    expect(cells[2].isAdjacentMonth).toBeUndefined();
    // 翌月は 2027 年 1 月 1 日から 9 日までの 9 セル
    expect(cells[41]).toMatchObject({
      primaryLabel: "9",
      solarDate: { year: 2027, month: 1, day: 9 },
      isAdjacentMonth: true,
    });
  });

  test("太陽暦基準で 2026 年 12 月を表示するとき、セルを作ると、対応する世界樹歴が添えられる", () => {
    // Given
    const year = 2026;
    const month = 12;

    // When
    const cells = monthCells(year, month, "solar");

    // Then
    const december19 = cells.find(
      (cell) => cell.solarDate.month === 12 && cell.solarDate.day === 19,
    );
    expect(december19).toMatchObject({
      primaryLabel: "19",
      secondaryLabel: "怒猪ノ月 17 日",
      secondaryLines: ["怒猪ノ月", "17 日"],
    });
    // 鬼乎ノ日は 1 日しかないため「1 日」は付けない
    const december31 = cells.find(
      (cell) => cell.solarDate.month === 12 && cell.solarDate.day === 31,
    );
    expect(december31).toMatchObject({
      primaryLabel: "31",
      secondaryLabel: "鬼乎ノ日",
      secondaryLines: ["鬼乎ノ日"],
    });
  });

  test("世界樹歴基準で 2026 年怒猪ノ月を表示するとき、セルを作ると、対応する太陽暦が添えられ、翌月側に鬼乎ノ日が並ぶ", () => {
    // Given
    const year = 2026;
    const month = 13;

    // When
    const cells = monthCells(year, month, "etrian");

    // Then
    expect(cells).toHaveLength(42);
    const firstDay = cells.find(
      (cell) => !cell.isAdjacentMonth && cell.primaryLabel === "1",
    );
    expect(firstDay).toMatchObject({
      secondaryLabel: "12 月 3 日",
      secondaryLines: ["12 月", "3 日"],
      solarDate: { year: 2026, month: 12, day: 3 },
    });
    const yearEnd = cells.find((cell) => cell.primaryLabel === "鬼乎ノ日");
    expect(yearEnd).toMatchObject({
      secondaryLabel: "翌月 12 月 31 日",
      solarDate: { year: 2026, month: 12, day: 31 },
      isAdjacentMonth: true,
    });
  });

  test("世界樹歴基準で 2026 年鬼乎ノ日を表示するとき、セルを作ると、主役 1 セルを前後の月で埋めた 42 セルになる", () => {
    // Given
    const year = 2026;
    const month = "year-end";

    // When
    const cells = monthCells(year, month, "etrian");

    // Then
    expect(cells).toHaveLength(42);
    const mainCells = cells.filter((cell) => !cell.isAdjacentMonth);
    expect(mainCells).toHaveLength(1);
    expect(mainCells[0]).toMatchObject({
      primaryLabel: "鬼乎ノ日",
      secondaryLabel: "12 月 31 日",
      secondaryLines: ["12 月", "31 日"],
      solarDate: { year: 2026, month: 12, day: 31 },
    });
  });

  test("太陽暦基準で 50 年 1 月を表示するとき、セルを作ると、前後の月も 49 年と 50 年のままになる", () => {
    // Given
    const year = 50;
    const month = 1;

    // When
    const cells = monthCells(year, month, "solar");

    // Then
    // 年が 100 未満でも 1900 年代として扱わない
    expect(cells).toHaveLength(42);
    expect(
      cells.every(
        (cell) => cell.solarDate.year === 49 || cell.solarDate.year === 50,
      ),
    ).toBe(true);
    expect(cells.filter((cell) => !cell.isAdjacentMonth)).toHaveLength(31);
  });

  test("閏年の世界樹歴基準で 2020 年天牛ノ月を表示するとき、セルを作ると、天牛ノ月 3 日が 2 月 28 日と 29 日で 2 セル並ぶ", () => {
    // Given
    const year = 2020;
    const month = 3;

    // When
    const cells = monthCells(year, month, "etrian");

    // Then
    expect(cells).toHaveLength(42);
    const thirdDays = cells.filter(
      (cell) => !cell.isAdjacentMonth && cell.primaryLabel === "3",
    );
    expect(thirdDays).toHaveLength(2);
    expect(thirdDays[0]).toMatchObject({
      secondaryLabel: "2 月 28 日",
      solarDate: { year: 2020, month: 2, day: 28 },
    });
    expect(thirdDays[1]).toMatchObject({
      secondaryLabel: "2 月 29 日",
      solarDate: { year: 2020, month: 2, day: 29 },
    });
  });
});
