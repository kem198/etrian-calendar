/**
 * ゲーム内の時間帯。
 *
 * - `morning`: 朝 (`am07`〜`am09`)
 * - `daytime`: 昼 (`am10`〜`pm03`)
 * - `evening`: 夕方 (`pm04`〜`pm06`)
 * - `night`: 夜 (`pm07`〜`am06`)
 */
export type GameTimePeriod = "morning" | "daytime" | "evening" | "night";

/**
 * ゲーム内時間の表示に必要な値。
 */
export type GameTime = {
  /** 時間帯 */
  period: GameTimePeriod;
  /** 午前・午後の区別 */
  amPm: "am" | "pm";
  /** 12 時間表記の時 (`1`〜`12`) */
  hour: number;
};

/**
 * 端末のローカル日時をゲーム内時間へ変換する。
 *
 * - ゲーム内では分を表示せず、時だけを `am` / `pm` で表す。
 * - 時間帯の区切りは朝 `am07`〜`am09`、昼 `am10`〜`pm03`、
 *   夕方 `pm04`〜`pm06`、夜 `pm07`〜`am06` とする。
 * - `0` 時は `am12`、`12` 時は `pm12` になる。
 *
 * @param date 変換する日時
 * @returns 時間帯と `am` / `pm` 表記の時
 */
export function gameTimeOf(date: Date): GameTime {
  const hour24 = date.getHours();

  const period: GameTimePeriod =
    hour24 >= 7 && hour24 < 10
      ? "morning"
      : hour24 >= 10 && hour24 < 16
        ? "daytime"
        : hour24 >= 16 && hour24 < 19
          ? "evening"
          : "night";

  return {
    period,
    amPm: hour24 < 12 ? "am" : "pm",
    hour: hour24 % 12 === 0 ? 12 : hour24 % 12,
  };
}
