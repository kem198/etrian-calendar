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

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function solarMonthDays(year: number, month: number): number {
  if (month === 2 && isLeapYear(year)) return 29;
  return SOLAR_MONTH_DAYS[month - 1];
}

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

/** 年内通算日 (1 始まり)。閏年の 2 月 29 日は 2 月 28 日と同じ通算日として扱う。 */
function adjustedDayOfYear({ year, month, day }: SolarDate): number {
  let total = day;
  for (let m = 1; m < month; m += 1) {
    total += solarMonthDays(year, m);
  }
  if (isLeapYear(year) && (month > 2 || (month === 2 && day === 29)))
    total -= 1;
  return total;
}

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
 * 世界樹歴から太陽暦へ変換する。
 * 閏年の天牛ノ月 3 日は 2 月 28 日と 29 日の両方に対応するため、
 * 2 つ目のセルを指す場合は occurrence に "second" を渡す。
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

export function etrianMonthName(month: EtrianMonth): string {
  return ETRIAN_MONTHS.find((entry) => entry.month === month)!.name;
}

export function etrianMonthColorClass(month: EtrianMonth): string {
  return ETRIAN_MONTHS.find((entry) => entry.month === month)!.colorClass;
}

export function formatEtrianDate(etrian: EtrianDate): string {
  assertEtrianDate(etrian);
  return `${etrianMonthName(etrian.month)} ${etrian.day} 日`;
}

/**
 * 基準日を含む表示月を返す。鬼乎ノ日は独立した月ページにせず
 * 怒猪ノ月 (13) のページに置くため、12 月 31 日も 13 を返す。
 * 基準を切り替えても基準日自体は変えないので、往復してもずれない。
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

/** 月送り後の基準日。移動先の月の初日を基準日にする。 */
export function moveAnchorByMonth(
  anchor: SolarDate,
  basis: CalendarBasis,
  delta: number,
): SolarDate {
  const current = displayMonthForAnchor(anchor, basis);
  const monthCount = basis === "solar" ? 12 : 13;
  const index = current.year * monthCount + (current.month - 1) + delta;
  const year = Math.floor(index / monthCount);
  const month = index - year * monthCount + 1;
  if (basis === "solar") return { year, month, day: 1 };
  return etrianToSolar({ year, month: month as EtrianMonth, day: 1 });
}

/**
 * カレンダーセルの小さい対応日ラベル。月のテキストは、その月が最初に
 * 登場するセルと月が切り替わるセルだけに付け、それ以外は日の数字のみ。
 * 閏年の天牛ノ月 3 日が 2 セル並んでも月名は繰り返さない。
 */
export function correspondingDateLabels(
  dates: readonly EtrianDate[],
): string[] {
  return dates.map((date, index) => {
    const previous = dates[index - 1];
    const isFirstAppearance =
      previous === undefined ||
      previous.year !== date.year ||
      previous.month !== date.month;
    return isFirstAppearance ? formatEtrianDate(date) : String(date.day);
  });
}
