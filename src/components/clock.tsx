"use client";

import { useEffect, useState } from "react";
import {
  etrianMonthAccentColor,
  etrianMonthColorClassOnDark,
  formatEtrianDate,
  solarToEtrian,
} from "@/lib/calendar";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * 現在の太陽暦日時と世界樹歴を表示する時計。コロンは 1 秒ごとに点滅する。
 *
 * @returns 時計の表示要素
 */
export function Clock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = setInterval(update, 250);
    return () => clearInterval(timer);
  }, []);

  if (now === null) {
    return <div aria-hidden="true" className="min-h-[4.5625rem]" />;
  }

  const etrian = solarToEtrian({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
  const isColonVisible = now.getSeconds() % 2 === 0;

  return (
    <div className="text-center">
      <p className="text-base text-sky-100/85">
        <span>
          {now.getMonth() + 1} 月 {now.getDate()} 日 ({WEEKDAYS[now.getDay()]})
        </span>
        <span className="ml-[10px] text-sky-50 tabular-nums">
          {pad2(now.getHours())}
          <span className={isColonVisible ? undefined : "opacity-0"}>:</span>
          {pad2(now.getMinutes())}
        </span>
      </p>
      <p
        className={`mt-1 text-4xl leading-tight font-bold drop-shadow-[0_0_12px_rgba(125,211,252,0.35)] ${etrianMonthColorClassOnDark(etrian.month)}`}
      >
        {formatEtrianDate(etrian)}
      </p>
      <div
        aria-hidden="true"
        className="mx-auto mt-3 h-1 w-24 rounded-full"
        style={{ backgroundColor: etrianMonthAccentColor(etrian.month) }}
      />
    </div>
  );
}
