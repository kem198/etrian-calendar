"use client";

import { useEffect, useState } from "react";
import { EtrianMonthName } from "@/components/etrian-month-name";
import { formatEtrianDate, solarToEtrian } from "@/lib/calendar";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * 現在の太陽暦日時と世界樹歴を表示する時計。コロンは 1 秒ごとに点滅する。
 * 上部パネルごと持ち、世界樹歴の文字色は通常月は怒猪ノ月の色で固定し、
 * 鬼乎ノ日だけ背景と文字を含めたパネル全体を鬼乎色にして
 * 大晦日の特別感を出す。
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

  // 鬼乎ノ日の日だけページ地を淡ピンク格子にする
  useEffect(() => {
    if (now === null) {
      return;
    }
    const isYearEnd =
      solarToEtrian({
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        day: now.getDate(),
      }).month === "year-end";
    const page = document.querySelector(".etrian-page-background");
    page?.classList.toggle("etrian-page-background-year-end", isYearEnd);
    return () => {
      page?.classList.remove("etrian-page-background-year-end");
    };
  }, [now]);

  if (now === null) {
    return (
      <header
        aria-hidden="true"
        className="etrian-status-panel min-h-[7.3125rem] sm:min-h-[9.890625rem]"
      />
    );
  }

  const etrian = solarToEtrian({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
  const isColonVisible = now.getSeconds() % 2 === 0;
  // 時計部は月色で変えず怒猪ノ月の色で固定し、鬼乎ノ日だけ
  // 背景と文字を含めたパネル全体を鬼乎色にする
  const isYearEnd = etrian.month === "year-end";
  const clockColorClass = isYearEnd ? "text-[#F7C6DD]" : "text-[#88DAED]";
  const clockAccentColor = isYearEnd ? "#F7C6DD" : "#88DAED";
  return (
    <header
      className={`etrian-status-panel flex flex-col items-center px-4 pt-4 pb-4 text-center text-white sm:pt-7 sm:pb-7 ${
        isYearEnd ? "etrian-status-panel-year-end" : ""
      }`}
    >
      <h1 className="sr-only">冒険者の暦</h1>
      <p
        className={`text-base sm:text-lg ${isYearEnd ? "text-[#F7C6DD]" : "text-white/85"}`}
      >
        <span>
          {now.getMonth() + 1} 月 {now.getDate()} 日 ({WEEKDAYS[now.getDay()]})
        </span>
        <span
          className={`ml-[10px] tabular-nums ${isYearEnd ? "text-[#F7C6DD]" : "text-white"}`}
        >
          {pad2(now.getHours())}
          <span className={isColonVisible ? undefined : "opacity-0"}>:</span>
          {pad2(now.getMinutes())}
        </span>
      </p>
      <p
        className={`mt-1 text-[28px] leading-[1.35] font-bold sm:text-[35px] ${clockColorClass}`}
      >
        <span className="sr-only">{formatEtrianDate(etrian)}</span>
        <span aria-hidden="true">
          <EtrianMonthName month={etrian.month} />
          {isYearEnd ? null : ` ${etrian.day} 日`}
        </span>
      </p>
      <div
        aria-hidden="true"
        className="mx-auto mt-2 h-1 w-24 rounded-full sm:mt-3"
        style={{ backgroundColor: clockAccentColor }}
      />
    </header>
  );
}
