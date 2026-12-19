import {
  etrianToSolar,
  isLeapYear,
  type EtrianDate,
  type EtrianMonth,
  type SolarDate,
} from "./calendar";

export type CalendarItem = {
  id: string;
  title: string;
  date: EtrianDate;
  repeat: boolean;
  memo: string;
};

export type CalendarData = {
  format: "etrian-calendar";
  version: 1;
  exportedAt: string;
  items: CalendarItem[];
};

const TITLE_MAX_LENGTH = 100;
const MEMO_MAX_LENGTH = 2000;
const SOLAR_MONTH_DAYS = [
  31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
] as const;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_TIME_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d):([0-5]\d)(\.\d+)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(
  value: Record<string, unknown>,
  required: readonly string[],
  optional: readonly string[] = [],
): boolean {
  const keys = Object.keys(value);
  return (
    required.every((key) => keys.includes(key)) &&
    keys.every((key) => required.includes(key) || optional.includes(key))
  );
}

function solarMonthDays(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) return 29;
  return SOLAR_MONTH_DAYS[month - 1];
}

function isValidSolarDate(year: number, month: number, day: number): boolean {
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= solarMonthDays(year, month)
  );
}

function isValidDateTimeString(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = DATE_TIME_PATTERN.exec(value);
  if (!match) return false;
  return isValidSolarDate(Number(match[1]), Number(match[2]), Number(match[3]));
}

function parseTitle(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const title = value.trim();
  return title.length >= 1 && title.length <= TITLE_MAX_LENGTH ? title : null;
}

function parseMemo(value: unknown): string | null {
  return typeof value === "string" && value.length <= MEMO_MAX_LENGTH
    ? value
    : null;
}

function parseEtrianDate(value: unknown): EtrianDate | null {
  if (!isRecord(value)) return null;
  if (!hasOnlyKeys(value, ["year", "month", "day"])) return null;
  const { year, month, day } = value;
  const isYearEnd = month === "year-end";
  const isValidMonth =
    isYearEnd ||
    (Number.isInteger(month) &&
      (month as number) >= 1 &&
      (month as number) <= 13);
  const maxDay = isYearEnd ? 1 : 28;
  if (
    !Number.isInteger(year) ||
    !isValidMonth ||
    !Number.isInteger(day) ||
    (day as number) < 1 ||
    (day as number) > maxDay
  ) {
    return null;
  }
  return {
    year: year as number,
    month: month as EtrianMonth,
    day: day as number,
  };
}

function parseItem(value: unknown): CalendarItem | null {
  if (!isRecord(value)) return null;
  if (!hasOnlyKeys(value, ["id", "title", "date", "repeat", "memo"])) {
    return null;
  }
  const { id, repeat } = value;
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    return null;
  }
  const title = parseTitle(value.title);
  const date = parseEtrianDate(value.date);
  const memo = parseMemo(value.memo);
  if (title === null || date === null || typeof repeat !== "boolean") {
    return null;
  }
  if (memo === null) return null;
  return { id, title, date, repeat, memo };
}

/**
 * 空の共通データを作る。
 *
 * @param now - `exportedAt` に入れる時刻。既定は現在時刻
 * @returns 項目が空の共通データ
 */
export function createEmptyCalendarData(now: Date = new Date()): CalendarData {
  return {
    format: "etrian-calendar",
    version: 1,
    exportedAt: now.toISOString(),
    items: [],
  };
}

/**
 * 共通データ形式 (§7.1 共通 JSON) として検証する。§7.2 検証の列挙を
 * 全部確認し、1 件でも外れたら全体を拒否する。タイトルは前後の空白を
 * 除いた値にそろえる。
 *
 * @param value - 検証する値
 * @returns 検証を通った共通データ。通らなければ null
 */
