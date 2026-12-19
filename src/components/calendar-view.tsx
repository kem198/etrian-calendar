"use client";

import { useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  calendarMonthCells,
  correspondingDateLabels,
  correspondingSolarDateLabels,
  displayMonthForAnchor,
  etrianMonthColorClass,
  etrianMonthName,
  formatEtrianDate,
  moveAnchorByMonth,
  type CalendarBasis,
  type EtrianMonth,
  type SolarDate,
} from "@/lib/calendar";
import { loadCalendarSettings, saveCalendarSettings } from "@/lib/storage";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function todaySolarDate(): SolarDate {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

function isSameSolarDate(a: SolarDate, b: SolarDate): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

function formatSolarDate(date: SolarDate): string {
  return `${date.year} 年 ${date.month} 月 ${date.day} 日`;
}

function subscribeNothing(): () => void {
  return () => undefined;
}

function subscribeToday(onStoreChange: () => void): () => void {
  const timer = setInterval(onStoreChange, 30_000);
  return () => clearInterval(timer);
}

function formatSolarDateKey(date: SolarDate): string {
  return `${date.year}-${date.month}-${date.day}`;
}

function parseSolarDateKey(key: string): SolarDate {
  const [year, month, day] = key.split("-").map(Number);
  return { year, month, day };
}

/**
 * 月カレンダー。太陽暦基準と世界樹歴基準を切り替えられ、セルには
 * 両暦の日付を表示する (§4 月カレンダー)。表示基準は設定として保存し、
 * 基準日は保存せず開くたび今日から始める (§9 保存)。
 * 項目の表示は対象外で、本体データは読み込まない。
 *
 * @returns 月カレンダーの表示要素
 */
export function CalendarView() {
  // 保存済みの表示基準と今日はブラウザ側の外部状態として読む。
  // サーバー描画では初期値を使い、hydration 後に実値へ切り替わる。
  const storedBasis = useSyncExternalStore(
    subscribeNothing,
    () => loadCalendarSettings(window.localStorage).basis,
    () => "solar" as CalendarBasis,
  );
  const todayText = useSyncExternalStore(
    subscribeToday,
    () => formatSolarDateKey(todaySolarDate()),
    () => null,
  );
  const [basisOverride, setBasisOverride] = useState<CalendarBasis | null>(
    null,
  );
  // null は「今日を含む月」を表す。月送りで基準日が固定される。
  const [anchor, setAnchor] = useState<SolarDate | null>(null);
  const basis = basisOverride ?? storedBasis;

  if (todayText === null) {
    return <div aria-hidden="true" className="min-h-96 w-full max-w-3xl" />;
  }
  const today = parseSolarDateKey(todayText);

  const effectiveAnchor = anchor ?? today;
  const displayMonth = displayMonthForAnchor(effectiveAnchor, basis);
  const cells = calendarMonthCells(effectiveAnchor, basis);
  const correspondingLabels =
    basis === "solar"
      ? correspondingDateLabels(cells.map((cell) => cell.etrian))
      : correspondingSolarDateLabels(cells.map((cell) => cell.solar));
  const firstCellWeekday = new Date(
    cells[0].solar.year,
    cells[0].solar.month - 1,
    cells[0].solar.day,
  ).getDay();
  const heading =
    basis === "solar"
      ? `${displayMonth.year} 年 ${displayMonth.month} 月`
      : `${displayMonth.year} 年 ${etrianMonthName(displayMonth.month as EtrianMonth)}`;

  const handleBasisChange = (nextBasis: CalendarBasis) => {
    setBasisOverride(nextBasis);
    try {
      saveCalendarSettings(window.localStorage, { basis: nextBasis });
    } catch {
      // 保存に失敗しても表示の切り替え自体は妨げない。
    }
  };

  const handleMoveMonth = (delta: number) => {
    setAnchor(moveAnchorByMonth(effectiveAnchor, basis, delta));
  };

  return (
    <section className="w-full max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          className={cn(
            "text-xl font-bold",
            basis === "etrian" &&
              etrianMonthColorClass(displayMonth.month as EtrianMonth),
          )}
        >
          {heading}
        </h2>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant={basis === "solar" ? "default" : "outline"}
            aria-pressed={basis === "solar"}
            onClick={() => handleBasisChange("solar")}
          >
            太陽暦
          </Button>
          <Button
            type="button"
            variant={basis === "etrian" ? "default" : "outline"}
            aria-pressed={basis === "etrian"}
            onClick={() => handleBasisChange("etrian")}
          >
            世界樹歴
          </Button>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-1">
        <Button
          type="button"
          variant="ghost"
          aria-label="前月"
          onClick={() => handleMoveMonth(-1)}
        >
          <ChevronLeft aria-hidden="true" />
          前月
        </Button>
        <Button type="button" variant="ghost" onClick={() => setAnchor(null)}>
          今日
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-label="次月"
          onClick={() => handleMoveMonth(1)}
        >
          次月
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>

      <div aria-hidden="true" className="mt-2 grid grid-cols-7 gap-1">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            className="text-center text-xs text-muted-foreground"
          >
            {weekday}
          </div>
        ))}
      </div>

      <div
        role="grid"
        aria-label={heading}
        className="mt-1 grid grid-cols-7 gap-1"
      >
        {Array.from({ length: firstCellWeekday }, (_, index) => (
          <div key={`blank-${index}`} aria-hidden="true" />
        ))}
        {cells.map((cell, index) => {
          const isToday = isSameSolarDate(cell.solar, today);
          const primaryLabel =
            basis === "solar"
              ? String(cell.solar.day)
              : cell.etrian.month === "year-end"
                ? "鬼乎ノ日"
                : String(cell.etrian.day);
          const ariaLabel =
            basis === "solar"
              ? `${formatSolarDate(cell.solar)}、${formatEtrianDate(cell.etrian)}`
              : `${formatEtrianDate(cell.etrian)}、${formatSolarDate(cell.solar)}`;
          return (
            <div
              key={`${cell.solar.year}-${cell.solar.month}-${cell.solar.day}`}
              role="gridcell"
              aria-label={ariaLabel}
              aria-current={isToday ? "date" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg border px-0.5 py-1 sm:min-h-20",
                isToday && "bg-accent font-bold ring-2 ring-ring",
              )}
            >
              <span
                className={cn(
                  "leading-none",
                  primaryLabel === "鬼乎ノ日"
                    ? "text-sm font-bold"
                    : "text-lg sm:text-xl",
                  basis === "etrian" &&
                    etrianMonthColorClass(cell.etrian.month),
                )}
              >
                {primaryLabel}
              </span>
              <span
                className={cn(
                  "text-center text-[10px] leading-tight break-keep sm:text-xs",
                  basis === "solar"
                    ? etrianMonthColorClass(cell.etrian.month)
                    : "text-muted-foreground",
                )}
              >
                {correspondingLabels[index]}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
