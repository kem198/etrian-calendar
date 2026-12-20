"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from "react";
import { EtrianMonthName } from "@/components/etrian-month-name";
import { Button } from "@/components/ui/button";
import {
  displayMonthForAnchor,
  etrianMonthColorClass,
  etrianMonthHoverBackgroundClass,
  etrianMonthName,
  etrianToSolar,
  formatEtrianDate,
  isLeapYear,
  moveAnchorByMonth,
  solarToEtrian,
  type CalendarBasis,
  type EtrianMonth,
  type SolarDate,
} from "@/lib/calendar";
import { loadCalendarBasis, saveCalendarBasis } from "@/lib/storage";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

type CalendarCell = {
  key: string;
  primaryLabel: string;
  primaryColorClass?: string;
  secondaryLabel: string;
  // 対応日を 2 行で見せる場合の行。読み上げは secondaryLabel の 1 行で保つ
  secondaryLines?: readonly [string, string];
  secondaryColorClass?: string;
  // ホバー地はその日が属する世界樹歴の月の薄い月色
  hoverBackgroundClass: string;
  solarDate: SolarDate;
  // 前後の月の日は薄く表示し、今日の強調も付けない
  isAdjacentMonth?: boolean;
  adjacentLabel?: string;
  // 無限スクロールの月の変わり目。1 日のセルに月名を小さく添える
  monthMarkerLabel?: string;
  monthMarkerMonth?: EtrianMonth;
};

function toSolarDate(date: Date): SolarDate {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

function formatSolarDate(date: SolarDate): string {
  return `${date.month} 月 ${date.day} 日`;
}

/**
 * 太陽暦基準のセルを作る。各セルに対応する世界樹歴を添える。
 *
 * @param year - 表示する年
 * @param month - 表示する月 (1〜12)
 * @returns セルの並び
 */
function solarBasisCells(year: number, month: number): CalendarCell[] {
  const daysInMonth = new Date(year, month, 0).getDate();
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
      secondaryLabel: formatEtrianDate(etrianDate),
      secondaryLines: [
        etrianMonthName(etrianDate.month),
        `${etrianDate.day} 日`,
      ],
      secondaryColorClass: etrianMonthColorClass(etrianDate.month),
      hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianDate.month),
      solarDate,
    };
  });
}

/**
 * 世界樹歴基準のセルを作る。各セルに対応する太陽暦を添える。
 * 閏年の天牛ノ月 3 日は 2 月 28 日と 29 日で 2 セル並べ、
 * 鬼乎ノ日は怒猪ノ月 28 日の次のセルに置く。
 *
 * @param year - 表示する年
 * @param month - 表示する月 (1〜13)
 * @returns セルの並び
 */
function etrianBasisCells(year: number, month: number): CalendarCell[] {
  const etrianMonth = month as EtrianMonth;
  const cells: CalendarCell[] = [];
  for (let day = 1; day <= 28; day += 1) {
    const solarDate = etrianToSolar({ year, month: etrianMonth, day });
    cells.push({
      key: `etrian-${day}`,
      primaryLabel: String(day),
      secondaryLabel: formatSolarDate(solarDate),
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
        secondaryLabel: formatSolarDate(secondSolarDate),
        hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianMonth),
        solarDate: secondSolarDate,
      });
    }
  }
  if (month === 13) {
    const solarDate = etrianToSolar({ year, month: "year-end", day: 1 });
    cells.push({
      key: "etrian-year-end",
      primaryLabel: etrianMonthName("year-end"),
      primaryColorClass: etrianMonthColorClass("year-end"),
      secondaryLabel: formatSolarDate(solarDate),
      secondaryColorClass: etrianMonthColorClass("year-end"),
      hoverBackgroundClass: etrianMonthHoverBackgroundClass("year-end"),
      solarDate,
    });
  }
  return cells;
}

function addSolarDays(date: SolarDate, delta: number): SolarDate {
  return toSolarDate(new Date(date.year, date.month - 1, date.day + delta));
}

