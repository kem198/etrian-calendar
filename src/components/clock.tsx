"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { EtrianMonthName } from "@/components/etrian-month-name";
import { formatEtrianDate, solarToEtrian } from "@/lib/calendar";
import { gameTimeOf, type GameTimePeriod } from "@/lib/game-time";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * 朝と夕方を表す、地平線と半円のアイコン。
 *
 * - Lucide の `Sunrise` / `Sunset` から矢印を除いた形で、Lucide に無いため自前で持つ。
 * - 朝と夕方の区別は色で行い、呼び出し側が文字色で指定する。
 *
 * @param props アイコンの見た目
 * @param props.className 大きさと色のクラス
 * @returns アイコンの表示要素
 */
function HorizonIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 9V3" />
      <path d="m4.93 10.93 1.41 1.41" />
      <path d="M2 18h2" />
      <path d="M20 18h2" />
      <path d="M19.07 10.93l-1.41 1.41" />
      <path d="M22 22H2" />
      <path d="M16 18a4 4 0 0 0-8 0" />
    </svg>
  );
}

function PeriodIcon({ period }: { period: GameTimePeriod }) {
  const className = "mt-px h-[18px] w-[18px] shrink-0 md:h-5 md:w-5";
  switch (period) {
    case "morning":
      return <HorizonIcon className={`${className} text-[#FFE29A]`} />;
    case "daytime":
      return <Sun aria-hidden="true" className={`${className} text-white`} />;
    case "evening":
      return <HorizonIcon className={`${className} text-[#FFB37A]`} />;
    case "night":
      return <Moon aria-hidden="true" className={`${className} text-white`} />;
  }
}

/**
 * 現在の太陽暦日時と世界樹歴を表示する時計。
 *
 * - 左上に時間帯アイコンとゲーム内時間、右上に太陽暦の日時、中央に世界樹歴を置く。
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
        className="etrian-status-panel min-h-[7.0625rem] sm:min-h-[9.640625rem] md:min-h-[10.125rem]"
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
      className={`etrian-status-panel flex flex-col items-center px-4 pt-4 pb-4 text-center text-white sm:px-7 sm:pt-7 sm:pb-7 md:px-8 md:pt-8 md:pb-8 ${
        isYearEnd ? "etrian-status-panel-year-end" : ""
      }`}
    >
      <h1 className="sr-only">冒険者の暦</h1>
      <div className="flex w-full items-start justify-between">
        <p className="flex items-start gap-1.5">
          <span className="sr-only">
            ゲーム内時間 {gameTime.amPm === "am" ? "午前" : "午後"}{" "}
            {gameTime.hour} 時
          </span>
          <span aria-hidden="true" className="flex items-start gap-1.5">
            <PeriodIcon period={gameTime.period} />
            <span className="inline-flex items-start gap-[3px] leading-none text-white">
              <span className="mt-[2px] text-[10px] font-semibold md:text-[11px]">
                {gameTime.amPm}
              </span>
              <span className="text-lg font-bold tabular-nums md:text-xl">
                {pad2(gameTime.hour)}
              </span>
            </span>
          </span>
        </p>
        <p
          className={`text-base tabular-nums sm:text-lg md:text-xl ${
            isYearEnd ? "text-[#F7C6DD]/55" : "text-white/55"
          }`}
        >
          <span>
            {now.getMonth() + 1} 月 {now.getDate()} 日 ({WEEKDAYS[now.getDay()]}
            )
          </span>
          <span className="ml-[10px]">
            {pad2(now.getHours())}
            <span className={isColonVisible ? undefined : "opacity-0"}>:</span>
            {pad2(now.getMinutes())}
          </span>
        </p>
      </div>
      <p
        className={`mt-3 text-[28px] leading-[1.35] font-bold sm:mt-4 sm:text-[35px] md:text-[40px] ${clockColorClass}`}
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
