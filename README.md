# 冒険者の暦

世界樹の迷宮シリーズの暦と太陽暦を相互に確認して遊べるウェブアプリです。現在は開発中です。

- 公開予定の URL: <https://etrian-calendar.kem198.net> (準備中)
- 設定値はブラウザの [localStorage](https://developer.mozilla.org/ja/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API) にのみ保存し、サーバーへは送信しません

## 主な機能

- 現在の太陽暦と世界樹歴の表示
- 太陽暦と世界樹歴の相互変換
- 太陽暦基準 / 世界樹歴基準の月カレンダー (月移動、基準の切り替え、表示基準の保存と復元)

仕様の詳細は [仕様書](docs/specification.md) を参照してください。

## ローカル環境での実行

- 必須: [Node.js](https://nodejs.org/ja) v24.x.x 以上
- 推奨: [Volta](https://volta.sh/)、Unix 系 OS (WSL / Linux / macOS)

```shell
git clone https://github.com/kem198/etrian-calendar.git
cd etrian-calendar
npm ci

# 検証 (lint・型・整形・単体テスト)
npm run lint
npm run typecheck
npm run format:check
npm run test

# E2E テスト (初回のみブラウザをインストール)
npx playwright install chromium
npm run e2e
```

開発用サーバと本番用ビルド・サーバは常駐するため、検証コマンドとは分けて実行します。

```shell
npm run dev

npm run build
npm run start
```

## 使用技術

- 言語: [TypeScript](https://www.typescriptlang.org/)
- フレームワーク: [Next.js](https://nextjs.org/)
- UI 構築: [React](https://react.dev/)、[shadcn/ui](https://ui.shadcn.com/)、[Tailwind CSS](https://tailwindcss.com/)、[Noto Sans JP](https://fonts.google.com/noto/specimen/Noto+Sans+JP) (自己ホスト)
- テスト・CI: [Vitest](https://vitest.dev/)、[Playwright](https://playwright.dev/)、[ESLint](https://eslint.org/)、[Prettier](https://prettier.io/)、[GitHub Actions](https://github.com/features/actions)
- コードレビュー: [Gemini Code Assist on GitHub](https://docs.cloud.google.com/gemini/docs/code-review/review-repo-code?hl=ja)
- ドメイン管理・ホスティング: [Xserver Domain](https://www.xdomain.ne.jp/)、[Vercel](https://vercel.com/)

## ライセンス

[MIT License](LICENSE)

MIT License は本リポジトリのコードと文書に適用されるもので、暦の名称そのものの権利を主張するものではありません。