/**
 * 前後の月のセルを作る。当月の前後の空きを埋めて常に 6 週分にし、
 * 主の日付と対応日を薄く表示する。太陽暦の日付の連続で作るため、
 * 鬼乎ノ日や閏年も暦変換どおりに並ぶ。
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
        primaryColorClass: isYearEnd
          ? "text-[#E30D73]/40"
          : "text-muted-foreground/50",
        secondaryLabel: `${label} ${formatEtrianDate(etrianDate)}`,
        secondaryLines: [
          etrianMonthName(etrianDate.month),
          `${etrianDate.day} 日`,
        ],
        secondaryColorClass: isYearEnd
          ? "text-[#E30D73]/40"
          : "text-muted-foreground/50",
        hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianDate.month),
        solarDate,
        isAdjacentMonth: true,
        adjacentLabel: label,
      };
    }
    return {
      key: `${direction}-${solarDate.year}-${solarDate.month}-${solarDate.day}`,
      primaryLabel: isYearEnd
        ? etrianMonthName("year-end")
        : String(etrianDate.day),
      primaryColorClass: isYearEnd
        ? "text-[#E30D73]/40"
        : "text-muted-foreground/50",
      secondaryLabel: `${label} ${formatSolarDate(solarDate)}`,
      secondaryColorClass: "text-muted-foreground/50",
      hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianDate.month),
      solarDate,
      isAdjacentMonth: true,
      adjacentLabel: label,
    };
  });
}

function monthStartSolarDate(
  anchor: SolarDate,
  basis: CalendarBasis,
  offset: number,
): SolarDate {
  const target = displayMonthForAnchor(
    moveAnchorByMonth(anchor, basis, offset),
    basis,
  );
  if (basis === "solar") {
    return { year: target.year, month: target.month, day: 1 };
  }
  return etrianToSolar({
    year: target.year,
    month: target.month as EtrianMonth,
    day: 1,
  });
}

function monthEndSolarDate(
  anchor: SolarDate,
  basis: CalendarBasis,
  offset: number,
): SolarDate {
  const target = displayMonthForAnchor(
    moveAnchorByMonth(anchor, basis, offset),
    basis,
  );
  if (basis === "solar") {
    return {
      year: target.year,
      month: target.month,
      day: new Date(target.year, target.month, 0).getDate(),
    };
  }
  if (target.month === 13) {
    // 怒猪ノ月の末日の翌日が鬼乎ノ日で、年の終わりまで含める
    return { year: target.year, month: 12, day: 31 };
  }
  return etrianToSolar({
    year: target.year,
    month: target.month as EtrianMonth,
    day: 28,
  });
}

function alignedWeekStart(date: SolarDate): SolarDate {
  const weekday = new Date(date.year, date.month - 1, date.day).getDay();
  return addSolarDays(date, -weekday);
}

function continuousCell(
  solarDate: SolarDate,
  basis: CalendarBasis,
): CalendarCell {
  const etrianDate = solarToEtrian(solarDate);
  const key = `continuous-${solarDate.year}-${solarDate.month}-${solarDate.day}`;
  if (basis === "solar") {
    return {
      key,
      primaryLabel: String(solarDate.day),
      primaryColorClass:
        etrianDate.month === "year-end"
          ? etrianMonthColorClass(etrianDate.month)
          : undefined,
      secondaryLabel: formatEtrianDate(etrianDate),
      secondaryLines: [
        etrianMonthName(etrianDate.month),
        `${etrianDate.day} 日`,
      ],
      secondaryColorClass: etrianMonthColorClass(etrianDate.month),
      hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianDate.month),
      solarDate,
      monthMarkerLabel:
        solarDate.day === 1 ? `${solarDate.month} 月` : undefined,
    };
  }
  const isYearEnd = etrianDate.month === "year-end";
  return {
    key,
    primaryLabel: isYearEnd
      ? etrianMonthName("year-end")
      : String(etrianDate.day),
    primaryColorClass: isYearEnd
      ? etrianMonthColorClass("year-end")
      : undefined,
    secondaryLabel: formatSolarDate(solarDate),
    secondaryColorClass: isYearEnd
      ? etrianMonthColorClass("year-end")
      : undefined,
    hoverBackgroundClass: etrianMonthHoverBackgroundClass(etrianDate.month),
    solarDate,
    monthMarkerLabel:
      etrianDate.day === 1 && !isYearEnd
        ? etrianMonthName(etrianDate.month)
        : undefined,
    monthMarkerMonth:
      etrianDate.day === 1 && !isYearEnd ? etrianDate.month : undefined,
  };
}

/**
 * 無限スクロール試作の連続グリッドのセルを作る。月の区切りを入れず
 * 週の行が切れ目なく続き、各日は 1 回だけ現れる。
 *
 * @param anchor - 基準日
 * @param basis - 表示基準
 * @param range - 基準月からの前後の月数
 * @returns セルの並びと、最初のセルの日付
 */
