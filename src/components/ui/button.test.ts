import { describe, expect, test } from "vitest";
import { buttonVariants } from "./button";

describe("ボタンのホバー表示", () => {
  test.each([
    "default",
    "outline",
    "secondary",
    "ghost",
    "destructive",
    "link",
  ] as const)(
    "variant が %s のとき、クラスを確認すると、ホバーは有効なボタンだけに付く",
    (variant) => {
      // Given
      const classes = buttonVariants({ variant });

      // When
      const hasEnabledHover = classes.includes("[&:not(:disabled)]:hover:");
      const remainingClasses = classes.replace(
        /\[&:not\(:disabled\)\]:hover:/g,
        "",
      );
      const hasBareHover = /(^|\s)(dark:)?hover:/.test(remainingClasses);

      // Then
      expect(hasEnabledHover).toBe(true);
      expect(hasBareHover).toBe(false);
    },
  );
});
