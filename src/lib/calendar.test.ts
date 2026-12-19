import { describe, expect, test } from "vitest";
import {
  calendarMonthCells,
  correspondingDateLabels,
  correspondingSolarDateLabels,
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
  ] as const)(
    "受け入れ例の太陽暦 %o のとき、世界樹歴へ変換すると、%s になる",
    (solar, expected) => {
      // Given
      const input = solar;

      // When
      const result = formatEtrianDate(solarToEtrian(input));

      // Then
      expect(result).toBe(expected);
    },
  );

  test("平年の月境界の日付のとき、世界樹歴へ変換すると、28 日ごとに月が進む", () => {
    // Given
    const inputs = [
      { year: 2026, month: 1, day: 28 },
      { year: 2026, month: 1, day: 29 },
      { year: 2026, month: 2, day: 28 },
      { year: 2026, month: 3, day: 1 },
    ];

    // When
    const results = inputs.map((input) =>
      formatEtrianDate(solarToEtrian(input)),
    );

    // Then
    expect(results).toEqual([
      "皇帝ノ月 28 日",
      "笛鼠ノ月 1 日",
      "天牛ノ月 3 日",
      "天牛ノ月 4 日",
    ]);
  });

  test("不正な太陽暦の日付のとき、世界樹歴へ変換すると、拒否される", () => {
    // Given
    const inputs = [
      { year: 2026, month: 2, day: 29 },
      { year: 2026, month: 13, day: 1 },
    ];

    // When
    const acts = inputs.map((input) => () => solarToEtrian(input));

    // Then
    for (const act of acts) {
      expect(act).toThrow(RangeError);
    }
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
  ] as const)(
    "受け入れ例の世界樹歴 %o のとき、太陽暦へ変換すると、%o になる",
    (etrian, expected) => {
      // Given
      const input = etrian;

      // When
      const result = etrianToSolar(input);

      // Then
      expect(result).toEqual(expected);
    },
  );

  test("閏年の天牛ノ月 3 日のとき、2 つ目のセルを指定して変換すると、2 月 29 日になる", () => {
    // Given
    const leapYearDate = { year: 2020, month: 3, day: 3 } as const;
    const commonYearDate = { year: 2026, month: 3, day: 3 } as const;

    // When
    const result = etrianToSolar(leapYearDate, "second");
    const act = () => etrianToSolar(commonYearDate, "second");

    // Then
    expect(result).toEqual({
      year: 2020,
      month: 2,
      day: 29,
    });
    expect(act).toThrow(RangeError);
  });

  test("不正な世界樹歴の日付のとき、太陽暦へ変換すると、拒否される", () => {
    // Given
    const inputs = [
      { year: 2026, month: 13, day: 29 },
      { year: 2026, month: "year-end", day: 2 },
      { year: 2026, month: 14 as never, day: 1 },
    ] as const;

    // When
    const acts = inputs.map((input) => () => etrianToSolar(input));

    // Then
    for (const act of acts) {
      expect(act).toThrow(RangeError);
    }
  });
});

