import { describe, expect, test } from "vitest";
import {
  loadCalendarBasis,
  saveCalendarBasis,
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
  };
}

describe("表示基準の設定", () => {
  test("設定が無いとき、読み込むと、世界樹暦基準になる", () => {
    // Given
    const storage = memoryStorage();

    // When
    const result = loadCalendarBasis(storage);

    // Then
    expect(result).toBe("etrian");
  });

  test("設定が壊れているとき、読み込むと、初期値で起動できる", () => {
    // Given
    const storage = memoryStorage({ [SETTINGS_STORAGE_KEY]: "{broken" });

    // When
    const result = loadCalendarBasis(storage);

    // Then
    expect(result).toBe("etrian");
  });

  test("太陽暦基準が保存されているとき、読み込むと、太陽暦基準が戻る", () => {
    // Given
    const storage = memoryStorage({
      [SETTINGS_STORAGE_KEY]: JSON.stringify({ basis: "solar" }),
    });

    // When
    const result = loadCalendarBasis(storage);

    // Then
    expect(result).toBe("solar");
  });

  test("世界樹暦基準に変えたとき、保存して読み込むと、世界樹暦基準が戻る", () => {
    // Given
    const storage = memoryStorage();

    // When
    saveCalendarBasis(storage, "etrian");
    const result = loadCalendarBasis(storage);

    // Then
    expect(result).toBe("etrian");
  });
});
