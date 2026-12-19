import type { CalendarBasis } from "./calendar";
import {
  createEmptyCalendarData,
  parseCalendarData,
  parseCalendarDataJson,
  type CalendarData,
} from "./data";

export const DATA_STORAGE_KEY = "etrian-calendar:data:v1";
export const BACKUP_STORAGE_KEY = "etrian-calendar:backup:v1";
export const SETTINGS_STORAGE_KEY = "etrian-calendar:settings:v1";
export const MAX_DATA_LENGTH = 2_000_000;
export const MAX_BACKUP_TOTAL_LENGTH = 2_400_000;

/** localStorage と同じ形のキー・バリュー保存先。 */
export type KeyValueStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

export type BackupInfo =
  | { isAvailable: true; itemCount: number; exportedAt: string }
  | { isAvailable: false };

export type LoadCalendarDataResult =
  | { status: "empty"; data: CalendarData }
  | { status: "ok"; data: CalendarData }
  | { status: "corrupt"; raw: string; backup: BackupInfo };

export type SaveCalendarDataResult =
  | { isSaved: true; data: CalendarData }
  | { isSaved: false; reason: "too-large"; size: number; limit: number }
  | { isSaved: false; reason: "storage-error" };

export type ImportCalendarDataResult =
  | { isImported: true; data: CalendarData; isBackupKept: boolean }
  | { isImported: false; reason: "invalid" }
  | { isImported: false; reason: "too-large"; size: number; limit: number }
  | { isImported: false; reason: "storage-error" };

export type RestoreBackupResult =
  | { isRestored: true; data: CalendarData }
  | { isRestored: false; reason: "unavailable" | "storage-error" };

export type CalendarSettings = {
  basis: CalendarBasis;
};

/**
 * 1 世代保持分 (§9 保存) が復元候補になるか確認する。検証を通らない
 * 保持分は無いものとして扱う。
 *
 * @param storage - 保存先
 * @returns 復元できる場合は件数と書き出し日時、できない場合はその旨
 */
export function getBackupInfo(storage: KeyValueStorage): BackupInfo {
  const raw = storage.getItem(BACKUP_STORAGE_KEY);
  if (raw === null) return { isAvailable: false };
  const data = parseCalendarDataJson(raw);
  if (!data) return { isAvailable: false };
  return {
    isAvailable: true,
    itemCount: data.items.length,
    exportedAt: data.exportedAt,
  };
}

/**
 * 本体データを読み込む (§9 保存)。未保存なら空、本体が壊れている場合は
 * 勝手に初期化せず、復旧画面用に生データと保持分の状態を返す。
 *
 * @param storage - 保存先
 * @param now - 空データの生成時刻。既定は現在時刻
 * @returns 読み込み結果
 */
export function loadCalendarData(
  storage: KeyValueStorage,
  now: Date = new Date(),
): LoadCalendarDataResult {
  const raw = storage.getItem(DATA_STORAGE_KEY);
  if (raw === null) {
    return { status: "empty", data: createEmptyCalendarData(now) };
  }
  const data = parseCalendarDataJson(raw);
  if (!data) {
    return { status: "corrupt", raw, backup: getBackupInfo(storage) };
  }
  return { status: "ok", data };
}

/**
 * 本体データを保存する (§9 保存)。`exportedAt` は保存時刻で更新し、
 * JSON 文字列で 200 万文字を超える場合は書き込む前に拒否する。
 *
 * @param storage - 保存先
 * @param data - 保存する共通データ
 * @param now - 保存時刻。既定は現在時刻
 * @returns 保存結果
 * @throws {@link RangeError} 共通データ形式として不正な場合
 */
export function saveCalendarData(
  storage: KeyValueStorage,
  data: CalendarData,
  now: Date = new Date(),
): SaveCalendarDataResult {
  const normalized = parseCalendarData({
    ...data,
    exportedAt: now.toISOString(),
  });
  if (!normalized) {
    throw new RangeError("共通データ形式として不正なデータ");
  }
  const text = JSON.stringify(normalized);
  if (text.length > MAX_DATA_LENGTH) {
    return {
      isSaved: false,
      reason: "too-large",
      size: text.length,
      limit: MAX_DATA_LENGTH,
    };
  }
  try {
    storage.setItem(DATA_STORAGE_KEY, text);
  } catch {
    return { isSaved: false, reason: "storage-error" };
  }
  return { isSaved: true, data: normalized };
}

/**
 * ファイルの内容で本体を完全上書きする (§10 エクスポート/インポート)。
 * §8.2 検証を全件通してから書き込み、不正な場合は現在のデータを変え
 * ない。上書き前の本体は、前データと新データの合計が 240 万文字以内の
 * 場合のみ 1 世代保持する。保持できない場合は古い保持分も消し、直後に
 * 戻せるものだけを残す。
 *
 * @param storage - 保存先
 * @param text - ファイルの内容
 * @param now - 保存時刻。既定は現在時刻
 * @returns インポート結果
 */