describe("月名と月色", () => {
  test("13 か月と鬼乎ノ日のとき、名前と色を取得すると、仕様どおりになる", () => {
    // Given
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

    // When
    const names = months.map((month) => etrianMonthName(month));
    const colors = months.map((month) => etrianMonthColorClass(month));

    // Then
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

  test("存在しない月のとき、名前と色を取得すると、範囲外のエラーになる", () => {
    // Given
    const month = 14 as Parameters<typeof etrianMonthName>[0];

    // When
    const getName = () => etrianMonthName(month);
    const getColor = () => etrianMonthColorClass(month);

    // Then
    expect(getName).toThrow(RangeError);
    expect(getColor).toThrow(RangeError);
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
    "基準日が %o のとき、表示基準を切り替えると、世界樹歴では %o を表示し、戻してもずれない",
    (anchor, etrianMonth) => {
      // Given
      const input = anchor;

      // When
      const etrian = displayMonthForAnchor(input, "etrian");
      const solar = displayMonthForAnchor(input, "solar");

      // Then
      expect(etrian).toEqual(etrianMonth);
      expect(solar).toEqual({ year: input.year, month: input.month });
    },
  );

  test("基準日があるとき、月送りすると、移動先の月の初日が基準日になる", () => {
    // Given
    const cases = [
      {
        anchor: { year: 2026, month: 12, day: 31 },
        basis: "etrian",
        offset: 1,
      },
      {
        anchor: { year: 2026, month: 1, day: 15 },
        basis: "etrian",
        offset: -1,
      },
      {
        anchor: { year: 2026, month: 12, day: 15 },
        basis: "solar",
        offset: 1,
      },
    ] as const;

    // When
    const results = cases.map(({ anchor, basis, offset }) =>
      moveAnchorByMonth(anchor, basis, offset),
    );

    // Then
    expect(results).toEqual([
      {
        year: 2027,
        month: 1,
        day: 1,
      },
      {
        year: 2025,
        month: 12,
        day: 3,
      },
      {
        year: 2027,
        month: 1,
        day: 1,
      },
    ]);
  });

  test("月送り数が整数でないとき、月送りすると、範囲外のエラーになる", () => {
    // Given
    const anchor = { year: 2026, month: 12, day: 15 };

    // When
    const move = () => moveAnchorByMonth(anchor, "solar", 0.5);

    // Then
    expect(move).toThrow(RangeError);
  });
});

describe("セルの対応日ラベル", () => {
  test("太陽暦 2026 年 12 月のセルのとき、対応日ラベルを作ると、初出と月替わりだけ月名が付く", () => {
    // Given
    const cells: SolarDate[] = Array.from({ length: 31 }, (_, index) => ({
      year: 2026,
      month: 12,
      day: index + 1,
    }));

    // When
    const labels = correspondingDateLabels(cells.map(solarToEtrian));

    // Then
    expect(labels[0]).toBe("戌神ノ月 27 日");
    expect(labels[1]).toBe("28");
    expect(labels[2]).toBe("怒猪ノ月 1 日");
    expect(labels[3]).toBe("2");
    expect(labels[29]).toBe("28");
    expect(labels[30]).toBe("鬼乎ノ日 1 日");
  });

  test("閏年の天牛ノ月 3 日が並ぶセルのとき、対応日ラベルを作ると、月名は繰り返されない", () => {
    // Given
    const cells: SolarDate[] = [
      { year: 2020, month: 2, day: 27 },
      { year: 2020, month: 2, day: 28 },
      { year: 2020, month: 2, day: 29 },
      { year: 2020, month: 3, day: 1 },
    ];

    // When
    const labels = correspondingDateLabels(cells.map(solarToEtrian));

    // Then
    expect(labels).toEqual(["天牛ノ月 2 日", "3", "3", "4"]);
  });
});

describe("表示月のセル", () => {
  test("基準日が 2026-12-19 で太陽暦基準のとき、表示月のセルを作ると、12 月の全日が並ぶ", () => {
    // Given
    const anchor = { year: 2026, month: 12, day: 19 };

    // When
    const cells = calendarMonthCells(anchor, "solar");

    // Then
    expect(cells).toHaveLength(31);
    expect(cells[0].solar).toEqual({ year: 2026, month: 12, day: 1 });
    expect(cells[30].solar).toEqual({ year: 2026, month: 12, day: 31 });
    expect(formatEtrianDate(cells[30].etrian)).toBe("鬼乎ノ日 1 日");
  });

  test("基準日が 2026-12-31 で世界樹歴基準のとき、表示月のセルを作ると、怒猪ノ月の次に鬼乎ノ日が並ぶ", () => {
    // Given
    const anchor = { year: 2026, month: 12, day: 31 };

    // When
    const cells = calendarMonthCells(anchor, "etrian");

    // Then
    expect(cells).toHaveLength(29);
    expect(formatEtrianDate(cells[27].etrian)).toBe("怒猪ノ月 28 日");
    expect(formatEtrianDate(cells[28].etrian)).toBe("鬼乎ノ日 1 日");
    expect(cells[28].solar).toEqual({ year: 2026, month: 12, day: 31 });
  });

  test("基準日が 2020-02-28 で世界樹歴基準のとき、表示月のセルを作ると、天牛ノ月 3 日が 2 つ並ぶ", () => {
    // Given
    const anchor = { year: 2020, month: 2, day: 28 };

    // When
    const cells = calendarMonthCells(anchor, "etrian");

    // Then
    expect(cells).toHaveLength(29);
    expect(formatEtrianDate(cells[2].etrian)).toBe("天牛ノ月 3 日");
    expect(cells[2].solar).toEqual({ year: 2020, month: 2, day: 28 });
    expect(formatEtrianDate(cells[3].etrian)).toBe("天牛ノ月 3 日");
    expect(cells[3].solar).toEqual({ year: 2020, month: 2, day: 29 });
    expect(formatEtrianDate(cells[4].etrian)).toBe("天牛ノ月 4 日");
  });

  test("基準日が 2020-02-29 で太陽暦基準のとき、表示月のセルを作ると、2 月 29 日まで並ぶ", () => {
    // Given
    const anchor = { year: 2020, month: 2, day: 29 };

    // When
    const cells = calendarMonthCells(anchor, "solar");

    // Then
    expect(cells).toHaveLength(29);
    expect(cells[28].solar).toEqual({ year: 2020, month: 2, day: 29 });
  });
});

describe("セルの太陽暦対応日ラベル", () => {
  test("世界樹歴 2026 年怒猪ノ月のセルのとき、対応日ラベルを作ると、初出だけ月が付く", () => {
    // Given
    const cells = calendarMonthCells(
      { year: 2026, month: 12, day: 19 },
      "etrian",
    );

    // When
    const labels = correspondingSolarDateLabels(
      cells.map((cell) => cell.solar),
    );

    // Then
    expect(labels[0]).toBe("12 月 3 日");
    expect(labels[1]).toBe("4");
    expect(labels[27]).toBe("30");
    expect(labels[28]).toBe("31");
  });

  test("太陽暦の月をまたぐセルのとき、対応日ラベルを作ると、月替わりで月が付く", () => {
    // Given
    const cells = calendarMonthCells(
      { year: 2020, month: 2, day: 28 },
      "etrian",
    );

    // When
    const labels = correspondingSolarDateLabels(
      cells.map((cell) => cell.solar),
    );

    // Then
    expect(labels[0]).toBe("2 月 26 日");
    expect(labels[2]).toBe("28");
    expect(labels[3]).toBe("29");
    expect(labels[4]).toBe("3 月 1 日");
    expect(labels[5]).toBe("2");
  });
});
