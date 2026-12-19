import { describe, expect, test } from "vitest";
import {
  addCalendarItem,
  anniversaryOccurrenceInYear,
  createAnniversaryItem,
  createEmptyCalendarData,
  createExportFile,
  createEventItem,
  inspectImportFile,
  itemsOnDate,
  parseCalendarData,
  parseCalendarDataJson,
  removeCalendarItem,
  replaceCalendarItem,
  serializeCalendarData,
  type CalendarData,
} from "./data";

const eventItem = {
  id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  type: "event",
  title: "樹海を踏破した日",
  date: "2026-12-25",
  time: "18:00",
  memo: "",
  createdAt: "2026-12-19T03:18:21.000Z",
  updatedAt: "2026-12-19T03:18:21.000Z",
} as const;

const anniversary = {
  id: "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
  type: "anniversary",
  title: "冒険者の誕生日",
  recurrence: { calendar: "etrian", month: 3, day: 3, repeat: true },
  memo: "",
  createdAt: "2026-12-19T03:18:21.000Z",
  updatedAt: "2026-12-19T03:18:21.000Z",
} as const;

function validData(): CalendarData {
  return {
    format: "etrian-calendar",
    version: 1,
    exportedAt: "2026-12-19T03:18:21.000Z",
    items: [structuredClone(eventItem), structuredClone(anniversary)],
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
    ["存在しない日付", { date: "2026-02-29" }],
    ["時刻が範囲外", { time: "24:00" }],
    ["id が UUID でない", { id: "not-a-uuid" }],
    ["作成日時が不正", { createdAt: "2026-12-19" }],
    ["未知のフィールド", { extra: 1 }],
  ])("出来事の%sのとき、検証すると、全体が拒否される", (_label, patch) => {
    // Given
    const input = validData();
    input.items = [{ ...structuredClone(eventItem), ...patch }] as never;

    // When
    const result = parseCalendarData(input);

    // Then
    expect(result).toBeNull();
  });

  test.each([
    [
      "太陽暦で存在しない月日",
      { calendar: "solar", month: 4, day: 31, repeat: true },
    ],
    [
      "繰り返さないのに年が無い",
      { calendar: "solar", month: 2, day: 29, repeat: false },
    ],
    [
      "繰り返すのに年がある",
      { calendar: "solar", month: 2, day: 29, repeat: true, year: 2020 },
    ],
    [
      "平年の 2 月 29 日で繰り返さない",
      { calendar: "solar", month: 2, day: 29, repeat: false, year: 2026 },
    ],
    [
      "世界樹歴で日が範囲外",
      { calendar: "etrian", month: 13, day: 29, repeat: true },
    ],
    [
      "鬼乎ノ日で日が 1 でない",
      { calendar: "etrian", month: "year-end", day: 2, repeat: true },
    ],
    [
      "未知のフィールド",
      { calendar: "etrian", month: 3, day: 3, repeat: true, extra: 1 },
    ],
  ])("記念日の%sのとき、検証すると、全体が拒否される", (_label, recurrence) => {
    // Given
    const input = validData();
    input.items = [{ ...structuredClone(anniversary), recurrence }] as never;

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

describe("出来事と記念日の作成・編集", () => {
  test("日時が 2026-12-19 12:00 のとき、出来事を作成すると、空白を除いたタイトルで保存できる形になる", () => {
    // Given
    const now = new Date("2026-12-19T03:00:00.000Z");

    // When
    const item = createEventItem(
      {
        title: "  樹海を踏破した日  ",
        date: "2026-12-25",
        time: null,
        memo: " メモ ",
      },
      { id: eventItem.id, now },
    );

    // Then
    expect(item).toEqual({
      ...eventItem,
      time: null,
      memo: " メモ ",
      createdAt: "2026-12-19T03:00:00.000Z",
      updatedAt: "2026-12-19T03:00:00.000Z",
    });
  });

  test("上限を超える入力のとき、記念日を作成すると、拒否される", () => {
    // Given
    const input = {
      title: "あ".repeat(101),
      recurrence: {
        calendar: "solar",
        month: 2,
        day: 29,
        repeat: true,
      } as const,
      memo: "",
    };

    // When
    const act = () => createAnniversaryItem(input);

    // Then
    expect(act).toThrow(RangeError);
  });

  test("既存の項目があるとき、追加・置き換え・削除をすると、元のデータを変えずに新しいデータになる", () => {
    // Given
    const empty = createEmptyCalendarData(new Date("2026-12-19T03:00:00.000Z"));
    const item = createEventItem(
      {
        title: "樹海を踏破した日",
        date: "2026-12-25",
        time: "18:00",
        memo: "",
      },
      { id: eventItem.id, now: new Date("2026-12-19T03:00:00.000Z") },
    );

    // When
    const added = addCalendarItem(empty, item);
    const replaced = replaceCalendarItem(
      added,
      { ...item, title: "変更後" },
      new Date("2026-12-19T04:00:00.000Z"),
    );
    const removed = removeCalendarItem(replaced, item.id);

    // Then
    expect(empty.items).toEqual([]);
    expect(replaced.items[0]).toMatchObject({
      title: "変更後",
      createdAt: "2026-12-19T03:00:00.000Z",
      updatedAt: "2026-12-19T04:00:00.000Z",
    });
    expect(removed.items).toEqual([]);
  });
});

describe("記念日の発生日", () => {
  test.each([
    [
      { calendar: "solar", month: 2, day: 29, repeat: true },
      2026,
      { year: 2026, month: 2, day: 28 },
    ],
    [
      { calendar: "solar", month: 2, day: 29, repeat: true },
      2028,
      { year: 2028, month: 2, day: 29 },
    ],
    [
      { calendar: "etrian", month: 3, day: 3, repeat: true },
      2028,
      { year: 2028, month: 2, day: 28 },
    ],
    [
      { calendar: "etrian", month: "year-end", day: 1, repeat: true },
      2026,
      { year: 2026, month: 12, day: 31 },
    ],
    [
      { calendar: "solar", month: 5, day: 1, repeat: false, year: 2026 },
      2027,
      null,
    ],
  ] as const)(
    "記念日の基準が %o で対象年が %i のとき、発生日を求めると、%o になる",
    (recurrence, year, expected) => {
      // Given
      const item = createAnniversaryItem(
        { title: "記念日", recurrence, memo: "" },
        { id: anniversary.id, now: new Date("2026-12-19T03:00:00.000Z") },
      );

      // When
      const result = anniversaryOccurrenceInYear(item, year);

      // Then
      expect(result).toEqual(expected);
    },
  );

  test("同じ日に記念日と出来事があるとき、一覧を求めると、記念日・時刻ありの出来事・時刻なしの出来事の順になる", () => {
    // Given
    const data = validData();
    data.items = [
      { ...structuredClone(eventItem), time: null, title: "時刻なし" },
      {
        ...structuredClone(eventItem),
        id: "2b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
        time: "09:00",
        title: "時刻あり",
      },
      {
        ...structuredClone(anniversary),
        recurrence: {
          calendar: "solar",
          month: 12,
          day: 25,
          repeat: true,
        },
      },
    ] as CalendarData["items"];

    // When
    const result = itemsOnDate(data, { year: 2026, month: 12, day: 25 });

    // Then
    expect(result.map((item) => item.title)).toEqual([
      "冒険者の誕生日",
      "時刻あり",
      "時刻なし",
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
