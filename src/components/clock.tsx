"use client";

import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { useEffect, useState } from "react";
import { EtrianMonthName } from "@/components/etrian-month-name";
import { formatEtrianDate, solarToEtrian } from "@/lib/calendar";
import { gameTimeOf, type GameTimePeriod } from "@/lib/game-time";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function PeriodIcon({ period }: { period: GameTimePeriod }) {
  const className =
    "h-[15px] w-[15px] shrink-0 sm:h-[18px] sm:w-[18px] md:h-5 md:w-5";
  switch (period) {
    case "morning":
      return (
        <Sunrise aria-hidden="true" className={`${className} text-[#7FE7C4]`} />
      );
    case "daytime":
      return (
        <Sun aria-hidden="true" className={`${className} text-[#FEF08A]`} />
      );
    case "evening":
      return (
        <Sunset aria-hidden="true" className={`${className} text-[#FFAB7A]`} />
      );
    case "night":
      return (
        <Moon aria-hidden="true" className={`${className} text-[#D8B4FE]`} />
      );
  }
}

/**
 * 現在の太陽暦日時と世界樹歴を表示する時計。
 *
 * - 左上に時間帯アイコンとゲーム内時間 (時と分)、右上に太陽暦の日付、中央に世界樹歴を置く。
 * - コロンは 1 秒ごとに点滅する。
 * - 上部パネルごと持つ。
 * - 世界樹歴の文字色は、通常月は怒猪ノ月の色で固定する。
 * - 鬼乎ノ日だけ、背景と文字を含めたパネル全体を鬼乎色にして、大晦日の特別感を出す。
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
        className="etrian-status-panel min-h-[6.0498046875rem] sm:min-h-[7.078125rem] md:min-h-[8.625rem]"
      />
    );
  }

  const etrian = solarToEtrian({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
  const isColonVisible = now.getSeconds() % 2 === 0;
  const gameTime = gameTimeOf(now);
  // 時計部は月色で変えず怒猪ノ月の色で固定し、鬼乎ノ日だけ
  // 背景と文字を含めたパネル全体を鬼乎色にする
  const isYearEnd = etrian.month === "year-end";
  const clockColorClass = isYearEnd ? "text-[#F7C6DD]" : "text-[#88DAED]";
  return (
    <header
      className={`etrian-status-panel flex flex-col items-center p-4 md:p-6 text-center text-white ${
        isYearEnd ? "etrian-status-panel-year-end" : ""
      }`}
    >
      <h1 className="sr-only">冒険者の暦</h1>
      <div className="flex w-full items-start justify-between">
        <p className="flex items-start gap-1.5">
          <span className="sr-only">
            ゲーム内時間 {gameTime.amPm === "am" ? "午前" : "午後"}{" "}
            {gameTime.hour} 時 {now.getMinutes()} 分
          </span>
          <span aria-hidden="true" className="flex items-center gap-1.5">
            <PeriodIcon period={gameTime.period} />
            <span className="inline-flex items-start gap-[3px] leading-none text-white">
              <span className="mt-[1px] text-[9px] leading-none font-semibold sm:text-[10px] md:text-[11px]">
                {gameTime.amPm}
              </span>
              <span className="text-[15px] leading-none font-bold tabular-nums sm:text-lg md:text-xl">
                {pad2(gameTime.hour)}
                <span className={isColonVisible ? undefined : "opacity-0"}>
                  :
                </span>
                {pad2(now.getMinutes())}
              </span>
            </span>
          </span>
        </p>
        <p
          className={`text-sm leading-none tabular-nums sm:text-base ${
            isYearEnd ? "text-[#F7C6DD]/55" : "text-white/55"
          }`}
        >
          <span>
            {now.getMonth() + 1} 月 {now.getDate()} 日 ({WEEKDAYS[now.getDay()]}
            )
          </span>
        </p>
      </div>
      <p
        className={`mt-[17.5px] text-[24px] leading-[1.35] font-bold sm:mt-5 sm:text-[32px] md:mt-[21.5px] md:text-[36px] ${clockColorClass}`}
      >
        <span className="sr-only">{formatEtrianDate(etrian)}</span>
        <span aria-hidden="true">
          <EtrianMonthName month={etrian.month} />
          {isYearEnd ? null : ` ${etrian.day} 日`}
        </span>
      </p>
    </header>
  );
}
