import {
  etrianMonthColorClass,
  etrianMonthHoverBackgroundClass,
  etrianMonthName,
  etrianToSolar,
  formatEtrianDate,
  isLeapYear,
  solarToEtrian,
  type CalendarBasis,
  type EtrianMonth,
  type SolarDate,
} from "@/lib/calendar";

export type CalendarCell = {
  key: string;
  primaryLabel: string;
  primaryColorClass?: string;
  secondaryLabel: string;
  // 対応日を 2 行で見せる場合の行。読み上げは secondaryLabel の 1 行で保つ
  secondaryLines: readonly string[];
  secondaryColorClass?: string;
  // ホバー地はその日が属する世界樹歴の月の薄い月色
  hoverBackgroundClass: string;
  solarDate: SolarDate;
  // 前後の月の日は薄く表示し、今日の強調も付けない
  isAdjacentMonth?: boolean;
};

// 前後の月のセルは薄く表示する。鬼乎ノ日だけ薄い赤系にする
const ADJACENT_CLASS = "text-muted-foreground/50";
const ADJACENT_YEAR_END_CLASS = "text-[#A8436F]/40";

/**
 * 端末の日時から太陽暦の日付を取り出す。
 *
 * @param date - 端末の日時
 * @returns 太陽暦の日付
 */
export function toSolarDate(date: Date): SolarDate {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

// 年が 0〜99 のとき 1900 年代として扱われないよう、年を設定し直す。
// 夏時間の切り替えで日付がずれないよう、正午で作る
function localNoon(year: number, monthIndex: number, day: number): Date {
  const date = new Date(2000, 0, 1, 12);
  date.setFullYear(year, monthIndex, day);
  return date;
}

function formatSolarDate(date: SolarDate): string {
  return `${date.month} 月 ${date.day} 日`;
}

function solarDateLines(date: SolarDate): string[] {
  return [`${date.month} 月`, `${date.day} 日`];
}

/**
 * 太陽暦基準のセルを作る。
 *
 * - 各セルに対応する世界樹歴を添える。
 *
 * @param year - 表示する年
 * @param month - 表示する月 (1〜12)
 * @returns セルの並び
 */
function solarBasisCells(year: number, month: number): CalendarCell[] {
  const daysInMonth = localNoon(year, month, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, index) => {
    const solarDate = { year, month, day: index + 1 };
    const etrianDate = solarToEtrian(solarDate);
    return {
      key: `solar-${solarDate.day}`,
      primaryLabel: String(solarDate.day),
      primaryColorClass:
        etrianDate.month === "year-end"
          ? etrianMonthColorClass(etrianDate.month)
          : undefined,
      // 鬼乎ノ日は 1 日しかないため「1 日」は付けない
      secondaryLabel:
        etrianDate.month === "year-end"
          ? etrianMonthName(etrianDate.month)
          : formatEtrianDate(etrianDate),
      secondaryLines:
        etrianDate.month === "year-end"
          ? [etrianMonthName(etrianDate.month)]
          : [etrianMonthName(etrianDate.month), `${etrianDate.day} 日`],
      secondaryColorClass: etrianMonthColorClass(etrianDate.month),
      hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianDate.month),
      solarDate,
    };
  });
}

/**
 * 世界樹歴基準のセルを作る。
 *
 * - 各セルに対応する太陽暦を添える。
 * - 閏年の天牛ノ月 3 日は、2 月 28 日と 29 日で 2 セル並べる。
 * - 鬼乎ノ日は 14 ページ目として、主役 1 セルだけを置く。
 * - 前後の怒猪ノ月と皇帝ノ月は、薄表示で埋める。
 *
 * @param year - 表示する年
 * @param month - 表示する月 (1〜13 または `"year-end"`)
 * @returns セルの並び
 */
function etrianBasisCells(year: number, month: EtrianMonth): CalendarCell[] {
  if (month === "year-end") {
    const solarDate = etrianToSolar({ year, month: "year-end", day: 1 });
    return [
      {
        key: "etrian-year-end",
        primaryLabel: etrianMonthName("year-end"),
        primaryColorClass: etrianMonthColorClass("year-end"),
        secondaryLabel: formatSolarDate(solarDate),
        secondaryLines: solarDateLines(solarDate),
        secondaryColorClass: etrianMonthColorClass("year-end"),
        hoverBackgroundClass: etrianMonthHoverBackgroundClass("year-end"),
        solarDate,
      },
    ];
  }
  const etrianMonth = month;
  const cells: CalendarCell[] = [];
  for (let day = 1; day <= 28; day += 1) {
    const solarDate = etrianToSolar({ year, month: etrianMonth, day });
    cells.push({
      key: `etrian-${day}`,
      primaryLabel: String(day),
      primaryColorClass: etrianMonthColorClass(etrianMonth),
      secondaryLabel: formatSolarDate(solarDate),
      secondaryLines: solarDateLines(solarDate),
      hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianMonth),
      solarDate,
    });
    if (month === 3 && day === 3 && isLeapYear(year)) {
      const secondSolarDate = etrianToSolar(
        { year, month: etrianMonth, day },
        "second",
      );
      cells.push({
        key: "etrian-3-second",
        primaryLabel: String(day),
        primaryColorClass: etrianMonthColorClass(etrianMonth),
        secondaryLabel: formatSolarDate(secondSolarDate),
        secondaryLines: solarDateLines(secondSolarDate),
        hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianMonth),
        solarDate: secondSolarDate,
      });
    }
  }
  return cells;
}