function continuousCells(
  anchor: SolarDate,
  basis: CalendarBasis,
  range: { start: number; end: number },
): { cells: CalendarCell[]; firstDate: SolarDate } {
  const firstDate = alignedWeekStart(
    monthStartSolarDate(anchor, basis, range.start),
  );
  const lastDate = addSolarDays(
    monthEndSolarDate(anchor, basis, range.end),
    6 -
      new Date(
        monthEndSolarDate(anchor, basis, range.end).year,
        monthEndSolarDate(anchor, basis, range.end).month - 1,
        monthEndSolarDate(anchor, basis, range.end).day,
      ).getDay(),
  );
  const cells: CalendarCell[] = [];
  for (
    let date = firstDate;
    new Date(date.year, date.month - 1, date.day) <=
    new Date(lastDate.year, lastDate.month - 1, lastDate.day);
    date = addSolarDays(date, 1)
  ) {
    cells.push(continuousCell(date, basis));
  }
  return { cells, firstDate };
}

/**
 * 日付セル 1 つ分の表示。通常表示と無限スクロール試作で共用する。
 *
 * @param props - セルの内容と今日
 * @param props.cell - セルの内容
 * @param props.today - 今日
 * @returns セルの表示要素
 */
function CalendarCellView({
  cell,
  today,
}: {
  cell: CalendarCell;
  today: Date;
}) {
  const isToday =
    !cell.isAdjacentMonth &&
    cell.solarDate.year === today.getFullYear() &&
    cell.solarDate.month === today.getMonth() + 1 &&
    cell.solarDate.day === today.getDate();
  return (
    <div
      aria-current={isToday ? "date" : undefined}
      className={cn(
        "relative flex h-16 flex-col items-center justify-center gap-0.5 rounded-md py-1.5",
        cell.hoverBackgroundClass,
        isToday &&
          "border-b-[3px] border-sky-600 bg-sky-100 font-bold text-sky-950",
      )}
    >
      {cell.monthMarkerLabel ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-0.5 left-1 text-[10px] leading-tight font-bold whitespace-nowrap",
            cell.monthMarkerMonth
              ? etrianMonthColorClass(cell.monthMarkerMonth)
              : "text-teal-700",
          )}
        >
          {cell.monthMarkerMonth ? (
            <EtrianMonthName month={cell.monthMarkerMonth} />
          ) : (
            cell.monthMarkerLabel
          )}
        </span>
      ) : null}
      <span
        className={cn(
          cell.primaryColorClass,
          // 鬼乎ノ日のセルは月名が主表示になるため、折り返さない大きさにする
          cell.primaryLabel.length > 2 &&
            "text-[12px] leading-tight whitespace-nowrap",
        )}
      >
        {cell.primaryLabel}
      </span>
      {cell.secondaryLines ? (
        <span
          className={cn(
            "flex min-h-[25px] flex-col items-center justify-center text-[10px] leading-tight",
            cell.secondaryColorClass ?? "text-muted-foreground",
          )}
        >
          <span className="sr-only">{cell.secondaryLabel}</span>
          {cell.secondaryLines.map((line) => (
            <span key={line} aria-hidden="true" className="whitespace-nowrap">
              {line}
            </span>
          ))}
        </span>
      ) : (
        <span
          className={cn(
            "flex min-h-[25px] items-center text-[10px] leading-tight whitespace-nowrap",
            cell.secondaryColorClass ?? "text-muted-foreground",
          )}
        >
          {cell.isAdjacentMonth ? (
            <>
              <span className="sr-only">{cell.secondaryLabel}</span>
              <span aria-hidden="true">
                {cell.secondaryLabel.replace(`${cell.adjacentLabel} `, "")}
              </span>
            </>
          ) : (
            cell.secondaryLabel
          )}
        </span>
      )}
    </div>
  );
}

/**
 * 1 か月分のグリッド。曜日行と 6 週分のセルを描く。
 *
 * @param props - 表示する年月と基準、今日
 * @param props.year - 表示する年
 * @param props.month - 表示する月
 * @param props.basis - 表示基準
 * @param props.today - 今日
 * @returns 月グリッドの表示要素
 */
