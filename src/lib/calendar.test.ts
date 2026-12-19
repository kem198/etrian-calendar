import { describe, expect, test } from "vitest";
import {
  correspondingDateLabels,
  displayMonthForAnchor,
  etrianMonthColorClass,
  etrianMonthName,
  etrianToSolar,
  formatEtrianDate,
  moveAnchorByMonth,
  solarToEtrian,
  type SolarDate,
} from "./calendar";

describe("太陽暦から世界樹歴への変換", () => {
  test.each([
    [{ year: 2020, month: 1, day: 1 }, "皇帝ノ月 1 日"],
    [{ year: 2020, month: 2, day: 27 }, "天牛ノ月 2 日"],
    [{ year: 2020, month: 2, day: 28 }, "天牛ノ月 3 日"],
    [{ year: 2020, month: 2, day: 29 }, "天牛ノ月 3 日"],
    [{ year: 2020, month: 3, day: 1 }, "天牛ノ月 4 日"],
    [{ year: 2020, month: 12, day: 31 }, "鬼乎ノ日 1 日"],
    [{ year: 2026, month: 12, day: 16 }, "怒猪ノ月 14 日"],
    [{ year: 2026, month: 12, day: 30 }, "怒猪ノ月 28 日"],
    [{ year: 2026, month: 12, day: 31 }, "鬼乎ノ日 1 日"],
  ] as const)("受け入れ例 %o は %s になる", (solar, expected) => {
    // Act / Assert
    expect(formatEtrianDate(solarToEtrian(solar))).toBe(expected);
  });

  test("平年の月境界では 28 日ごとに月が進む", () => {
    // Act / Assert
    expect(
      formatEtrianDate(solarToEtrian({ year: 2026, month: 1, day: 28 })),
    ).toBe("皇帝ノ月 28 日");
    expect(
      formatEtrianDate(solarToEtrian({ year: 2026, month: 1, day: 29 })),
    ).toBe("笛鼠ノ月 1 日");
    expect(
      formatEtrianDate(solarToEtrian({ year: 2026, month: 2, day: 28 })),
    ).toBe("天牛ノ月 3 日");
    expect(
      formatEtrianDate(solarToEtrian({ year: 2026, month: 3, day: 1 })),
    ).toBe("天牛ノ月 4 日");
  });

  test("不正な太陽暦の日付は拒否される", () => {
    // Act / Assert
    expect(() => solarToEtrian({ year: 2026, month: 2, day: 29 })).toThrow(
      RangeError,
    );
    expect(() => solarToEtrian({ year: 2026, month: 13, day: 1 })).toThrow(
      RangeError,
    );
  });
});

describe("世界樹歴から太陽暦への変換", () => {
  test.each([
    [
      { year: 2020, month: 1, day: 1 },
      { year: 2020, month: 1, day: 1 },
    ],
    [
      { year: 2020, month: 3, day: 3 },
      { year: 2020, month: 2, day: 28 },
    ],
    [
      { year: 2020, month: 3, day: 4 },
      { year: 2020, month: 3, day: 1 },
    ],
    [
      { year: 2026, month: 13, day: 28 },
      { year: 2026, month: 12, day: 30 },
    ],
    [
      { year: 2026, month: "year-end", day: 1 },
      { year: 2026, month: 12, day: 31 },
    ],
  ] as const)("受け入れ例の逆変換 %o は %o になる", (etrian, expected) => {
    // Act / Assert
    expect(etrianToSolar(etrian)).toEqual(expected);
  });

  test("閏年の天牛ノ月 3 日は 2 つ目のセルを指定すると 2 月 29 日になる", () => {
    // Act / Assert
    expect(etrianToSolar({ year: 2020, month: 3, day: 3 }, "second")).toEqual({
      year: 2020,
      month: 2,
      day: 29,
    });
    expect(() =>
      etrianToSolar({ year: 2026, month: 3, day: 3 }, "second"),
    ).toThrow(RangeError);
  });

  test("不正な世界樹歴の日付は拒否される", () => {
    // Act / Assert
    expect(() => etrianToSolar({ year: 2026, month: 13, day: 29 })).toThrow(
      RangeError,
    );
    expect(() =>
      etrianToSolar({ year: 2026, month: "year-end", day: 2 }),
    ).toThrow(RangeError);
    expect(() =>
      etrianToSolar({ year: 2026, month: 14 as never, day: 1 }),
    ).toThrow(RangeError);
  });
});

