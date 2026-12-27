import { useEffect, type CSSProperties } from "react";
import type { etrianMonthTheme } from "@/lib/calendar";

type EtrianTheme = ReturnType<typeof etrianMonthTheme>;

// テーマ色と CSS 変数の対応。設定と解除で同じ一覧を使う
const THEME_VARIABLES = [
  ["--etrian-page-background", "pageBackground"],
  ["--etrian-grid-color", "gridColor"],
  ["--etrian-dark-color", "darkColor"],
  ["--etrian-deep-color", "deepColor"],
  ["--etrian-pale-color", "paleColor"],
  ["--etrian-header-top", "headerTop"],
  ["--etrian-header-middle", "headerMiddle"],
  ["--etrian-header-bottom", "headerBottom"],
  ["--etrian-header-text-top", "headerTextTop"],
  ["--etrian-header-text-middle", "headerTextMiddle"],
  ["--etrian-header-text-bottom", "headerTextBottom"],
] as const satisfies readonly (readonly [string, keyof EtrianTheme])[];

/**
 * 今日の月のテーマ色をページ全体へ適用する。
 *
 * - テーマ変数はページ全体で使うため、html 要素に置いて継承させる。
 * - テーマが未確定の間は何もしない。
 *
 * @param theme - 今日の月のテーマ色。未確定なら `null`
 */
export function useEtrianTheme(theme: EtrianTheme | null): void {
  useEffect(() => {
    if (theme === null) {
      return;
    }
    const page = document.documentElement;
    for (const [variable, key] of THEME_VARIABLES) {
      page.style.setProperty(variable, theme[key]);
    }
    // 月テーマの格子は従来の濃さのまま。既定地 (対応表) だけ薄くする
    page.style.setProperty("--etrian-grid-alpha", "20%");
    return () => {
      for (const [variable] of THEME_VARIABLES) {
        page.style.removeProperty(variable);
      }
      page.style.removeProperty("--etrian-grid-alpha");
    };
  }, [theme]);
}

/**
 * 月カレンダーの section に置くテーマ色のスタイルを返す。
 *
 * - html 要素への適用は描画後になるため、カレンダー内で使う色は
 *   section にも置いて最初の描画から揃える。
 *
 * @param theme - 今日の月のテーマ色
 * @returns section の style
 */
export function etrianThemeSectionStyle(theme: EtrianTheme): CSSProperties {
  return {
    "--etrian-dark-color": theme.darkColor,
    "--etrian-deep-color": theme.deepColor,
    "--etrian-pale-color": theme.paleColor,
    borderColor: theme.darkColor,
  } as CSSProperties;
}