export function parseCalendarData(value: unknown): CalendarData | null {
  if (!isRecord(value)) return null;
  if (!hasOnlyKeys(value, ["format", "version", "exportedAt", "items"])) {
    return null;
  }
  if (
    value.format !== "etrian-calendar" ||
    value.version !== 1 ||
    !isValidDateTimeString(value.exportedAt) ||
    !Array.isArray(value.items)
  ) {
    return null;
  }
  const items: CalendarItem[] = [];
  const ids = new Set<string>();
  for (const rawItem of value.items) {
    const item = parseItem(rawItem);
    if (!item || ids.has(item.id.toLowerCase())) return null;
    ids.add(item.id.toLowerCase());
    items.push(item);
  }
  return {
    format: "etrian-calendar",
    version: 1,
    exportedAt: value.exportedAt,
    items,
  };
}

/**
 * JSON 文字列を共通データ形式として読み込む。
 *
 * @param text - 読み込む JSON 文字列
 * @returns 検証を通った共通データ。JSON として壊れている場合や検証を
 * 通らない場合は null
 */
export function parseCalendarDataJson(text: string): CalendarData | null {
  try {
    return parseCalendarData(JSON.parse(text) as unknown);
  } catch {
    return null;
  }
}

/**
 * 共通データを JSON 文字列にする。`exportedAt` はファイル生成時刻として
 * 渡された時刻で作り直す。
 *
 * @param data - 文字列にする共通データ
 * @param exportedAt - 生成時刻。既定は現在時刻
 * @returns JSON 文字列
 * @throws {@link RangeError} 共通データ形式として不正な場合
 */
export function serializeCalendarData(
  data: CalendarData,
  exportedAt: Date = new Date(),
): string {
  const parsed = parseCalendarData({
    ...data,
    exportedAt: exportedAt.toISOString(),
  });
  if (!parsed) {
    throw new RangeError("共通データ形式として不正なデータ");
  }
  return JSON.stringify(parsed);
}

export type CreateItemOptions = {
  id?: string;
};

/**
 * 項目 (§5 項目) を作る。タイトルは前後の空白を除いて保存する形にし、
 * メモは入力どおりにする。繰り返す項目の日付の年は結成年として残る。
 *
 * @param input - タイトル、世界樹歴の日付、繰り返すかどうか、メモ
 * @param options - id の指定。既定は UUID 生成
 * @returns 作成した項目
 * @throws {@link RangeError} 入力が上限や日付の範囲を外れる場合
 */
export function createCalendarItem(
  input: Pick<CalendarItem, "title" | "date" | "repeat" | "memo">,
  options: CreateItemOptions = {},
): CalendarItem {
  const candidate = {
    ...input,
    id: options.id ?? crypto.randomUUID(),
  };
  const parsed = parseItem(candidate);
  if (!parsed) {
    throw new RangeError("項目の入力が不正");
  }
  return parsed;
}

function withItems(data: CalendarData, items: CalendarItem[]): CalendarData {
  const parsed = parseCalendarData({ ...data, items });
  if (!parsed) {
    throw new RangeError("共通データ形式として不正なデータ");
  }
  return parsed;
}

/**
 * 共通データへ項目を追加した新しいデータを返す。元のデータは変えない。
 *
 * @param data - 追加先の共通データ
 * @param item - 追加する項目
 * @returns 追加後の共通データ
 * @throws {@link RangeError} id が重複する場合や項目が不正な場合
 */
export function addCalendarItem(
  data: CalendarData,
  item: CalendarItem,
): CalendarData {
  return withItems(data, [...data.items, item]);
}

/**
 * 共通データの項目を置き換えた新しいデータを返す。元のデータは変えない。
 *
 * @param data - 置き換え先の共通データ
 * @param item - 置き換える項目。id で対象を特定する
 * @returns 置き換え後の共通データ
 * @throws {@link RangeError} 対象が無い場合や項目が不正な場合
 */
export function replaceCalendarItem(
  data: CalendarData,
  item: CalendarItem,
): CalendarData {
  const exists = data.items.some((entry) => entry.id === item.id);
  if (!exists) {
    throw new RangeError(`対象の項目が無い: ${item.id}`);
  }
  return withItems(
    data,
    data.items.map((entry) => (entry.id === item.id ? item : entry)),
  );
}

