import { describe, expect, test } from "vitest";
import {
  displayMonthForAnchor,
  etrianMonthColorClass,
  etrianMonthAccentColor,
  etrianMonthColorClassOnDark,
  etrianMonthHoverBackgroundClass,
  etrianMonthName,
  etrianMonthReading,
  etrianToSolar,
  formatEtrianDate,
  moveAnchorByMonth,
  solarToEtrian,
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
    const darkColors = months.map((month) =>
      etrianMonthColorClassOnDark(month),
    );
    const accentColors = months.map((month) => etrianMonthAccentColor(month));
    const readings = months.map((month) => etrianMonthReading(month));
    const hoverColors = months.map((month) =>
      etrianMonthHoverBackgroundClass(month),
    );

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
    // 春 3 月は画像色を採用せず現行 pink を維持し、それ以外は
    // Fandom 各月画像から抽出した色を土台にする
    expect(colors).toEqual([
      "text-[#318078]",
      "text-pink-500",
      "text-pink-500",
      "text-pink-500",
      "text-[#49811C]",
      "text-[#41811C]",
      "text-[#4D801C]",
      "text-[#976C12]",
      "text-[#946D15]",
      "text-[#927119]",
      "text-[#3B7C92]",
      "text-[#3A7B8D]",
      "text-[#3B7D8C]",
      "text-[#E30D73]",
    ]);
    expect(darkColors).toEqual([
      "text-[#6FD2C8]",
      "text-pink-300",
      "text-pink-300",
      "text-pink-300",
      "text-[#9AEC57]",
      "text-[#8AE755]",
      "text-[#A0EB57]",
      "text-[#F3B942]",
      "text-[#E1B042]",
      "text-[#DFB547]",
      "text-[#87D8F3]",
      "text-[#88DCF3]",
      "text-[#88DAED]",
      "text-[#F05A9C]",
    ]);
    expect(accentColors).toEqual([
      "#6FD2C8",
      "#F9A8D4",
      "#F9A8D4",
      "#F9A8D4",
      "#9AEC57",
      "#8AE755",
      "#A0EB57",
      "#F3B942",
      "#E1B042",
      "#DFB547",
      "#87D8F3",
      "#88DCF3",
      "#88DAED",
      "#F05A9C",
    ]);
    // ホバー地はアクセント色を薄くした色。春は pink、鬼乎ノ日は赤系
    expect(hoverColors).toEqual([
      "hover:bg-[#6FD2C8]/25",
      "hover:bg-[#F9A8D4]/35",
      "hover:bg-[#F9A8D4]/35",
      "hover:bg-[#F9A8D4]/35",
      "hover:bg-[#9AEC57]/25",
      "hover:bg-[#8AE755]/25",
      "hover:bg-[#A0EB57]/25",
      "hover:bg-[#F3B942]/25",
      "hover:bg-[#E1B042]/25",
      "hover:bg-[#DFB547]/25",
      "hover:bg-[#87D8F3]/25",
      "hover:bg-[#88DCF3]/25",
      "hover:bg-[#88DAED]/25",
      "hover:bg-[#F05A9C]/20",
    ]);
    // ルビは SQ 用語辞典の読み (出典は『世界樹の迷宮IV』公式マスターズガイド)
    expect(readings).toEqual([
      "こうてい",
      "ふえねずみ",
      "てんぎゅう",
      "おうこ",
      "すうさぎ",
      "にじりゅう",
      "しろへび",
      "ふうま",
      "きんよう",
      "ひろう",
      "かちょう",
      "いぬがみ",
      "どちょ",
      "ものか",
    ]);
  });

  test("存在しない月のとき、名前と色を取得すると、範囲外のエラーになる", () => {
    // Given
    const month = 14 as Parameters<typeof etrianMonthName>[0];

    // When
    const getName = () => etrianMonthName(month);
    const getColor = () => etrianMonthColorClass(month);
    const getDarkColor = () => etrianMonthColorClassOnDark(month);
    const getAccentColor = () => etrianMonthAccentColor(month);

    // Then
    expect(getName).toThrow(RangeError);
    expect(getColor).toThrow(RangeError);
    expect(getDarkColor).toThrow(RangeError);
    expect(getAccentColor).toThrow(RangeError);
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
