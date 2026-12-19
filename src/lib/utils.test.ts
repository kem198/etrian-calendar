import { describe, expect, test } from "vitest";
import { cn } from "@/lib/utils";

describe("クラス名の結合", () => {
  test("真のクラス名と偽の値があるとき、クラス名を結合すると、真のクラス名だけが残る", () => {
    // Given
    const classNames = ["a", false && "b", "c"];

    // When
    const result = cn(...classNames);

    // Then
    expect(result).toBe("a c");
  });
});
