"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import {
  etrianMonthColorClass,
  formatEtrianDate,
  solarToEtrian,
} from "@/lib/calendar";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * 現在の太陽暦日時と世界樹歴を表示する時計 (§3 現在日時の表示)。
 * コロンは 1 秒ごとに点滅し、秒の数字は出さない。タップで拡大表示に
 * なり、縮小アイコンと Esc で戻る (§3.2 拡大表示)。
 *
 * @returns 時計の表示要素
 */
export function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = setInterval(update, 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsExpanded(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    // 対応環境では画面を消えにくくし、縮小時に解放する。
    // 非対応・拒否の場合はエラー表示をしない (§3.2 拡大表示)。
    let isCancelled = false;
    navigator.wakeLock
      ?.request("screen")
      .then((sentinel) => {
        if (isCancelled) {
          void sentinel.release().catch(() => undefined);
        } else {
          wakeLockRef.current = sentinel;
        }
      })
      .catch(() => undefined);
    return () => {
      isCancelled = true;
      window.removeEventListener("keydown", handleKeyDown);
      const sentinel = wakeLockRef.current;
      wakeLockRef.current = null;
      if (sentinel) void sentinel.release().catch(() => undefined);
    };
  }, [isExpanded]);

  if (now === null) {
    return <div aria-hidden="true" className="min-h-24" />;
  }

  const etrian = solarToEtrian({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
  const isColonVisible = now.getSeconds() % 2 === 0;

  const clockBody = (
    <>
      <p className={cn(isExpanded ? "text-3xl sm:text-4xl" : "text-2xl")}>
        <span>
          {now.getMonth() + 1} 月 {now.getDate()} 日 ({WEEKDAYS[now.getDay()]})
        </span>
        {!isExpanded && (
          <span className="ml-[10px] tabular-nums">
            {pad2(now.getHours())}
            <span className={isColonVisible ? undefined : "opacity-0"}>:</span>
            {pad2(now.getMinutes())}
          </span>
        )}
      </p>
      {isExpanded && (
        <p className="mt-2 text-7xl font-bold tabular-nums sm:text-8xl">
          {pad2(now.getHours())}
          <span className={isColonVisible ? undefined : "opacity-0"}>:</span>
          {pad2(now.getMinutes())}
        </p>
      )}
      <p
        className={cn(
          "mt-2 font-bold",
          isExpanded ? "text-4xl sm:text-5xl" : "text-3xl",
          etrianMonthColorClass(etrian.month),
        )}
      >
        {formatEtrianDate(etrian)}
      </p>
    </>
  );

  if (isExpanded) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-4 text-center">
        {clockBody}
        <button
          type="button"
          aria-label="時計を縮小する"
          onClick={() => setIsExpanded(false)}
          className="absolute top-2 right-2 flex size-10 items-center justify-center text-muted-foreground"
        >
          <Minimize2 aria-hidden="true" className="size-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative text-center">
      {clockBody}
      <button
        type="button"
        aria-label="時計を拡大する"
        onClick={() => setIsExpanded(true)}
        className="absolute -top-1 -right-10 flex size-10 items-center justify-center text-muted-foreground/60"
      >
        <Maximize2 aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
