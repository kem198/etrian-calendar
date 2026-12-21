/**
 * ユーザー向けの更新履歴。
 *
 * - 新しい版を先頭に足す。
 * - メジャーバージョン 0 は、まだ実験中という意味合い。
 */
export const CHANGELOG = [
  {
    version: "v0.1.0",
    date: "2026-12-21",
    changes: ["アプリを公開しました。"],
  },
] as const;
