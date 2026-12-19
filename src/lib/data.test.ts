import { describe, expect, test } from "vitest";
import {
  addCalendarItem,
  createCalendarItem,
  createEmptyCalendarData,
  createExportFile,
  inspectImportFile,
  itemOccurrenceInYear,
  itemsOnDate,
  parseCalendarData,
  parseCalendarDataJson,
  removeCalendarItem,
  replaceCalendarItem,
  serializeCalendarData,
  type CalendarData,
} from "./data";

const singleItem = {
  id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  title: "樹海を踏破した日",
  date: { year: 2026, month: 13, day: 23 },
  repeat: false,
  memo: "",
} as const;

const repeatingItem = {
  id: "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
  title: "冒険者の誕生日",
  date: { year: 2020, month: 3, day: 3 },
  repeat: true,
  memo: "",
} as const;

function validData(): CalendarData {
  return {
    format: "etrian-calendar",
    version: 1,
    exportedAt: "2026-12-19T03:18:21.000Z",
    items: [structuredClone(singleItem), structuredClone(repeatingItem)],
  } as CalendarData;
}

describe("共通データ形式の検証", () => {
  test("仕様どおりのデータのとき、検証すると、そのまま受け付けられる", () => {
    // Given
    const input = validData();

    // When
    const result = parseCalendarData(input);

    // Then
    expect(result).toEqual(input);
  });

  test("タイトルに前後の空白があるとき、検証すると、空白を除いた値で受け付けられる", () => {
    // Given
    const input = validData();
    input.items[0].title = "  樹海を踏破した日  ";
    input.items[0].memo = "  メモ  ";

    // When
    const result = parseCalendarData(input);

    // Then
    expect(result?.items[0].title).toBe("樹海を踏破した日");
    expect(result?.items[0].memo).toBe("  メモ  ");
  });

  test.each([
    ["形式が違う", { format: "other" }],
    ["対応外バージョン", { version: 2 }],
    ["未知のフィールド", { extra: true }],
    ["書き出し日時が不正", { exportedAt: "2026-02-30T00:00:00.000Z" }],
    ["項目が配列でない", { items: {} }],
  ])("%sデータのとき、検証すると、全体が拒否される", (_label, patch) => {
    // Given
    const input = { ...validData(), ...patch };

    // When
    const result = parseCalendarData(input);

    // Then
    expect(result).toBeNull();
  });

  test.each([
    ["タイトルが空白のみ", { title: "   " }],
    ["タイトルが 101 文字", { title: "あ".repeat(101) }],
    ["メモが 2,001 文字", { memo: "あ".repeat(2001) }],
    ["日が範囲外", { date: { year: 2026, month: 13, day: 29 } }],
    [
      "鬼乎ノ日で日が 1 でない",
      { date: { year: 2026, month: "year-end", day: 2 } },
    ],
    ["月が範囲外", { date: { year: 2026, month: 14, day: 1 } }],
    ["年が整数でない", { date: { year: 2026.5, month: 1, day: 1 } }],
    ["繰り返しが真偽値でない", { repeat: "yes" }],
    ["id が UUID でない", { id: "not-a-uuid" }],
    ["未知のフィールド", { extra: 1 }],
    [
      "日付に未知のフィールド",
      { date: { year: 2026, month: 1, day: 1, extra: 1 } },
    ],
  ])("項目の%sのとき、検証すると、全体が拒否される", (_label, patch) => {
    // Given
    const input = validData();
    input.items = [{ ...structuredClone(singleItem), ...patch }] as never;

    // When
    const result = parseCalendarData(input);

    // Then
    expect(result).toBeNull();
  });

  test("id が重複しているとき、検証すると、全体が拒否される", () => {
    // Given
    const input = validData();
    input.items[1].id = input.items[0].id;

    // When
    const result = parseCalendarData(input);

    // Then
    expect(result).toBeNull();
  });

  test("JSON として壊れているとき、読み込むと、拒否される", () => {
    // Given
    const text = "{broken";

    // When
    const result = parseCalendarDataJson(text);

    // Then
    expect(result).toBeNull();
  });
});

