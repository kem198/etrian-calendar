export type SolarDate = {
  year: number;
  month: number;
  day: number;
};

export type EtrianMonth =
  1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | "year-end";

export type EtrianDate = {
  year: number;
  month: EtrianMonth;
  day: number;
};

export type CalendarBasis = "solar" | "etrian";

const ETRIAN_MONTHS = [
  { month: 1, name: "皇帝ノ月", colorClass: "text-cyan-700" },
  { month: 2, name: "笛鼠ノ月", colorClass: "text-pink-500" },
  { month: 3, name: "天牛ノ月", colorClass: "text-pink-500" },
  { month: 4, name: "王虎ノ月", colorClass: "text-pink-500" },
  { month: 5, name: "素兎ノ月", colorClass: "text-green-700" },
  { month: 6, name: "虹竜ノ月", colorClass: "text-green-700" },
  { month: 7, name: "白蛇ノ月", colorClass: "text-green-700" },
  { month: 8, name: "風馬ノ月", colorClass: "text-amber-700" },
  { month: 9, name: "金羊ノ月", colorClass: "text-amber-700" },
  { month: 10, name: "飛猴ノ月", colorClass: "text-amber-700" },
  { month: 11, name: "火鳥ノ月", colorClass: "text-slate-600" },
  { month: 12, name: "戌神ノ月", colorClass: "text-slate-600" },
  { month: 13, name: "怒猪ノ月", colorClass: "text-slate-600" },
  { month: "year-end", name: "鬼乎ノ日", colorClass: "text-gray-950" },
] as const satisfies readonly {
  month: EtrianMonth;
  name: string;
  colorClass: string;
}[];

const SOLAR_MONTH_DAYS = [
  31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
] as const;

/**
 * 閏年かどうかを判定する。
 *
 * @param year - 判定する年
 * @returns 閏年なら true
 */
export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function solarMonthDays(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) return 29;
  return SOLAR_MONTH_DAYS[month - 1];
}

/**
 * 太陽暦の日付として妥当か検証する。
 *
 * @param date - 検証する日付
 * @param date.year - 年
 * @param date.month - 月 (1〜12)
 * @param date.day - 日
 * @throws {@link RangeError} 年・月・日が整数でない、または存在しない日付の場合
 */
function assertSolarDate({ year, month, day }: SolarDate): void {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > solarMonthDays(year, month)
  ) {
    throw new RangeError(`不正な太陽暦の日付: ${year}-${month}-${day}`);
  }
}

/**
 * 世界樹歴の日付として妥当か検証する。
 *
 * @param date - 検証する日付
 * @param date.year - 年
 * @param date.month - 月 (1〜13 または `"year-end"`)
 * @param date.day - 日
 * @throws {@link RangeError} 月が 1〜13 でも `"year-end"` でもない、または日が範囲外の場合
 */
function assertEtrianDate({ year, month, day }: EtrianDate): void {
  const isValidMonth =
    month === "year-end" ||
    (Number.isInteger(month) && month >= 1 && month <= 13);
  const maxDay = month === "year-end" ? 1 : 28;
  if (
    !isValidMonth ||
    !Number.isInteger(year) ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > maxDay
  ) {
    throw new RangeError(`不正な世界樹歴の日付: ${year}-${month}-${day}`);
  }
}

/**
 * 調整後の年内通算日 (1 始まり) を返す。閏年の 2 月 29 日は
 * 2 月 28 日と同じ通算日として扱い、3 月以降は 1 日繰り上げる。
 *
 * @param date - 太陽暦の日付 (検証済みであること)
 * @param date.year - 年
 * @param date.month - 月
 * @param date.day - 日
 * @returns 1〜365 の通算日
 */
function adjustedDayOfYear({ year, month, day }: SolarDate): number {
  let total = day;
  for (let m = 1; m < month; m += 1) {
    total += solarMonthDays(year, m);
  }
  if (isLeapYear(year) && (month > 2 || (month === 2 && day === 29)))
    total -= 1;
  return total;
}

/**
 * 調整後の年内通算日を太陽暦の日付へ戻す。閏年は 3 月以降が 1 日ずれる。
 *
 * @param year - 年
 * @param adjustedDay - 調整後の通算日 (1〜365)
 * @returns 対応する太陽暦の日付
 * @throws {@link RangeError} 通算日が範囲外の場合
 */
function solarDateFromAdjustedDayOfYear(
  year: number,
  adjustedDay: number,
): SolarDate {
  // 調整後の通算日を実日付へ戻す。閏年は 3 月以降が 1 日ずれる。
  let remaining = adjustedDay + (isLeapYear(year) && adjustedDay >= 60 ? 1 : 0);
  for (let month = 1; month <= 12; month += 1) {
    const days = solarMonthDays(year, month);
    if (remaining <= days) return { year, month, day: remaining };
    remaining -= days;
  }
  throw new RangeError(`不正な年内通算日: ${year}-${adjustedDay}`);
}

