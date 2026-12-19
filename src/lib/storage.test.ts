import { describe, expect, test } from "vitest";
import type { CalendarData } from "./data";
import {
  BACKUP_STORAGE_KEY,
  DATA_STORAGE_KEY,
  getBackupInfo,
  importCalendarData,
  loadCalendarData,
  loadCalendarSettings,
  MAX_DATA_LENGTH,
  resetCalendarData,
  restoreBackup,
  saveCalendarData,
  saveCalendarSettings,
  SETTINGS_STORAGE_KEY,
  type KeyValueStorage,
} from "./storage";

function memoryStorage(
  initial: Record<string, string> = {},
): KeyValueStorage & {
  values: Map<string, string>;
} {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  };
}

function dataWithTitle(title: string): CalendarData {
  return {
    format: "etrian-calendar",
    version: 1,
    exportedAt: "2026-12-19T03:18:21.000Z",
    items: [
      {
        id: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
        type: "schedule",
        title,
        date: "2026-12-25",
        time: "18:00",
        memo: "",
        createdAt: "2026-12-19T03:18:21.000Z",
        updatedAt: "2026-12-19T03:18:21.000Z",
      },
    ],
  };
}

describe("本体データの保存と読み込み", () => {
  test("何も保存されていないとき、読み込むと、空のデータになる", () => {
    // Given
    const storage = memoryStorage();

    // When
    const result = loadCalendarData(storage);

    // Then
    expect(result.status).toBe("empty");
    if (result.status !== "corrupt") {
      expect(result.data.items).toEqual([]);
    }
  });

  test("日時が 2026-12-19 12:00 のとき、保存して読み込むと、同じ内容が戻る", () => {
    // Given
    const storage = memoryStorage();
    const data = dataWithTitle("樹海を踏破した日");

    // When
    const saved = saveCalendarData(
      storage,
      data,
      new Date("2026-12-19T03:00:00.000Z"),
    );
    const loaded = loadCalendarData(storage);

    // Then
    expect(saved.isSaved).toBe(true);
    expect(loaded.status).toBe("ok");
    if (loaded.status === "ok") {
      expect(loaded.data.items[0].title).toBe("樹海を踏破した日");
      expect(loaded.data.exportedAt).toBe("2026-12-19T03:00:00.000Z");
    }
  });

  test("本体が壊れているとき、読み込むと、初期化されず復旧用の状態が返る", () => {
    // Given
    const backup = JSON.stringify(dataWithTitle("前回"));
    const storage = memoryStorage({
      [DATA_STORAGE_KEY]: "{broken",
      [BACKUP_STORAGE_KEY]: backup,
    });

    // When
    const result = loadCalendarData(storage);

    // Then
    expect(result).toMatchObject({
      status: "corrupt",
      raw: "{broken",
      backup: { isAvailable: true, itemCount: 1 },
    });
    expect(storage.values.get(DATA_STORAGE_KEY)).toBe("{broken");
  });

  test("上限を超えるデータのとき、保存すると、書き込まれずに拒否される", () => {
    // Given
    const storage = memoryStorage();
    const data = dataWithTitle("樹海を踏破した日");
    data.items = Array.from({ length: 1200 }, (_, index) => ({
      ...data.items[0],
      id: `9b1deb4d-3b7d-4bad-9bdd-${String(index).padStart(12, "0")}`,
      memo: "あ".repeat(2000),
    }));

    // When
    const result = saveCalendarData(storage, data);

    // Then
    expect(result).toMatchObject({ isSaved: false, reason: "too-large" });
    if (!result.isSaved && result.reason === "too-large") {
      expect(result.size).toBeGreaterThan(MAX_DATA_LENGTH);
    }
    expect(storage.values.has(DATA_STORAGE_KEY)).toBe(false);
  });
});

