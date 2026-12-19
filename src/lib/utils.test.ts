import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("クラス名を結合し、偽の値を除外する", () => {
    expect(cn("a", false && "b", "c")).toBe("a c");
  });
});
