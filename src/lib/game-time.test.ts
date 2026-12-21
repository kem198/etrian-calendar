import { describe, expect, test } from "vitest";
import { gameTimeOf } from "./game-time";

describe("ゲーム内時間への変換", () => {
  test.each([
    [new Date(2026, 11, 21, 6, 59), "night"],
    [new Date(2026, 11, 21, 7, 0), "morning"],
    [new Date(2026, 11, 21, 9, 59), "morning"],
    [new Date(2026, 11, 21, 10, 0), "daytime"],
    [new Date(2026, 11, 21, 15, 59), "daytime"],
    [new Date(2026, 11, 21, 16, 0), "evening"],
    [new Date(2026, 11, 21, 18, 59), "evening"],
    [new Date(2026, 11, 21, 19, 0), "night"],
  ] as const)(
    "時刻が %s のとき、ゲーム内時間へ変換すると、時間帯は %s になる",
    (date, expected) => {
      // Given
      const input = date;

      // When
      const result = gameTimeOf(input);

      // Then
      expect(result.period).toBe(expected);
    },
  );

  test.each([
    [new Date(2026, 11, 21, 0, 0), "am", 12],
    [new Date(2026, 11, 21, 7, 0), "am", 7],
    [new Date(2026, 11, 21, 12, 0), "pm", 12],
    [new Date(2026, 11, 21, 13, 0), "pm", 1],
    [new Date(2026, 11, 21, 17, 34), "pm", 5],
  ] as const)(
    "時刻が %s のとき、ゲーム内時間へ変換すると、%s %s 時になる",
    (date, expectedAmPm, expectedHour) => {
      // Given
      const input = date;

      // When
      const result = gameTimeOf(input);

      // Then
      expect(result.amPm).toBe(expectedAmPm);
      expect(result.hour).toBe(expectedHour);
    },
  );
});
