import { describe, expect, test } from "vitest";
import {
  anchorAfterDateChange,
  displayMonthForAnchor,
  etrianMonthColorClass,
  etrianMonthDefinitions,
  etrianMonthName,
  etrianMonthReading,
  etrianToSolar,
  formatEtrianDate,
  moveAnchorByMonth,
  moveAnchorToYearMonth,
  solarToEtrian,
} from "./calendar";

describe("太陽暦から世界樹歴への変換", () => {
  test.each([
    [{ year: 2020, month: 1, day: 1 }, "皇帝ノ月 1 日"],
    [{ year: 2020, month: 2, day: 27 }, "天牛ノ月 2 日"],
    [{ year: 2020, month: 2, day: 28 }, "天牛ノ月 3 日"],
    [{ year: 2020, month: 2, day: 29 }, "天牛ノ月 3 日"],
    [{ year: 2020, month: 3, day: 1 }, "天牛ノ月 4 日"],
    [{ year: 2020, month: 12, day: 31 }, "鬼乎ノ日"],
    [{ year: 2026, month: 12, day: 16 }, "怒猪ノ月 14 日"],
    [{ year: 2026, month: 12, day: 30 }, "怒猪ノ月 28 日"],
    [{ year: 2026, month: 12, day: 31 }, "鬼乎ノ日"],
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

describe("月名と読み", () => {
  test("13 か月と鬼乎ノ日のとき、名前と読みを取得すると、仕様どおりになる", () => {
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
    const readings = months.map((month) => etrianMonthReading(month));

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
    // ルビは『世界樹の迷宮IV 伝承の巨神 公式マスターズガイド』の読み
    expect(readings).toEqual([
      "こうていのつき",
      "ふえねずみのつき",
      "てんぎゅうのつき",
      "おうこのつき",
      "すうさぎのつき",
      "にじりゅうのつき",
      "しろへびのつき",
      "ふうまのつき",
      "きんようのつき",
      "ひろうのつき",
      "かちょうのつき",
      "いぬがみのつき",
      "どちょのつき",
      "ものかのひ",
    ]);
  });

  test("月表を表示するとき、定義を取得すると、英名と日数を含めて順に返る", () => {
    // Given
    const expectedEnglishNames = [
      "Emperor",
      "Dormouse",
      "Taurus",
      "Tiger",
      "Lapin",
      "Uroboros",
      "Serpent",
      "Stallion",
      "Aries",
      "Capuchin",
      "Phoenix",
      "Demiurge",
      "Khrysaor",
      "Summoner",
    ];

    // When
    const definitions = etrianMonthDefinitions();

    // Then
    expect(definitions.map((definition) => definition.englishName)).toEqual(
      expectedEnglishNames,
    );
    expect(definitions.map((definition) => definition.days)).toEqual([
      28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 1,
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
      { year: 2026, month: "year-end" },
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

  test("基準日があるとき、月送りすると、移動先の月の半ばの日 (鬼乎ノ日はその日) が基準日になる", () => {
    // Given
    const cases = [
      // 怒猪ノ月の次は鬼乎ノ日
      {
        anchor: { year: 2026, month: 12, day: 19 },
        basis: "etrian",
        offset: 1,
      },
      // 鬼乎ノ日の次は翌年の皇帝ノ月
      {
        anchor: { year: 2026, month: 12, day: 31 },
        basis: "etrian",
        offset: 1,
      },
      // 皇帝ノ月の前は前年の鬼乎ノ日
      {
        anchor: { year: 2027, month: 1, day: 15 },
        basis: "etrian",
        offset: -1,
      },
      // 鬼乎ノ日の前は怒猪ノ月
      {
        anchor: { year: 2026, month: 12, day: 31 },
        basis: "etrian",
        offset: -1,
      },
      // 鬼乎ノ日から 14 ページ送ると翌年の鬼乎ノ日 (年送り)
      {
        anchor: { year: 2026, month: 12, day: 31 },
        basis: "etrian",
        offset: 14,
      },
      // 鬼乎ノ日から 14 ページ戻すと前年の鬼乎ノ日 (年送り)
      {
        anchor: { year: 2026, month: 12, day: 31 },
        basis: "etrian",
        offset: -14,
      },
      // 怒猪ノ月から 14 ページ送ると翌年の怒猪ノ月 (年送り)
      {
        anchor: { year: 2026, month: 12, day: 19 },
        basis: "etrian",
        offset: 14,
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
      { year: 2026, month: 12, day: 31 },
      { year: 2027, month: 1, day: 14 },
      { year: 2026, month: 12, day: 31 },
      { year: 2026, month: 12, day: 16 },
      { year: 2027, month: 12, day: 31 },
      { year: 2025, month: 12, day: 31 },
      { year: 2027, month: 12, day: 16 },
      { year: 2027, month: 1, day: 15 },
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

describe("年月を指定した移動", () => {
  test.each([
    // 太陽暦基準で年をまたいで指定する
    {
      anchor: { year: 2026, month: 12, day: 19 },
      basis: "solar",
      year: 2028,
      month: 1,
      expected: { year: 2028, month: 1, day: 15 },
    },
    // 世界樹歴基準で翌年の鬼乎ノ日を指定する
    {
      anchor: { year: 2026, month: 12, day: 19 },
      basis: "etrian",
      year: 2027,
      month: "year-end",
      expected: { year: 2027, month: 12, day: 31 },
    },
    // 鬼乎ノ日のページから翌年の皇帝ノ月を指定する
    {
      anchor: { year: 2026, month: 12, day: 31 },
      basis: "etrian",
      year: 2027,
      month: 1,
      expected: { year: 2027, month: 1, day: 14 },
    },
    // 表示中の年月そのものを指定する
    {
      anchor: { year: 2026, month: 12, day: 19 },
      basis: "solar",
      year: 2026,
      month: 12,
      expected: { year: 2026, month: 12, day: 15 },
    },
  ] as const)(
    "基準日が $anchor で $basis 基準のとき、$year 年の $month を指定して移動すると、$expected になる",
    ({ anchor, basis, year, month, expected }) => {
      // Given
      const input = anchor;

      // When
      const result = moveAnchorToYearMonth(input, basis, year, month);

      // Then
      expect(result).toEqual(expected);
    },
  );

  test.each([
    { basis: "solar", year: 0, month: 1 },
    { basis: "solar", year: 10000, month: 1 },
    { basis: "solar", year: 2028, month: 13 },
    { basis: "solar", year: 2028, month: "year-end" },
    { basis: "etrian", year: 2028, month: 14 },
  ] as const)(
    "$basis 基準で $year 年の $month を指定したとき、移動すると、範囲外のエラーになる",
    ({ basis, year, month }) => {
      // Given
      const anchor = { year: 2026, month: 12, day: 19 };

      // When
      const move = () => moveAnchorToYearMonth(anchor, basis, year, month);

      // Then
      expect(move).toThrow(RangeError);
    },
  );
});

describe("日付変更と表示月", () => {
  test.each([
    // 太陽暦基準で今日を含む月を表示中に年をまたぐ
    {
      anchor: { year: 2026, month: 12, day: 31 },
      basis: "solar",
      previousToday: { year: 2026, month: 12, day: 31 },
      today: { year: 2027, month: 1, day: 1 },
      expected: { year: 2027, month: 1, day: 1 },
    },
    // 基準日が月の半ばでも、今日を含む月を表示していれば送る
    {
      anchor: { year: 2026, month: 12, day: 15 },
      basis: "solar",
      previousToday: { year: 2026, month: 12, day: 31 },
      today: { year: 2027, month: 1, day: 1 },
      expected: { year: 2027, month: 1, day: 1 },
    },
    // 世界樹歴基準で怒猪ノ月から鬼乎ノ日へまたぐ
    {
      anchor: { year: 2026, month: 12, day: 30 },
      basis: "etrian",
      previousToday: { year: 2026, month: 12, day: 30 },
      today: { year: 2026, month: 12, day: 31 },
      expected: { year: 2026, month: 12, day: 31 },
    },
    // 世界樹歴基準で鬼乎ノ日から皇帝ノ月へまたぐ
    {
      anchor: { year: 2026, month: 12, day: 31 },
      basis: "etrian",
      previousToday: { year: 2026, month: 12, day: 31 },
      today: { year: 2027, month: 1, day: 1 },
      expected: { year: 2027, month: 1, day: 1 },
    },
    // 世界樹歴基準の通常の月境界 (皇帝ノ月から笛鼠ノ月) でも送る
    {
      anchor: { year: 2027, month: 1, day: 28 },
      basis: "etrian",
      previousToday: { year: 2027, month: 1, day: 28 },
      today: { year: 2027, month: 1, day: 29 },
      expected: { year: 2027, month: 1, day: 29 },
    },
    // 複数日飛んで月をまたいでも、今日を含む月を表示していれば送る
    {
      anchor: { year: 2026, month: 12, day: 19 },
      basis: "solar",
      previousToday: { year: 2026, month: 12, day: 19 },
      today: { year: 2027, month: 1, day: 5 },
      expected: { year: 2027, month: 1, day: 5 },
    },
    // 別月を表示している時は送らない
    {
      anchor: { year: 2026, month: 11, day: 15 },
      basis: "solar",
      previousToday: { year: 2026, month: 12, day: 31 },
      today: { year: 2027, month: 1, day: 1 },
      expected: { year: 2026, month: 11, day: 15 },
    },
    // 世界樹歴基準で別月を表示している時も送らない
    {
      anchor: { year: 2026, month: 12, day: 19 },
      basis: "etrian",
      previousToday: { year: 2027, month: 1, day: 28 },
      today: { year: 2027, month: 1, day: 29 },
      expected: { year: 2026, month: 12, day: 19 },
    },
    // 表示中の月の中で日付が変わるだけなら基準日は変えない
    {
      anchor: { year: 2026, month: 12, day: 15 },
      basis: "solar",
      previousToday: { year: 2026, month: 12, day: 19 },
      today: { year: 2026, month: 12, day: 20 },
      expected: { year: 2026, month: 12, day: 15 },
    },
    // 太陽暦基準では、世界樹歴の月境界だけでは送らない
    {
      anchor: { year: 2026, month: 12, day: 15 },
      basis: "solar",
      previousToday: { year: 2026, month: 12, day: 30 },
      today: { year: 2026, month: 12, day: 31 },
      expected: { year: 2026, month: 12, day: 15 },
    },
    // 世界樹歴基準では、太陽暦の月境界だけでは送らない
    {
      anchor: { year: 2027, month: 1, day: 29 },
      basis: "etrian",
      previousToday: { year: 2027, month: 1, day: 31 },
      today: { year: 2027, month: 2, day: 1 },
      expected: { year: 2027, month: 1, day: 29 },
    },
  ] as const)(
    "基準日が $anchor で $basis 基準、今日が $previousToday から $today へ変わるとき、基準日を更新すると、$expected になる",
    ({ anchor, basis, previousToday, today, expected }) => {
      // Given
      const input = anchor;

      // When
      const result = anchorAfterDateChange(
        input,
        basis,
        previousToday,
        today,
      );

      // Then
      expect(result).toEqual(expected);
    },
  );
});
