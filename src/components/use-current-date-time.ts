"use client";

import { useEffect, useState } from "react";

type CurrentDateTime = {
  now: Date;
  today: Date;
};

function isSameLocalDate(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

/**
 * 端末の現在日時を返す。
 *
 * - `now` は時計のコロン点滅に合わせて 250 ミリ秒ごとに更新する。
 * - `today` は日付が変わった時だけ更新し、カレンダーの再描画を抑える。
 * - サーバーと hydration の描画では未確定として `null` を返す。
 *
 * @returns 現在日時と今日。未確定なら `null`
 */
export function useCurrentDateTime(): CurrentDateTime | null {
  const [current, setCurrent] = useState<CurrentDateTime | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrent((previous) => {
        if (previous !== null && isSameLocalDate(previous.today, now)) {
          return { now, today: previous.today };
        }
        return { now, today: now };
      });
    };
    update();
    const timer = setInterval(update, 250);
    return () => clearInterval(timer);
  }, []);

  return current;
}
