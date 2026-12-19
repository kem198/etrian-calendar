"use client";

import { useEffect, useState } from "react";
import {
  correspondingDateLabels,
  etrianMonthColorClass,
  solarToEtrian,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

/**
 * 現在の月の太陽暦基準カレンダー。各セルに対応する世界樹歴の日付を
 * 小さく添え、今日のセルが分かるようにする。
 *
 * @returns 月カレンダーの表示要素
 */
export function MonthCalendar() {
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setToday(new Date());
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);

  if (today === null) {
    return <div aria-hidden="true" className="min-h-80 w-full max-w-md" />;
  }

  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const solarDates = Array.from({ length: daysInMonth }, (_, index) => ({
    year,
    month,
    day: index + 1,
  }));
  const etrianDates = solarDates.map((date) => solarToEtrian(date));
  const labels = correspondingDateLabels(etrianDates);

  return (
    <section aria-label="月カレンダー" className="w-full max-w-md">
      <h2 className="text-center text-lg font-bold">
        {year} 年 {month} 月
      </h2>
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
                  "text-xs",
                  etrianMonthColorClass(etrianDates[index].month),
                )}
              >
                {labels[index]}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
