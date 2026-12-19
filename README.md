# 冒険者の暦

冒険者の暦は、世界樹の迷宮シリーズの暦と太陽暦を相互に確認・管理して遊べるウェブアプリです。現在は開発中で、実装済みの機能は下記のとおりです。登録内容はブラウザの [localStorage](https://developer.mozilla.org/ja/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API) に保存する予定で、サーバーへは送信しません。

## 公開予定の URL

- <https://etrian-calendar.kem198.net> (準備中)

## 主な機能

実装済み:

- 現在の太陽暦と世界樹歴の表示
- 太陽暦と世界樹歴の相互変換

初回リリースに含める予定:

- 太陽暦基準 / 世界樹歴基準の月カレンダー (月移動、基準の切り替え、表示基準の保存と復元)

次回以降に提供する予定:

- 項目の作成・編集・削除 (毎年繰り返すかどうかを指定可能)
- JSON 形式によるエクスポート・インポート (完全上書き)
- PWA インストールとオフライン対応
- サーバー保存版を自分で作るための公開プロンプト (アプリ内ヘルプからコピー可能)

仕様の詳細は [仕様書](docs/specification.md) を参照してください。

## データの扱い

以下は次回以降に提供する予定の機能に関する説明です。

- 項目は利用者のブラウザ内にのみ保存され、サーバーへ送信されません。
- ブラウザのデータ削除や長期間の未使用で消える可能性があるため、定期的なエクスポートをおすすめします。
- 端末間同期が欲しい場合は、公開プロンプトを使って自分の Muse などにサーバー保存版のミニアプリを作らせることができます。ウェブ版とミニアプリ版は共通の JSON 形式でデータを移せます。

## ローカル環境での実行

### 必須

- [Node.js](https://nodejs.org/ja) v24.x.x 以上

### 推奨

- [Volta](https://volta.sh/)
- Unix 系 OS (WSL / Linux / macOS)

### 実行までの手順

```shell
# リポジトリの Clone
git clone https://github.com/kem198/etrian-calendar.git
cd etrian-calendar

# パッケージのインストール
npm ci

# 検証 (lint・型・整形・単体テスト)
npm run lint
npm run typecheck
npm run format:check
npm run test
```

E2E テストは、初回のみ Playwright のブラウザをインストールしてから実行します。

```shell
npx playwright install chromium
npm run e2e
```

開発用ローカルサーバは常駐するため、検証コマンドとは分けて実行します。

```shell
npm run dev
```

本番用ビルドと本番用ローカルサーバの起動も同様に分けて実行します。

```shell
npm run build
npm run start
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

## ライセンス

[MIT License](LICENSE)

MIT License は本リポジトリのコードと文書に適用されるもので、暦の名称そのものの権利を主張するものではありません。