/**
 * 共通データから項目を除いた新しいデータを返す。元のデータは変えない。
 *
 * @param data - 削除先の共通データ
 * @param id - 除く項目の id
 * @returns 削除後の共通データ
 * @throws {@link RangeError} 対象が無い場合
 */
export function removeCalendarItem(
  data: CalendarData,
  id: string,
): CalendarData {
  if (!data.items.some((entry) => entry.id === id)) {
    throw new RangeError(`対象の項目が無い: ${id}`);
  }
  return withItems(
    data,
    data.items.filter((entry) => entry.id !== id),
  );
}

/**
 * 項目 (§5 項目) が指定年に表示される太陽暦の日付を求める。天牛ノ月 3 日
 * は閏年でも 2 月 28 日だけ、鬼乎ノ日は 12 月 31 日になる。
 *
 * @param item - 対象の項目
 * @param year - 発生日を求める年
 * @returns 表示される太陽暦の日付。繰り返さない項目で年が違う場合と、
 * 繰り返す項目で結成年より前の場合は null
 * @throws {@link RangeError} 年が整数でない場合
 */
export function itemOccurrenceInYear(
  item: CalendarItem,
  year: number,
): SolarDate | null {
  if (!Number.isInteger(year)) {
    throw new RangeError(`不正な年: ${year}`);
  }
  if (!item.repeat && item.date.year !== year) return null;
  if (item.repeat && year < item.date.year) return null;
  return etrianToSolar({ ...item.date, year });
}

/**
 * 指定日に表示する項目を §6 一覧とセルの表示の並び順 (繰り返す項目、
 * 繰り返さない項目の登録順) で返す。
 *
 * @param data - 対象の共通データ
 * @param date - 表示する太陽暦の日付
 * @returns その日の項目
 */
export function itemsOnDate(
  data: CalendarData,
  date: SolarDate,
): CalendarItem[] {
  const onDate = data.items.filter((item) => {
    const occurrence = itemOccurrenceInYear(item, date.year);
    return (
      occurrence !== null &&
      occurrence.month === date.month &&
      occurrence.day === date.day
    );
  });
  return [
    ...onDate.filter((item) => item.repeat),
    ...onDate.filter((item) => !item.repeat),
  ];
}

export type ExportFile = {
  fileName: string;
  content: string;
  exportedAt: string;
  itemCount: number;
};

/**
 * エクスポート用ファイル (§9 エクスポート/インポート) を作る。
 * `exportedAt` は生成時刻で作り直し、ファイル名は生成日のローカル日付で
 * `etrian-calendar-YYYYMMDD.json` の形にする。
 *
 * @param data - エクスポートする共通データ
 * @param now - 生成時刻。既定は現在時刻
 * @returns ファイル名と内容、書き出し日時、件数
 * @throws {@link RangeError} 共通データ形式として不正な場合
 */
export function createExportFile(
  data: CalendarData,
  now: Date = new Date(),
): ExportFile {
  const content = serializeCalendarData(data, now);
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
    2,
    "0",
  )}${String(now.getDate()).padStart(2, "0")}`;
  return {
    fileName: `etrian-calendar-${datePart}.json`,
    content,
    exportedAt: now.toISOString(),
    itemCount: data.items.length,
  };
}

export type ImportInspection =
  | {
      isValid: true;
      data: CalendarData;
      currentItemCount: number;
      fileItemCount: number;
      exportedAt: string;
    }
  | { isValid: false; currentItemCount: number };

/**
 * インポート前にファイルを確認する (§9 エクスポート/インポート)。
 * 確認画面へ出す現在の件数とファイルの件数、書き出し日時を返す。
 *
 * @param text - ファイルの内容
 * @param currentItemCount - 現在のデータの件数
 * @returns 検証結果と確認用の情報
 */
export function inspectImportFile(
  text: string,
  currentItemCount: number,
): ImportInspection {
  const data = parseCalendarDataJson(text);
  if (!data) return { isValid: false, currentItemCount };
  return {
    isValid: true,
    data,
    currentItemCount,
    fileItemCount: data.items.length,
    exportedAt: data.exportedAt,
  };
}
