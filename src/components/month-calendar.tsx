"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { EtrianMonthName } from "@/components/etrian-month-name";
import { Button } from "@/components/ui/button";
import {
  displayMonthForAnchor,
  etrianMonthColorClass,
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
  solarDate: SolarDate;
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
      solarDate,
    });
  }
  return cells;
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

  if (today === null || anchor === null || basis === null) {
    return (
      <div
        aria-hidden="true"
        className="min-h-[30rem] w-full border-t-4 border-sky-400 bg-card"
      />
    );
  }

  const { year, month } = displayMonthForAnchor(anchor, basis);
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
  const heading =
    basis === "solar"
      ? `${year} 年 ${month} 月`
      : `${year} 年 ${etrianMonthName(month as EtrianMonth)}`;

  const handleMoveMonth = (delta: number) => {
    setAnchor((previous) =>
      previous === null ? previous : moveAnchorByMonth(previous, basis, delta),
    );
  };
  const handleGoToday = () => setAnchor(toSolarDate(today));
  const handleChangeBasis = (nextBasis: CalendarBasis) => {
    setBasis(nextBasis);
    try {
      saveCalendarBasis(window.localStorage, nextBasis);
    } catch {
      // 保存できなくても表示の切り替え自体は止めない
    }
  };

  // 基準切り替えは初代のメニュー色。選択中は黄色地、未選択は深いティール地
  const basisButtonClass = (selected: boolean) =>
    selected
      ? "rounded-full border border-[#000320] bg-[#EDF461] px-4 text-[15px] text-[#000320] shadow-sm hover:bg-[#E2E84E] focus-visible:ring-[#146961]/60"
      : "rounded-full border border-[#000320] bg-[#146961] px-4 text-[15px] text-cyan-100 hover:bg-[#1A7A70] hover:text-white focus-visible:ring-[#146961]/60";

  return (
    <section
      aria-label="月カレンダー"
      className="w-full border-t-4 border-sky-400 bg-card px-1 py-4 sm:px-4"
    >
      <div
        role="group"
        aria-label="表示基準"
        className="mx-auto mb-4 flex w-fit justify-center gap-1 rounded-full border-2 border-[#000320] bg-[#000320] p-1"
      >
        <Button
          type="button"
          variant={basis === "solar" ? "default" : "ghost"}
          size="sm"
          className={basisButtonClass(basis === "solar")}
          aria-pressed={basis === "solar"}
          onClick={() => handleChangeBasis("solar")}
        >
          太陽暦
        </Button>
        <Button
          type="button"
          variant={basis === "etrian" ? "default" : "ghost"}
          size="sm"
          className={basisButtonClass(basis === "etrian")}
          aria-pressed={basis === "etrian"}
          onClick={() => handleChangeBasis("etrian")}
        >
          世界樹歴
        </Button>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center gap-1 justify-self-start">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-teal-800 hover:bg-teal-50 hover:text-teal-900"
            aria-label="前月"
            onClick={() => handleMoveMonth(-1)}
          >
            <ChevronLeft />
          </Button>
        </div>
        <h2
          aria-label={basis === "etrian" ? heading : undefined}
          className={cn(
            "border-b-[3px] border-sky-400 pb-1 text-center text-[22px] leading-[1.35] font-bold text-sky-950",
            basis === "etrian" && etrianMonthColorClass(month as EtrianMonth),
          )}
        >
          {basis === "etrian" ? (
            <>
              <span aria-hidden="true">{year} 年 </span>
              <EtrianMonthName month={month as EtrianMonth} />
            </>
          ) : (
            heading
          )}
        </h2>
        <div className="flex items-center gap-1 justify-self-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-[15px] text-teal-800 hover:bg-teal-50 hover:text-teal-900"
            onClick={handleGoToday}
          >
            今日
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="text-teal-800 hover:bg-teal-50 hover:text-teal-900"
            aria-label="次月"
            onClick={() => handleMoveMonth(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 text-center text-[15px]">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            className="pt-1 pb-2 text-xs text-muted-foreground"
          >
            {weekday}
          </div>
        ))}
        {Array.from({ length: firstWeekday }, (_, index) => (
          <div key={`blank-${index}`} aria-hidden="true" />
        ))}
        {cells.map((cell) => {
          const isToday =
            cell.solarDate.year === today.getFullYear() &&
            cell.solarDate.month === today.getMonth() + 1 &&
            cell.solarDate.day === today.getDate();
          return (
            <div
              key={cell.key}
              aria-current={isToday ? "date" : undefined}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-md py-1.5",
                isToday &&
                  "bg-sky-100 font-bold text-sky-950 ring-1 ring-sky-500 shadow-[inset_0_-3px_0_#0284c7]",
              )}
            >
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
                  aria-label={cell.secondaryLabel}
                  className={cn(
                    "flex flex-col items-center text-[10px] leading-tight",
                    cell.secondaryColorClass ?? "text-muted-foreground",
                  )}
                >
                  {cell.secondaryLines.map((line) => (
                    <span
                      key={line}
                      aria-hidden="true"
                      className="whitespace-nowrap"
                    >
                      {line}
                    </span>
                  ))}
                </span>
              ) : (
                <span
                  className={cn(
                    "text-[10px] leading-tight whitespace-nowrap",
                    cell.secondaryColorClass ?? "text-muted-foreground",
                  )}
                >
                  {cell.secondaryLabel}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