/**
 * 太陽暦から世界樹歴へ変換する。1 月 1 日が皇帝ノ月 1 日、
 * 12 月 31 日が鬼乎ノ日 1 日に対応する。
 *
 * @param solar - 変換する太陽暦の日付
 * @returns 対応する世界樹歴の日付
 * @throws {@link RangeError} 存在しない日付の場合
 */
export function solarToEtrian(solar: SolarDate): EtrianDate {
  assertSolarDate(solar);
  const adjustedDay = adjustedDayOfYear(solar);
  if (adjustedDay === 365)
    return { year: solar.year, month: "year-end", day: 1 };
  return {
    year: solar.year,
    month: (Math.floor((adjustedDay - 1) / 28) + 1) as EtrianMonth,
    day: ((adjustedDay - 1) % 28) + 1,
  };
}

/**
 * 世界樹歴から太陽暦へ変換する。閏年の天牛ノ月 3 日は 2 月 28 日と
 * 29 日の両方に対応するため、2 つ目のセルを指す場合は
 * occurrence に `"second"` を渡す。
 *
 * @param etrian - 変換する世界樹歴の日付
 * @param occurrence - 閏年の天牛ノ月 3 日でどちらのセルを指すか。既定は `"first"` (2 月 28 日)
 * @returns 対応する太陽暦の日付
 * @throws {@link RangeError} 存在しない日付の場合、または `"second"` が閏年の天牛ノ月 3 日以外に指定された場合
 */
export function etrianToSolar(
  etrian: EtrianDate,
  occurrence: "first" | "second" = "first",
): SolarDate {
  assertEtrianDate(etrian);
  if (occurrence === "second") {
    if (!(etrian.month === 3 && etrian.day === 3 && isLeapYear(etrian.year))) {
      throw new RangeError("2 つ目のセルが存在するのは閏年の天牛ノ月 3 日だけ");
    }
    return { year: etrian.year, month: 2, day: 29 };
  }
  const adjustedDay =
    etrian.month === "year-end" ? 365 : (etrian.month - 1) * 28 + etrian.day;
  return solarDateFromAdjustedDayOfYear(etrian.year, adjustedDay);
}

/**
 * 世界樹歴の月の定義を返す。型の範囲外の月は、他の検証関数と
 * そろえて RangeError で知らせる。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns 月の定義
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
function etrianMonthEntry(month: EtrianMonth) {
  const entry = ETRIAN_MONTHS.find((item) => item.month === month);
  if (!entry) {
    throw new RangeError(`不正な世界樹歴の月: ${month}`);
  }
  return entry;
}

/**
 * 世界樹歴の月の名前を返す。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns 月名。鬼乎ノ日は「鬼乎ノ日」
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
export function etrianMonthName(month: EtrianMonth): string {
  return etrianMonthEntry(month).name;
}

/**
 * 世界樹歴の月の文字色クラスを返す。
 *
 * @param month - 月 (1〜13 または `"year-end"`)
 * @returns Tailwind の文字色クラス名
 * @throws {@link RangeError} 型の範囲外の月を渡した場合
 */
export function etrianMonthColorClass(month: EtrianMonth): string {
  return etrianMonthEntry(month).colorClass;
}

/**
 * 世界樹歴の日付を表示用文字列にする。
 *
 * @param etrian - 整形する日付
 * @returns 「怒猪ノ月 17 日」のような文字列
 * @throws {@link RangeError} 存在しない日付の場合
 */
export function formatEtrianDate(etrian: EtrianDate): string {
  assertEtrianDate(etrian);
  return `${etrianMonthName(etrian.month)} ${etrian.day} 日`;
}

/**
 * 基準日を含む表示月を返す。鬼乎ノ日は独立した月ページにせず
 * 怒猪ノ月 (13) のページに置くため、12 月 31 日も 13 を返す。
 * 基準を切り替えても基準日自体は変えないので、往復してもずれない。
 *
 * @param anchor - 基準日 (太陽暦)
 * @param basis - 表示基準
 * @returns 表示する年と月。月は太陽暦基準で 1〜12、世界樹歴基準で 1〜13
 * @throws {@link RangeError} 基準日が存在しない日付の場合
 */
export function displayMonthForAnchor(
  anchor: SolarDate,
  basis: CalendarBasis,
): { year: number; month: number } {
  assertSolarDate(anchor);
  if (basis === "solar") return { year: anchor.year, month: anchor.month };
  const etrian = solarToEtrian(anchor);
  return {
    year: etrian.year,
    month: etrian.month === "year-end" ? 13 : etrian.month,
  };
}

