"use client";

import { Clock } from "@/components/clock";
import { MonthCalendar } from "@/components/month-calendar";
import { useCurrentDateTime } from "@/components/use-current-date-time";

/**
 * 時計と月カレンダーを、同じ現在日時で表示する。
 *
 * @returns 時計と月カレンダーの表示要素
 */
export function CalendarPanel() {
  const current = useCurrentDateTime();
  return (
    <>
      <Clock now={current?.now ?? null} />
      {current === null ? (
        <div
          aria-hidden="true"
          className="min-h-[33.875rem] w-full border-t-4 border-sky-200 bg-card sm:min-h-[36.375rem] md:min-h-[42rem]"
        />
      ) : (
        <MonthCalendar today={current.today} />
      )}
    </>
  );
}