describe("項目の作成・編集", () => {
  test("タイトルに前後の空白があるとき、項目を作成すると、空白を除いたタイトルで保存できる形になる", () => {
    // Given

    // When
    const item = createCalendarItem(
      {
        title: "  樹海を踏破した日  ",
        date: { year: 2026, month: 13, day: 23 },
        repeat: false,
        memo: " メモ ",
      },
      { id: singleItem.id },
    );

    // Then
    expect(item).toEqual({
      ...singleItem,
      memo: " メモ ",
    });
  });

  test("上限を超える入力のとき、項目を作成すると、拒否される", () => {
    // Given
    const input = {
      title: "あ".repeat(101),
      date: { year: 2020, month: 3, day: 3 } as const,
      repeat: true,
      memo: "",
    };

    // When
    const act = () => createCalendarItem(input);

    // Then
    expect(act).toThrow(RangeError);
  });

  test("既存の項目があるとき、追加・置き換え・削除をすると、元のデータを変えずに新しいデータになる", () => {
    // Given
    const empty = createEmptyCalendarData(new Date("2026-12-19T03:00:00.000Z"));
    const item = createCalendarItem(
      {
        title: "樹海を踏破した日",
        date: { year: 2026, month: 13, day: 23 },
        repeat: false,
        memo: "",
      },
      { id: singleItem.id },
    );

    // When
    const added = addCalendarItem(empty, item);
    const replaced = replaceCalendarItem(added, { ...item, title: "変更後" });
    const removed = removeCalendarItem(replaced, item.id);

    // Then
    expect(empty.items).toEqual([]);
    expect(replaced.items[0]).toEqual({ ...item, title: "変更後" });
    expect(removed.items).toEqual([]);
  });
});

describe("項目の発生日", () => {
  test.each([
    [
      { date: { year: 2020, month: 3, day: 3 }, repeat: true },
      2026,
      { year: 2026, month: 2, day: 28 },
    ],
    [
      { date: { year: 2020, month: 3, day: 3 }, repeat: true },
      2028,
      { year: 2028, month: 2, day: 28 },
    ],
    [
      { date: { year: 2020, month: "year-end", day: 1 }, repeat: true },
      2026,
      { year: 2026, month: 12, day: 31 },
    ],
    [
      { date: { year: 2026, month: 5, day: 1 }, repeat: false },
      2026,
      { year: 2026, month: 4, day: 23 },
    ],
    [{ date: { year: 2026, month: 5, day: 1 }, repeat: false }, 2027, null],
    [{ date: { year: 2020, month: 3, day: 3 }, repeat: true }, 2019, null],
  ] as const)(
    "項目が %o で対象年が %i のとき、発生日を求めると、%o になる",
    (input, year, expected) => {
      // Given
      const item = createCalendarItem(
        { title: "項目", ...input, memo: "" },
        { id: repeatingItem.id },
      );

      // When
      const result = itemOccurrenceInYear(item, year);

      // Then
      expect(result).toEqual(expected);
    },
  );

  test("同じ日に繰り返す項目と単発の項目があるとき、一覧を求めると、繰り返す項目・単発の登録順になる", () => {
    // Given
    const data = validData();
    data.items = [
      { ...structuredClone(singleItem), title: "先に登録した単発" },
      {
        ...structuredClone(singleItem),
        id: "2b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
        title: "後に登録した単発",
      },
      {
        ...structuredClone(repeatingItem),
        date: { year: 2020, month: 13, day: 23 },
      },
    ] as CalendarData["items"];

    // When
    const result = itemsOnDate(data, { year: 2026, month: 12, day: 25 });

    // Then
    expect(result.map((item) => item.title)).toEqual([
      "冒険者の誕生日",
      "先に登録した単発",
      "後に登録した単発",
    ]);
  });
});

describe("エクスポートとインポートの確認", () => {
  test("日時が 2026-12-19 12:00 のとき、エクスポートすると、生成時刻とファイル名が付け直される", () => {
    // Given
    const data = validData();
    const now = new Date(2026, 11, 19, 12, 0, 0);

    // When
    const file = createExportFile(data, now);

    // Then
    expect(file.fileName).toBe("etrian-calendar-20261219.json");
    expect(file.itemCount).toBe(2);
    expect(JSON.parse(file.content).exportedAt).toBe(now.toISOString());
  });

  test("保存用の文字列を作るとき、生成時刻を渡すと、exportedAt がその時刻になる", () => {
    // Given
    const data = validData();

    // When
    const text = serializeCalendarData(
      data,
      new Date("2026-12-20T00:00:00.000Z"),
    );

    // Then
    expect(JSON.parse(text).exportedAt).toBe("2026-12-20T00:00:00.000Z");
  });

  test("正常なファイルのとき、インポート前に確認すると、現在の件数とファイルの件数と書き出し日時が分かる", () => {
    // Given
    const text = JSON.stringify(validData());

    // When
    const result = inspectImportFile(text, 5);

    // Then
    expect(result).toMatchObject({
      isValid: true,
      currentItemCount: 5,
      fileItemCount: 2,
      exportedAt: "2026-12-19T03:18:21.000Z",
    });
  });

  test("不正なファイルのとき、インポート前に確認すると、無効と分かる", () => {
    // Given
    const text = JSON.stringify({ format: "etrian-calendar", version: 2 });

    // When
    const result = inspectImportFile(text, 5);

    // Then
    expect(result.isValid).toBe(false);
  });
});