export function importCalendarData(
  storage: KeyValueStorage,
  text: string,
  now: Date = new Date(),
): ImportCalendarDataResult {
  if (text.length > MAX_DATA_LENGTH) {
    return {
      isImported: false,
      reason: "too-large",
      size: text.length,
      limit: MAX_DATA_LENGTH,
    };
  }
  const data = parseCalendarDataJson(text);
  if (!data) return { isImported: false, reason: "invalid" };
  const nextData = { ...data, exportedAt: now.toISOString() };
  const nextText = JSON.stringify(nextData);
  if (nextText.length > MAX_DATA_LENGTH) {
    return {
      isImported: false,
      reason: "too-large",
      size: nextText.length,
      limit: MAX_DATA_LENGTH,
    };
  }

  const previousText = storage.getItem(DATA_STORAGE_KEY);
  // 壊れた本体を保持分へ移すと正常な保持分を失うため、検証を通る
  // 前データだけを保持する。
  const isBackupKept =
    previousText !== null &&
    parseCalendarDataJson(previousText) !== null &&
    previousText.length + nextText.length <= MAX_BACKUP_TOTAL_LENGTH;

  const originalBackup = storage.getItem(BACKUP_STORAGE_KEY);
  try {
    if (isBackupKept) {
      storage.setItem(BACKUP_STORAGE_KEY, previousText as string);
    } else {
      storage.removeItem(BACKUP_STORAGE_KEY);
    }
    storage.setItem(DATA_STORAGE_KEY, nextText);
  } catch {
    // 失敗時は保持分を開始前の状態へ戻し、既存の復元手段を失わない。
    try {
      if (originalBackup !== null) {
        storage.setItem(BACKUP_STORAGE_KEY, originalBackup);
      } else {
        storage.removeItem(BACKUP_STORAGE_KEY);
      }
    } catch {
      // ロールバックも失敗した場合はこれ以上できることがない。
    }
    return { isImported: false, reason: "storage-error" };
  }
  return {
    isImported: true,
    data: nextData,
    isBackupKept,
  };
}

/**
 * 1 世代保持分から本体を復元する (§9 保存)。§8.2 検証と同じ検証を
 * 通し、通ったら本体へ書き戻して保持分は消す。
 *
 * @param storage - 保存先
 * @returns 復元結果
 */
export function restoreBackup(storage: KeyValueStorage): RestoreBackupResult {
  const raw = storage.getItem(BACKUP_STORAGE_KEY);
  if (raw === null) return { isRestored: false, reason: "unavailable" };
  const data = parseCalendarDataJson(raw);
  if (!data) return { isRestored: false, reason: "unavailable" };
  try {
    storage.setItem(DATA_STORAGE_KEY, raw);
    storage.removeItem(BACKUP_STORAGE_KEY);
  } catch {
    return { isRestored: false, reason: "storage-error" };
  }
  return { isRestored: true, data };
}

/**
 * 本体を空のデータで初期化し、1 世代保持分も消す。復旧画面で利用者が
 * 初期化を選んだ場合にだけ呼ぶ (§9 保存)。
 *
 * @param storage - 保存先
 * @param now - 保存時刻。既定は現在時刻
 * @returns 保存結果
 */
export function resetCalendarData(
  storage: KeyValueStorage,
  now: Date = new Date(),
): SaveCalendarDataResult {
  const result = saveCalendarData(storage, createEmptyCalendarData(now), now);
  if (result.isSaved) {
    try {
      storage.removeItem(BACKUP_STORAGE_KEY);
    } catch {
      return { isSaved: false, reason: "storage-error" };
    }
  }
  return result;
}

/**
 * 表示基準の設定を読み込む (§9 保存)。設定が無い場合や壊れている場合は
 * 復旧画面を出さず、初期値の太陽暦基準を返す。
 *
 * @param storage - 保存先
 * @returns 表示基準の設定
 */
export function loadCalendarSettings(
  storage: KeyValueStorage,
): CalendarSettings {
  const raw = storage.getItem(SETTINGS_STORAGE_KEY);
  if (raw === null) return { basis: "solar" };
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
      return { basis: (value as { basis: CalendarBasis }).basis };
    }
  } catch {
    // 壊れた設定は初期値で起動し、次回変更時に上書きする。
  }
  return { basis: "solar" };
}

/**
 * 表示基準の設定を保存する (§9 保存)。
 *
 * @param storage - 保存先
 * @param settings - 保存する設定
 * @throws {@link RangeError} 表示基準が太陽暦でも世界樹歴でもない場合
 */
export function saveCalendarSettings(
  storage: KeyValueStorage,
  settings: CalendarSettings,
): void {
  if (settings.basis !== "solar" && settings.basis !== "etrian") {
    throw new RangeError(`不正な表示基準: ${settings.basis}`);
  }
  storage.setItem(
    SETTINGS_STORAGE_KEY,
    JSON.stringify({ basis: settings.basis }),
  );
}