function addSolarDays(date: SolarDate, delta: number): SolarDate {
  return toSolarDate(localNoon(date.year, date.month - 1, date.day + delta));
}

/**
 * 前後の月のセルを作る。
 *
 * - 当月の前後の空きを埋めて、常に 6 週分にする。
 * - 主の日付と対応日を薄く表示する。
 * - 太陽暦の日付の連続で作るため、鬼乎ノ日や閏年も暦変換どおりに並ぶ。
 *
 * @param anchorDate - 当月の端の日 (前月側は初日、翌月側は末日)
 * @param count - 作るセル数
 * @param direction - 前月側か翌月側か
 * @param basis - 表示基準
 * @returns セルの並び
 */
function adjacentCells(
  anchorDate: SolarDate,
  count: number,
  direction: "previous" | "next",
  basis: CalendarBasis,
): CalendarCell[] {
  const label = direction === "previous" ? "前月" : "翌月";
  return Array.from({ length: count }, (_, index) => {
    const offset = direction === "previous" ? index - count : index + 1;
    const solarDate = addSolarDays(anchorDate, offset);
    const etrianDate = solarToEtrian(solarDate);
    const isYearEnd = etrianDate.month === "year-end";
    if (basis === "solar") {
      return {
        key: `${direction}-${solarDate.year}-${solarDate.month}-${solarDate.day}`,
        primaryLabel: String(solarDate.day),
        primaryColorClass: isYearEnd ? ADJACENT_YEAR_END_CLASS : ADJACENT_CLASS,
        secondaryLabel: isYearEnd
          ? `${label} ${etrianMonthName(etrianDate.month)}`
          : `${label} ${formatEtrianDate(etrianDate)}`,
        secondaryLines: isYearEnd
          ? [etrianMonthName(etrianDate.month)]
          : [etrianMonthName(etrianDate.month), `${etrianDate.day} 日`],
        secondaryColorClass: isYearEnd
          ? ADJACENT_YEAR_END_CLASS
          : ADJACENT_CLASS,
        hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianDate.month),
        solarDate,
        isAdjacentMonth: true,
      };
    }
    return {
      key: `${direction}-${solarDate.year}-${solarDate.month}-${solarDate.day}`,
      primaryLabel: isYearEnd
        ? etrianMonthName("year-end")
        : String(etrianDate.day),
      primaryColorClass: isYearEnd ? ADJACENT_YEAR_END_CLASS : ADJACENT_CLASS,
      secondaryLabel: `${label} ${formatSolarDate(solarDate)}`,
      secondaryLines: solarDateLines(solarDate),
      secondaryColorClass: ADJACENT_CLASS,
      hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianDate.month),
      solarDate,
      isAdjacentMonth: true,
    };
  });
}

/**
 * 1 か月分のセルを作る。
 *
 * - 週数で高さが変わらないよう、常に 6 週分を前後の月の日で埋める。
 *
 * @param year - 表示する年
 * @param month - 表示する月
 * @param basis - 表示基準
 * @returns 42 セルの並び
 */
export function monthCells(
  year: number,
  month: number | "year-end",
  basis: CalendarBasis,
): CalendarCell[] {
  const cells =
    basis === "solar"
      ? solarBasisCells(year, month as number)
      : etrianBasisCells(year, month as EtrianMonth);
  const firstCellDate = cells[0].solarDate;
  const firstWeekday = localNoon(
    firstCellDate.year,
    firstCellDate.month - 1,
    firstCellDate.day,
  ).getDay();
  return [
    ...adjacentCells(firstCellDate, firstWeekday, "previous", basis),
    ...cells,
    ...adjacentCells(
      cells[cells.length - 1].solarDate,
      42 - firstWeekday - cells.length,
      "next",
      basis,
    ),
  ];
}