function MonthGrid({
  year,
  month,
  basis,
  today,
}: {
  year: number;
  month: number;
  basis: CalendarBasis;
  today: Date;
}) {
  const cells =
    basis === "solar"
      ? solarBasisCells(year, month)
      : etrianBasisCells(year, month);
  const firstCellDate = cells[0].solarDate;
  const firstWeekday = new Date(
    firstCellDate.year,
    firstCellDate.month - 1,
    firstCellDate.day,
  ).getDay();
  // 週数で高さが変わらないよう、常に 6 週分を前後の月の日で埋める
  const allCells = [
    ...adjacentCells(firstCellDate, firstWeekday, "previous", basis),
    ...cells,
    ...adjacentCells(
      cells[cells.length - 1].solarDate,
      42 - firstWeekday - cells.length,
      "next",
      basis,
    ),
  ];
  return (
    <div className="mt-3 grid grid-cols-7 text-center text-[15px]">
      {WEEKDAYS.map((weekday) => (
        <div key={weekday} className="pt-1 pb-2 text-xs text-muted-foreground">
          {weekday}
        </div>
      ))}
      {allCells.map((cell) => (
        <CalendarCellView key={cell.key} cell={cell} today={today} />
      ))}
    </div>
  );
}

/**
 * 月の見出し。世界樹歴基準では月名にルビと月色を付ける。
 *
 * @param props - 表示する年月と基準
 * @param props.year - 表示する年
 * @param props.month - 表示する月
 * @param props.basis - 表示基準
 * @returns 見出しの表示要素
 */
function MonthHeading({
  year,
  month,
  basis,
}: {
  year: number;
  month: number;
  basis: CalendarBasis;
}) {
  const heading =
    basis === "solar"
      ? `${year} 年 ${month} 月`
      : `${year} 年 ${etrianMonthName(month as EtrianMonth)}`;
  return (
    <h2
      aria-label={basis === "etrian" ? heading : undefined}
      className="flex h-[34px] items-end justify-center gap-[0.25em] border-b-[3px] border-sky-200 pb-1 text-center text-[22px] leading-[1.35] font-bold text-sky-950"
    >
      {basis === "etrian" ? (
        <>
          <span aria-hidden="true">{year} 年</span>
          <span className={etrianMonthColorClass(month as EtrianMonth)}>
            <EtrianMonthName month={month as EtrianMonth} />
          </span>
        </>
      ) : (
        heading
      )}
    </h2>
  );
}

/**
 * カレンダー内のボタン。shadcn/ui 生成物の Button を包み、
 * クリックできることが分かるポインター表示をここで統一する。
 * 生成物本体は触らない。
 *
 * @param props - Button の props
 * @param props.className - 追加のクラス名
 * @returns ボタンの表示要素
 */
function CalendarButton({ className, ...rest }: ComponentProps<typeof Button>) {
  return (
    <Button
      className={cn(
        "cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto",
        className,
      )}
      {...rest}
    />
  );
}

/**
 * 表示基準の切り替え。色は原作の ITEM / SKILL メニューのティールと
 * 水色を使い、2 つの簡素なピル型ボタンを濃い紺の地で包んで
 * 一つの塊にする。未選択は深いティール地に水色文字、選択中は
 * 明るい水色地に濃い文字で反転させ、大きさは両状態で固定して
 * 押したときに動かないようにする。
 *
 * @param props - 現在の基準と切り替え時の処理
 * @param props.basis - 現在の表示基準
 * @param props.onChange - 基準を切り替えたときの処理
 * @returns 切り替えボタンの表示要素
 */
function BasisSwitch({
  basis,
  onChange,
}: {
  basis: CalendarBasis;
  onChange: (nextBasis: CalendarBasis) => void;
}) {
  const buttonClass = (selected: boolean) =>
    cn(
      "h-9 flex-1 rounded-full px-5 text-[15px] font-bold",
      selected
        ? "bg-[#8FE0E8] text-[#06333B] hover:bg-[#A5EAF0] hover:text-[#06333B]"
        : "bg-[#146961] text-[#A8E6EC] hover:bg-[#1B7D72] hover:text-white",
    );
  return (
    <div
      role="group"
      aria-label="表示基準"
      className="flex w-full max-w-[18rem] justify-center gap-2 rounded-full bg-[#0A2348] p-1 shadow-sm"
    >
      <CalendarButton
        type="button"
        variant={basis === "solar" ? "default" : "ghost"}
        size="sm"
        className={buttonClass(basis === "solar")}
        aria-pressed={basis === "solar"}
        onClick={() => onChange("solar")}
      >
        太陽暦
      </CalendarButton>
      <CalendarButton
        type="button"
        variant={basis === "etrian" ? "default" : "ghost"}
        size="sm"
        className={buttonClass(basis === "etrian")}
        aria-pressed={basis === "etrian"}
        onClick={() => onChange("etrian")}
      >
        世界樹歴
      </CalendarButton>
    </div>
  );
}