describe("上書きインポートと 1 世代保持", () => {
  test("既存データがあるとき、正常なファイルをインポートすると、上書きされ前データが保持される", () => {
    // Given
    const previous = JSON.stringify(dataWithTitle("前回"));
    const storage = memoryStorage({ [DATA_STORAGE_KEY]: previous });
    const next = JSON.stringify(dataWithTitle("ギルド結成日"));

    // When
    const result = importCalendarData(
      storage,
      next,
      new Date("2026-12-19T03:00:00.000Z"),
    );

    // Then
    expect(result).toMatchObject({ isImported: true, isBackupKept: true });
    expect(storage.values.get(BACKUP_STORAGE_KEY)).toBe(previous);
    const loaded = loadCalendarData(storage);
    expect(loaded.status).toBe("ok");
    if (loaded.status === "ok") {
      expect(loaded.data.items[0].title).toBe("ギルド結成日");
    }
  });

  test("不正なファイルのとき、インポートすると、現在のデータは変わらない", () => {
    // Given
    const previous = JSON.stringify(dataWithTitle("前回"));
    const storage = memoryStorage({ [DATA_STORAGE_KEY]: previous });

    // When
    const result = importCalendarData(storage, "{broken");

    // Then
    expect(result).toMatchObject({ isImported: false, reason: "invalid" });
    expect(storage.values.get(DATA_STORAGE_KEY)).toBe(previous);
    expect(storage.values.has(BACKUP_STORAGE_KEY)).toBe(false);
  });

  test("保持できる容量を超えるとき、インポートすると、上書きはされるが前データは保持されない", () => {
    // Given
    const previousData = dataWithTitle("前回");
    previousData.items[0].memo = "あ".repeat(2000);
    previousData.items = Array.from({ length: 500 }, (_, index) => ({
      ...previousData.items[0],
      id: `9b1deb4d-3b7d-4bad-9bdd-${String(index).padStart(12, "0")}`,
    }));
    const previous = JSON.stringify(previousData);
    const storage = memoryStorage({
      [DATA_STORAGE_KEY]: previous,
      [BACKUP_STORAGE_KEY]: JSON.stringify(dataWithTitle("古い保持分")),
    });
    const nextData = dataWithTitle("ギルド結成日");
    nextData.items[0].memo = "あ".repeat(2000);
    nextData.items = Array.from({ length: 700 }, (_, index) => ({
      ...nextData.items[0],
      id: `1b9d6bcd-bbfd-4b2d-9b5d-${String(index).padStart(12, "0")}`,
    }));

    // When
    const result = importCalendarData(storage, JSON.stringify(nextData));

    // Then
    expect(result).toMatchObject({ isImported: true, isBackupKept: false });
    expect(storage.values.has(BACKUP_STORAGE_KEY)).toBe(false);
  });

  test("上限を超えるファイルのとき、インポートすると、読み込まずに拒否される", () => {
    // Given
    const storage = memoryStorage();
    const text = " ".repeat(MAX_DATA_LENGTH + 1);

    // When
    const result = importCalendarData(storage, text);

    // Then
    expect(result).toMatchObject({ isImported: false, reason: "too-large" });
    expect(storage.values.has(DATA_STORAGE_KEY)).toBe(false);
  });

  test("書き込みに失敗するとき、インポートすると、既存の保持分は失われない", () => {
    // Given
    const previous = JSON.stringify(dataWithTitle("前回"));
    const backup = JSON.stringify(dataWithTitle("保持分"));
    const storage = memoryStorage({
      [DATA_STORAGE_KEY]: previous,
      [BACKUP_STORAGE_KEY]: backup,
    });
    const failingStorage = {
      ...storage,
      setItem: (key: string, value: string) => {
        if (key === DATA_STORAGE_KEY) throw new Error("容量不足");
        storage.setItem(key, value);
      },
    };

    // When
    const result = importCalendarData(
      failingStorage,
      JSON.stringify(dataWithTitle("ギルド結成日")),
    );

    // Then
    expect(result).toMatchObject({
      isImported: false,
      reason: "storage-error",
    });
    expect(storage.values.get(DATA_STORAGE_KEY)).toBe(previous);
    expect(storage.values.get(BACKUP_STORAGE_KEY)).toBe(backup);
  });

  test("保持分があるとき、復元すると、本体へ戻り保持分は消える", () => {
    // Given
    const backup = JSON.stringify(dataWithTitle("前回"));
    const storage = memoryStorage({
      [DATA_STORAGE_KEY]: JSON.stringify(dataWithTitle("現在")),
      [BACKUP_STORAGE_KEY]: backup,
    });

    // When
    const result = restoreBackup(storage);

    // Then
    expect(result.isRestored).toBe(true);
    expect(storage.values.get(DATA_STORAGE_KEY)).toBe(backup);
    expect(storage.values.has(BACKUP_STORAGE_KEY)).toBe(false);
  });

  test("保持分が壊れているとき、確認すると、復元候補に出ず復元もできない", () => {
    // Given
    const storage = memoryStorage({
      [DATA_STORAGE_KEY]: JSON.stringify(dataWithTitle("現在")),
      [BACKUP_STORAGE_KEY]: "{broken",
    });

    // When
    const info = getBackupInfo(storage);
    const result = restoreBackup(storage);

    // Then
    expect(info.isAvailable).toBe(false);
    expect(result.isRestored).toBe(false);
  });

  test("復旧で初期化を選んだとき、初期化すると、空のデータになり保持分も消える", () => {
    // Given
    const storage = memoryStorage({
      [DATA_STORAGE_KEY]: "{broken",
      [BACKUP_STORAGE_KEY]: JSON.stringify(dataWithTitle("前回")),
    });

    // When
    const result = resetCalendarData(
      storage,
      new Date("2026-12-19T03:00:00.000Z"),
    );

    // Then
    expect(result.isSaved).toBe(true);
    expect(loadCalendarData(storage).status).toBe("ok");
    expect(storage.values.has(BACKUP_STORAGE_KEY)).toBe(false);
  });
});

describe("表示基準の設定", () => {
  test("設定が無いとき、読み込むと、太陽暦基準になる", () => {
    // Given
    const storage = memoryStorage();

    // When
    const result = loadCalendarSettings(storage);

    // Then
    expect(result).toEqual({ basis: "solar" });
  });

  test("設定が壊れているとき、読み込むと、初期値で起動できる", () => {
    // Given
    const storage = memoryStorage({ [SETTINGS_STORAGE_KEY]: "{broken" });

    // When
    const result = loadCalendarSettings(storage);

    // Then
    expect(result).toEqual({ basis: "solar" });
  });

  test("世界樹歴基準に変えたとき、保存して読み込むと、世界樹歴基準が戻る", () => {
    // Given
    const storage = memoryStorage();

    // When
    saveCalendarSettings(storage, { basis: "etrian" });
    const result = loadCalendarSettings(storage);

    // Then
    expect(result).toEqual({ basis: "etrian" });
  });
});
