import type { CalendarBasis } from "./calendar";

export const SETTINGS_STORAGE_KEY = "etrian-calendar:settings:v1";

/** localStorage と同じ形のキー・バリュー保存先。 */
export type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * 表示基準の設定を読み込む (§8 保存)。設定が無い場合や壊れている場合は
 * 復旧画面を出さず、初期値の太陽暦基準を返す。
 *
 * @param storage - 保存先
 * @returns 表示基準
 */
export function loadCalendarBasis(storage: KeyValueStorage): CalendarBasis {
  const raw = storage.getItem(SETTINGS_STORAGE_KEY);
  if (raw === null) return "solar";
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
    // 壊れた設定は初期値で起動し、次回変更時に上書きする。
  }
  return "solar";
}

/**
 * 表示基準を保存する (§8 保存)。
 *
 * @param storage - 保存先
 * @param basis - 保存する表示基準
 * @throws {@link RangeError} 表示基準が太陽暦でも世界樹歴でもない場合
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