/**
 * 月カレンダー。表示基準を太陽暦と世界樹歴で切り替えられ、
 * 各セルに対応する暦の日付を小さく添え、今日のセルが分かるようにする。
 * 基準日は切り替えで変えず、表示月だけを基準に応じて導出する。
 * 前月/次月と「今日」で基準日を更新する。表示基準は保存し、
 * 開いた時に復元する。
 *
 * @returns 月カレンダーの表示要素
 */
export function MonthCalendar() {
  const [today, setToday] = useState<Date | null>(null);
  const [anchor, setAnchor] = useState<SolarDate | null>(null);
  const [basis, setBasis] = useState<CalendarBasis | null>(null);
  // 比較用試作: ?view=infinite のときだけ無限スクロール表示にする。
  // URL はブラウザでしか読めないため、表示基準と同じく未確定 (null) で
  // 始め、マウント後に確定させて hydration の不整合を避ける
  const [isInfinite, setIsInfinite] = useState<boolean | null>(null);
  const [monthRange, setMonthRange] = useState({ start: -2, end: 2 });
  // 無限スクロール試作で今見えている月。上部の見出しに使う
  const [visibleMonth, setVisibleMonth] = useState<{
    year: number;
    month: number;
  } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const didInitialScrollRef = useRef(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setToday(now);
      // 基準日の初期値は端末の今日。表示月は保存せず開くたび今日から始める
      setAnchor((previous) => previous ?? toSolarDate(now));
      // 保存された表示基準はブラウザでしか読めないため、サーバーと
      // hydration の描画では未確定のままプレースホルダーを出し、
      // マウント後に今日・基準日と同じタイミングで確定させる。
      // 初期値の太陽暦基準が一瞬見えることもない
      setIsInfinite(
        (previous) =>
          previous ??
          new URLSearchParams(window.location.search).get("view") ===
            "infinite",
      );
      setBasis((previous) => {
        if (previous !== null) return previous;
        try {
          return loadCalendarBasis(window.localStorage);
        } catch {
          // 保存先が使えない場合は初期値の太陽暦基準で表示する
          return "solar";
        }
      });
    };
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  // 無限スクロールのセルはスクロールのたびに作り直さず、
  // 基準日・基準・表示範囲が変わったときだけ計算する
  const continuous = useMemo(
    () =>
      anchor !== null && basis !== null && isInfinite
        ? continuousCells(anchor, basis, monthRange)
        : null,
    [anchor, basis, isInfinite, monthRange],
  );

  if (
    today === null ||
    anchor === null ||
    basis === null ||
    isInfinite === null
  ) {
    return (
      <div
        aria-hidden="true"
        className="min-h-[34.125rem] w-full border-t-4 border-sky-200 bg-card"
      />
    );
  }

  const { year, month } = displayMonthForAnchor(anchor, basis);

  const scrollToToday = () => {
    const container = scrollRef.current;
    if (!container) return;
    const todayCell = container.querySelector<HTMLElement>(
      '[aria-current="date"]',
    );
    if (todayCell) {
      container.scrollTop = Math.max(0, todayCell.offsetTop - 64);
    }
  };

  const handleInfiniteScroll = () => {
    const container = scrollRef.current;
    if (!container || continuous === null) return;
    // 見出しは今見えている週の真ん中の日が属する月に追随させる
    const { firstDate } = continuous;
    const rowIndex = Math.floor(container.scrollTop / 64);
    const visibleDate = addSolarDays(firstDate, rowIndex * 7 + 3);
    const nextVisible = displayMonthForAnchor(visibleDate, basis);
    setVisibleMonth((previous) =>
      previous?.year === nextVisible.year &&
      previous?.month === nextVisible.month
        ? previous
        : nextVisible,
    );
    const nearTop = container.scrollTop < 200;
    const nearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      200;
    if (nearTop && monthRange.start > -24) {
      const nextRange = {
        ...monthRange,
        start: Math.max(-24, monthRange.start - 3),
      };
      const nextFirstDate = continuousCells(anchor, basis, nextRange).firstDate;
      const addedDays =
        (new Date(
          firstDate.year,
          firstDate.month - 1,
          firstDate.day,
        ).getTime() -
          new Date(
            nextFirstDate.year,
            nextFirstDate.month - 1,
            nextFirstDate.day,
          ).getTime()) /
        86_400_000;
      setMonthRange(nextRange);
      requestAnimationFrame(() => {
        container.scrollTop += (addedDays / 7) * 64;
      });
    } else if (nearBottom && monthRange.end < 24) {
      setMonthRange((previous) => ({
        ...previous,
        end: Math.min(24, previous.end + 3),
      }));
    }
  };

  const handleMoveMonth = (delta: number) => {
    setAnchor((previous) =>
      previous === null ? previous : moveAnchorByMonth(previous, basis, delta),
    );
  };
  const handleGoToday = () => {
    setAnchor(toSolarDate(today));
    if (isInfinite) {
      setMonthRange({ start: -2, end: 2 });
      setVisibleMonth(displayMonthForAnchor(toSolarDate(today), basis));
      requestAnimationFrame(scrollToToday);
    }
  };
  const handleChangeBasis = (nextBasis: CalendarBasis) => {
    setBasis(nextBasis);
    if (isInfinite) {
      setMonthRange({ start: -2, end: 2 });
      setVisibleMonth(displayMonthForAnchor(anchor, nextBasis));
      requestAnimationFrame(scrollToToday);
    }
    try {
      saveCalendarBasis(window.localStorage, nextBasis);
    } catch {
      // 保存できなくても表示の切り替え自体は止めない
    }
  };

  if (isInfinite && continuous !== null) {
    const { cells } = continuous;
    const headingMonth = visibleMonth ?? { year, month };
    return (
      <section
        aria-label="月カレンダー"
        data-infinite-calendar=""
        className="flex min-h-0 w-full flex-1 flex-col border-t-4 border-sky-200 bg-card px-1 py-4 sm:px-4"
      >
        <div className="mb-3 flex items-center justify-center gap-2">
          <BasisSwitch basis={basis} onChange={handleChangeBasis} />
          <CalendarButton
            type="button"
            variant="ghost"
            size="sm"
            className="text-[15px] text-teal-800 hover:bg-teal-50 hover:text-teal-900"
            onClick={handleGoToday}
          >
            今日
          </CalendarButton>
        </div>
        <MonthHeading
          year={headingMonth.year}
          month={headingMonth.month}
          basis={basis}
        />
        <div className="mt-2 grid grid-cols-7 text-center">
          {WEEKDAYS.map((weekday) => (
            <div
              key={weekday}
              className="pt-1 pb-2 text-xs text-muted-foreground"
            >
              {weekday}
            </div>
          ))}
        </div>
        <div
          ref={(element) => {
            scrollRef.current = element;
            if (element && !didInitialScrollRef.current) {
              didInitialScrollRef.current = true;
              const todayCell = element.querySelector<HTMLElement>(
                '[aria-current="date"]',
              );
              if (todayCell) {
                element.scrollTop = Math.max(0, todayCell.offsetTop - 64);
              }
            }
          }}
          onScroll={handleInfiniteScroll}
          data-infinite-scroll=""
          className="etrian-infinite-scroll relative min-h-0 flex-1 overflow-y-auto"
        >
          <div className="grid grid-cols-7 text-center text-[15px]">
            {cells.map((cell) => (
              <CalendarCellView key={cell.key} cell={cell} today={today} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="月カレンダー"
      className="w-full border-t-4 border-sky-200 bg-card px-1 py-4 sm:px-4"
    >
      <div className="mb-4 flex justify-center">
        <BasisSwitch basis={basis} onChange={handleChangeBasis} />
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center gap-1 justify-self-start">
          <CalendarButton
            type="button"
            variant="ghost"
            size="icon"
            className="text-teal-800 hover:bg-teal-50 hover:text-teal-900"
            aria-label="前月"
            onClick={() => handleMoveMonth(-1)}
          >
            <ChevronLeft />
          </CalendarButton>
        </div>
        <MonthHeading year={year} month={month} basis={basis} />
        <div className="flex items-center gap-1 justify-self-end">
          <CalendarButton
            type="button"
            variant="ghost"
            size="sm"
            className="text-[15px] text-teal-800 hover:bg-teal-50 hover:text-teal-900"
            onClick={handleGoToday}
          >
            今日
          </CalendarButton>
          <CalendarButton
            type="button"
            variant="ghost"
            size="icon"
            className="text-teal-800 hover:bg-teal-50 hover:text-teal-900"
            aria-label="次月"
            onClick={() => handleMoveMonth(1)}
          >
            <ChevronRight />
          </CalendarButton>
        </div>
      </div>
      <MonthGrid year={year} month={month} basis={basis} today={today} />
    </section>
  );
}
