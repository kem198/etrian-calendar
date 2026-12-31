import type { CalendarBasis } from "./calendar";

export const SETTINGS_STORAGE_KEY = "etrian-calendar:settings:v1";

/** 保存された設定が無い場合や読めない場合の表示基準 (§5 保存)。 */
export const DEFAULT_CALENDAR_BASIS: CalendarBasis = "etrian";

/** localStorage と同じ形のキー・バリュー保存先。 */
export type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * 表示基準の設定を読み込む (§5 保存)。
 *
 * - 保存形式は `{ basis }` だけとし、余分な項目がある場合は受け付けない。
 * - 設定が無い場合や形が違う場合は初期値の世界樹暦基準を返す。
 *
 * @param storage - 保存先
 * @returns 表示基準
 */
export function loadCalendarBasis(storage: KeyValueStorage): CalendarBasis {
  const raw = storage.getItem(SETTINGS_STORAGE_KEY);
  if (raw === null) return DEFAULT_CALENDAR_BASIS;

  try {
    const value = JSON.parse(raw) as unknown;
    if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value) &&
      Object.keys(value).length === 1 &&
      ((value as { basis?: unknown }).basis === "solar" ||
        (value as { basis?: unknown }).basis === "etrian")
    ) {
      return (value as { basis: CalendarBasis }).basis;
    }
  } catch {
    // JSON として読めない設定はここでは直さない。
    // 下の return で初期値を返し、次回変更時の保存で上書きする。
  }

  return DEFAULT_CALENDAR_BASIS;
}

/**
 * 表示基準を保存する (§5 保存)。
 *
 * @param storage - 保存先
 * @param basis - 保存する表示基準
 * @throws {@link RangeError} 表示基準が太陽暦でも世界樹暦でもない場合
 */
export function saveCalendarBasis(
  storage: KeyValueStorage,
  basis: CalendarBasis,
): void {
  if (basis !== "solar" && basis !== "etrian") {
    throw new RangeError(`不正な表示基準: ${basis}`);
  }
  storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ basis }));
}
