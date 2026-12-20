"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { EtrianMonthName } from "@/components/etrian-month-name";
import {
  etrianMonthAccentColor,
  etrianMonthColorClassOnDark,
  etrianMonthPanelBackgroundColor,
  formatEtrianDate,
  solarToEtrian,
} from "@/lib/calendar";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * 現在の太陽暦日時と世界樹歴を表示する時計。コロンは 1 秒ごとに点滅する。
 * 上部パネルごと持ち、背景色は現在の月の月色に合わせる。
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
    return (
      <header
        aria-hidden="true"
        className="etrian-status-panel min-h-[9.890625rem]"
      />
    );
  }

  const etrian = solarToEtrian({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
  const isColonVisible = now.getSeconds() % 2 === 0;
  const panelStyle = {
    "--etrian-panel-background": etrianMonthPanelBackgroundColor(etrian.month),
  } as CSSProperties;

  return (
    <header
      className="etrian-status-panel flex flex-col items-center px-4 pt-7 pb-7 text-center text-white"
      style={panelStyle}
    >
      <h1 className="sr-only">冒険者の暦</h1>
      <p className="text-lg text-white/85">
        <span>
          {now.getMonth() + 1} 月 {now.getDate()} 日 ({WEEKDAYS[now.getDay()]})
        </span>
        <span className="ml-[10px] text-white tabular-nums">
          {pad2(now.getHours())}
          <span className={isColonVisible ? undefined : "opacity-0"}>:</span>
          {pad2(now.getMinutes())}
        </span>
      </p>
      <p
        aria-label={formatEtrianDate(etrian)}
        className={`mt-1 text-[35px] leading-[1.35] font-bold ${etrianMonthColorClassOnDark(etrian.month)}`}
      >
        <EtrianMonthName month={etrian.month} />
        <span
          aria-hidden="true"
          className={etrian.month === "year-end" ? "text-[#F05A9C]" : undefined}
        >
          {" "}
          {etrian.day} 日
        </span>
      </p>
      <div
        aria-hidden="true"
        className="mx-auto mt-3 h-1 w-24 rounded-full"
        style={{ backgroundColor: etrianMonthAccentColor(etrian.month) }}
      />
    </header>
  );
}
