# 冒険者の暦

世界樹の迷宮シリーズの暦と太陽暦を相互に確認して遊べるウェブアプリです。現在は開発中です。設定値はブラウザの [localStorage](https://developer.mozilla.org/ja/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API) にのみ保存し、サーバーへは送信しません。

## 公開 URL

- <https://etrian-calendar.kem198.net> (準備中)

## 主な機能

- 現在の太陽暦と世界樹歴の表示
- 太陽暦と世界樹歴の相互変換
- 太陽暦基準 / 世界樹歴基準の月カレンダー (月移動、基準の切り替え、表示基準の保存と復元)

仕様の詳細は [仕様書](docs/specification.md) を参照してください。

## ローカル環境での実行

### 必須

- [Node.js](https://nodejs.org/ja) v24.x.x 以上

### 推奨

- [Volta](https://volta.sh/)
- Unix 系 OS (WSL / Linux / macOS)

### 環境構築

```shell
git clone https://github.com/kem198/etrian-calendar.git
cd etrian-calendar
npm ci
npx playwright install chromium # E2E 用、初回のみ
```

### 検証

```shell
npm run lint
npm run typecheck
npm run format:check
npm run test
npm run e2e
```

### 起動

```shell
npm run dev # 開発用サーバ

npm run build
npm run start # 本番用サーバ
```

## 使用技術

### 言語

- [TypeScript](https://www.typescriptlang.org/)

### フレームワーク

- [Next.js](https://nextjs.org/)

### UI 構築

- [React](https://react.dev/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Noto Sans JP](https://fonts.google.com/noto/specimen/Noto+Sans+JP) (自己ホスト)

### テスト・CI

- [Vitest](https://vitest.dev/)
- [Playwright](https://playwright.dev/)
- [ESLint](https://eslint.org/)
- [Prettier](https://prettier.io/)
- [GitHub Actions](https://github.com/features/actions)

### コードレビュー

- [Gemini Code Assist on GitHub](https://docs.cloud.google.com/gemini/docs/code-review/review-repo-code?hl=ja)

### ドメイン管理・ホスティング

- [Xserver Domain](https://www.xdomain.ne.jp/)
- [Vercel](https://vercel.com/)

## 権利表記

本アプリは、以下の作品と先行アプリからインスピレーションを受けて作成した非公式のファンアプリです。

- [『世界樹の迷宮』シリーズ](https://sq-atlus.jp/)
- [太陽暦→世界樹暦](https://gsv.xii.jp/tools/sqc/)

各権利者から権利に関する申し出があり、合意に至らなかった場合は、速やかに公開を取り下げます。

## 参考文献

- [Etrian Odyssey Wiki「Time」](https://etrian.fandom.com/wiki/Time)
- [ピクシブ百科事典「世界樹暦」](https://dic.pixiv.net/a/世界樹暦)
- [SQ 用語辞典「世界樹世界の暦 (設定)」](https://w.atwiki.jp/yougosq/pages/1305.html)

## ライセンス

[MIT License](LICENSE)

MIT License は本リポジトリのコードと文書に適用されるもので、暦の名称そのものの権利を主張するものではありません。