/**
 * 月送り後の基準日を返す。移動先の月の初日を基準日にする。
 *
 * @param anchor - 現在の基準日 (太陽暦)
 * @param basis - 表示基準
 * @param delta - 送る月数 (整数)。負数で前月方向
 * @returns 移動先の月の初日 (太陽暦)
 * @throws {@link RangeError} 基準日が存在しない日付、または delta が整数でない場合
 */
export function moveAnchorByMonth(
  anchor: SolarDate,
  basis: CalendarBasis,
  delta: number,
): SolarDate {
  if (!Number.isInteger(delta)) {
    throw new RangeError(`不正な月送り数: ${delta}`);
  }
  const current = displayMonthForAnchor(anchor, basis);
  const monthCount = basis === "solar" ? 12 : 13;
  const index = current.year * monthCount + (current.month - 1) + delta;
  const year = Math.floor(index / monthCount);
  const month = index - year * monthCount + 1;
  if (basis === "solar") return { year, month, day: 1 };
  return etrianToSolar({ year, month: month as EtrianMonth, day: 1 });
}

/**
 * カレンダーセルの小さい対応日ラベルを返す。月のテキストは、その月が
 * 最初に登場するセルと月が切り替わるセルだけに付け、それ以外は日の
 * 数字のみ。閏年の天牛ノ月 3 日が 2 セル並んでも月名は繰り返さない。
 *
 * @param dates - セルの並び順の世界樹歴の日付
 * @returns 各セルに対応するラベル文字列
 * @throws {@link RangeError} 存在しない日付を含む場合
 */
export function correspondingDateLabels(
  dates: readonly EtrianDate[],
): string[] {
  return dates.map((date, index) => {
    assertEtrianDate(date);
    const previous = dates[index - 1];
    const isFirstAppearance =
      previous === undefined ||
      previous.year !== date.year ||
      previous.month !== date.month;
    return isFirstAppearance ? formatEtrianDate(date) : String(date.day);
  });
}

/** 月カレンダーの 1 セル。太陽暦と世界樹歴の両方の日付を持つ。 */
export type CalendarMonthCell = {
  solar: SolarDate;
  etrian: EtrianDate;
};

/**
 * 基準日を含む表示月のセルを並び順に返す。世界樹歴基準では閏年の
 * 天牛ノ月 3 日を 2 セル並べ、怒猪ノ月の末尾に鬼乎ノ日を置く
 * (§4.4 閏年と年末日の配置)。
 *
 * @param anchor - 基準日 (太陽暦)
 * @param basis - 表示基準
 * @returns 表示月のセル
 * @throws {@link RangeError} 基準日が存在しない日付の場合
 */
export function calendarMonthCells(
  anchor: SolarDate,
  basis: CalendarBasis,
): CalendarMonthCell[] {
  const { year, month } = displayMonthForAnchor(anchor, basis);
  if (basis === "solar") {
    return Array.from({ length: solarMonthDays(year, month) }, (_, index) => {
      const solar = { year, month, day: index + 1 };
      return { solar, etrian: solarToEtrian(solar) };
    });
  }
  const cells: CalendarMonthCell[] = [];
  for (let day = 1; day <= 28; day += 1) {
    const etrian = { year, month: month as EtrianMonth, day };
    cells.push({ solar: etrianToSolar(etrian), etrian });
    if (month === 3 && day === 3 && isLeapYear(year)) {
      cells.push({ solar: etrianToSolar(etrian, "second"), etrian });
    }
  }
  if (month === 13) {
    const etrian = { year, month: "year-end" as const, day: 1 };
    cells.push({ solar: etrianToSolar(etrian), etrian });
  }
  return cells;
}

/**
 * 世界樹歴基準セルの小さい太陽暦対応日ラベルを返す。月のテキストは、
 * その月が最初に登場するセルと月が切り替わるセルだけに付け、それ以外は
 * 日の数字のみ (§4.3 セルの対応日表示)。書式は表示の細部として
 * コードとテストを正本とし、仕様書には書かない。
 *
 * @param dates - セルの並び順の太陽暦の日付
 * @returns 各セルに対応するラベル文字列
 * @throws {@link RangeError} 存在しない日付を含む場合
 */
export function correspondingSolarDateLabels(
  dates: readonly SolarDate[],
): string[] {
  return dates.map((date, index) => {
    assertSolarDate(date);
    const previous = dates[index - 1];
    const isFirstAppearance =
      previous === undefined ||
      previous.year !== date.year ||
      previous.month !== date.month;
    return isFirstAppearance
      ? `${date.month} 月 ${date.day} 日`
      : String(date.day);
  });
}