describe("月名と月色", () => {
  test("13 か月と鬼乎ノ日の名前と色が仕様どおりになる", () => {
    // Arrange
    const months = [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      "year-end",
    ] as const;

    // Act
    const names = months.map((month) => etrianMonthName(month));
    const colors = months.map((month) => etrianMonthColorClass(month));

    // Assert
    expect(names).toEqual([
      "皇帝ノ月",
      "笛鼠ノ月",
      "天牛ノ月",
      "王虎ノ月",
      "素兎ノ月",
      "虹竜ノ月",
      "白蛇ノ月",
      "風馬ノ月",
      "金羊ノ月",
      "飛猴ノ月",
      "火鳥ノ月",
      "戌神ノ月",
      "怒猪ノ月",
      "鬼乎ノ日",
    ]);
    expect(colors).toEqual([
      "text-cyan-700",
      "text-pink-500",
      "text-pink-500",
      "text-pink-500",
      "text-green-700",
      "text-green-700",
      "text-green-700",
      "text-amber-700",
      "text-amber-700",
      "text-amber-700",
      "text-slate-600",
      "text-slate-600",
      "text-slate-600",
      "text-gray-950",
    ]);
  });
});

describe("基準日の往復", () => {
  test.each([
    [
      { year: 2020, month: 2, day: 29 },
      { year: 2020, month: 3 },
    ],
    [
      { year: 2026, month: 12, day: 31 },
      { year: 2026, month: 13 },
    ],
  ] as const)(
    "基準日 %o は世界樹歴基準で %o を表示し、戻してもずれない",
    (anchor, etrianMonth) => {
      // Act
      const etrian = displayMonthForAnchor(anchor, "etrian");
      const solar = displayMonthForAnchor(anchor, "solar");

      // Assert
      expect(etrian).toEqual(etrianMonth);
      expect(solar).toEqual({ year: anchor.year, month: anchor.month });
    },
  );

  test("月送りでは移動先の月の初日が基準日になる", () => {
    // Act / Assert
    expect(
      moveAnchorByMonth({ year: 2026, month: 12, day: 31 }, "etrian", 1),
    ).toEqual({
      year: 2027,
      month: 1,
      day: 1,
    });
    expect(
      moveAnchorByMonth({ year: 2026, month: 1, day: 15 }, "etrian", -1),
    ).toEqual({
      year: 2025,
      month: 12,
      day: 3,
    });
    expect(
      moveAnchorByMonth({ year: 2026, month: 12, day: 15 }, "solar", 1),
    ).toEqual({
      year: 2027,
      month: 1,
      day: 1,
    });
  });
});

describe("セルの対応日ラベル", () => {
  test("太陽暦 2026 年 12 月では初出と月替わりだけ月名が付く", () => {
    // Arrange
    const cells: SolarDate[] = Array.from({ length: 31 }, (_, index) => ({
      year: 2026,
      month: 12,
      day: index + 1,
    }));

    // Act
    const labels = correspondingDateLabels(cells.map(solarToEtrian));

    // Assert
    expect(labels[0]).toBe("戌神ノ月 27 日");
    expect(labels[1]).toBe("28");
    expect(labels[2]).toBe("怒猪ノ月 1 日");
    expect(labels[3]).toBe("2");
    expect(labels[29]).toBe("28");
    expect(labels[30]).toBe("鬼乎ノ日 1 日");
  });

  test("閏年の天牛ノ月 3 日が並んでも月名は繰り返されない", () => {
    // Arrange
    const cells: SolarDate[] = [
      { year: 2020, month: 2, day: 27 },
      { year: 2020, month: 2, day: 28 },
      { year: 2020, month: 2, day: 29 },
      { year: 2020, month: 3, day: 1 },
    ];

    // Act
    const labels = correspondingDateLabels(cells.map(solarToEtrian));

    // Assert
    expect(labels).toEqual(["天牛ノ月 2 日", "3", "3", "4"]);
  });
});
