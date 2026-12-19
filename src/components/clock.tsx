"use client";

import { useEffect, useState } from "react";
import {
  etrianMonthColorClass,
  formatEtrianDate,
  solarToEtrian,
} from "@/lib/calendar";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

/**
 * 数値を 2 桁にゼロ埋めする。
 *
 * @param value - 整形する数値
 * @returns 2 桁の文字列
 */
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
    return <div aria-hidden="true" className="min-h-24" />;
  }

  const etrian = solarToEtrian({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
  const isColonVisible = now.getSeconds() % 2 === 0;

  return (
    <div className="text-center">
      <p className="text-2xl">
        <span>
          {now.getMonth() + 1} 月 {now.getDate()} 日 ({WEEKDAYS[now.getDay()]})
        </span>
        <span className="ml-[10px] tabular-nums">
          {pad2(now.getHours())}
          <span className={isColonVisible ? undefined : "opacity-0"}>:</span>
          {pad2(now.getMinutes())}
        </span>
      </p>
      <p
        className={`mt-2 text-3xl font-bold ${etrianMonthColorClass(etrian.month)}`}
      >
        {formatEtrianDate(etrian)}
      </p>
    </div>
  );
}
