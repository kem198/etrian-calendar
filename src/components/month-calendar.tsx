"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  displayMonthForAnchor,
  etrianMonthColorClass,
  formatEtrianDate,
  moveAnchorByMonth,
  solarToEtrian,
  type SolarDate,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function toSolarDate(date: Date): SolarDate {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

/**
 * 太陽暦基準の月カレンダー。各セルに対応する世界樹歴の日付を
 * 小さく添え、今日のセルが分かるようにする。前月/次月と「今日」で
 * 基準日を更新し、表示月を切り替える。
 *
 * @returns 月カレンダーの表示要素
 */
export function MonthCalendar() {
  const [today, setToday] = useState<Date | null>(null);
  const [anchor, setAnchor] = useState<SolarDate | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setToday(now);
      // 基準日の初期値は端末の今日。表示月は保存せず開くたび今日から始める
      setAnchor((previous) => previous ?? toSolarDate(now));
    };
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  if (today === null || anchor === null) {
    return <div aria-hidden="true" className="min-h-80 w-full max-w-md" />;
  }

  const { year, month } = displayMonthForAnchor(anchor, "solar");
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const solarDates = Array.from({ length: daysInMonth }, (_, index) => ({
    year,
    month,
    day: index + 1,
  }));
  const etrianDates = solarDates.map((date) => solarToEtrian(date));

  const handleMoveMonth = (delta: number) => {
    setAnchor((previous) =>
      previous === null
        ? previous
        : moveAnchorByMonth(previous, "solar", delta),
    );
  };
  const handleGoToday = () => setAnchor(toSolarDate(today));

  return (
    <section aria-label="月カレンダー" className="w-full max-w-md">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center gap-1 justify-self-start">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="前月"
            onClick={() => handleMoveMonth(-1)}
          >
            <ChevronLeft />
          </Button>
        </div>
        <h2 className="text-center text-lg font-bold">
          {year} 年 {month} 月
        </h2>
        <div className="flex items-center gap-1 justify-self-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleGoToday}
          >
            今日
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="次月"
            onClick={() => handleMoveMonth(1)}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center text-sm">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="py-1 text-muted-foreground">
            {weekday}
          </div>
        ))}
        {Array.from({ length: firstWeekday }, (_, index) => (
          <div key={`blank-${index}`} aria-hidden="true" />
        ))}
        {solarDates.map((date, index) => {
          const isToday =
            date.year === today.getFullYear() &&
            date.month === today.getMonth() + 1 &&
            date.day === today.getDate();
          return (
            <div
              key={date.day}
              aria-current={isToday ? "date" : undefined}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center rounded-md py-1",
                isToday && "bg-accent font-bold ring-1 ring-ring",
              )}
            >
              <span>{date.day}</span>
              <span
                className={cn(
                  "text-[10px] leading-tight",
                  etrianMonthColorClass(etrianDates[index].month),
                )}
              >
                {formatEtrianDate(etrianDates[index])}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
