<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# AI Agent Instructions

## 正本

- 開発文書の正本はリポジトリ内。仕様は [docs/specification.md](docs/specification.md)、作業方針は本ファイルと [.github/instructions/](.github/instructions/) が正本。作業前に、作業に関連する仕様と instructions を確認する。ローカル指示書や外部メモと矛盾したらリポジトリ内を優先し、矛盾は報告する。

## 基本方針

- 回答・説明は日本語で行う。
- コード作成の基本方針は [Next.js](https://nextjs.org/) のベストプラクティスに揃える。コードの詳細や振る舞いは、[shadcn/ui](https://ui.shadcn.com/) のコンポーネントの設計思想や仕組みを参考にする。
- コードの振る舞いが変わらない (どちらでもよい) 選択で迷ったり議論が発生したときは、Next.js や shadcn/ui の思想・生成物の形にそろえる。
- 変更前に既存コード・設計・命名規則・API・実装パターン・テストを確認する。
- 最小限の変更に限定し、無関係な変更や不要なリファクタリングを避ける。
- 生成するコードでは、export する関数と意図が読み取りにくい関数に TSDoc を付ける。目的・引数・戻り値・例外を書き、型で分かることの繰り返しは避ける。名前で意図が分かる内部関数とテストコード内の関数は対象外。export する関数の TSDoc 有無は lint (`jsdoc/require-jsdoc`) で担保する。
- 推測で実装せず、必要な情報が不足している場合は確認する。作業中に微妙な点があれば、その時点で報告してユーザーが判断する。
- 外部連携や URI のような仕様は、公式ドキュメントで裏を取る。公式に無いものは無いと言う。

## ブランチとプルリクエスト

- 開発中のブランチは main と種別接頭辞に分ける。
  - `feature/○○`: 機能追加
  - `fix/○○`: バグ修正
  - `docs/○○`: 文書のみの変更
  - `chore/○○`: 設定・依存・雑務
- ブランチ上の作業でプルリクエストの内容と差分が出た場合は、プルリクエスト本文も自動で更新する。軽微な差分であれば不要。
- プルリクエスト本文やレビューコメントへリンクを無理に付けない。最新情報を当たった場合など、必要な時のみ公式ドキュメント等へのリンクを掲載する。
- As-Is / To-Be は利用者から見える変化で書く。比較に意味がない変更では「該当なし」と書く。検証は済・未を分け、未実行は未実行と書く。

## テスト方針

- テスト方針はハイブリッド (二重ループ)。外側は BDD / ATDD で、利用者の振る舞いをシナリオ化し [Playwright](https://playwright.dev/) E2E で検証する。対象は主要フロー (今日の暦表示、基準切り替え、予定・記念日の追加、エクスポート / インポート、破損時の復旧画面等) に絞る。
- 内側は TDD で、暦変換・記念日の発生日・セルの月名表示・データ検証等の核を [Vitest](https://vitest.dev/) 単体で詳細に詰める。
- 進め方は、機能ごとに受け入れシナリオを決めて E2E を赤くし、内側を単体 TDD で実装して、最後に E2E を緑にする。Cucumber / Gherkin 専用フレームワークは導入せず、Playwright のテスト名と test.step を日本語シナリオ形式 (前提 / 操作 / 期待) にする。
- 単体テストは対象ファイルの隣に並べる (colocation)。例: src/lib/calendar.ts に対して src/lib/calendar.test.ts。E2E は e2e/ に外置きする。
- ふるまいのテスト (単体・E2E とも) は `// Given` `// When` `// Then` コメントでブロックを分け、各ブロックの役割を分ける。テストタイトルも同じ構造の文章にする。長くなりすぎる場合は適宜詰める。E2E の `test.step` は Given = 前提、When = 操作、Then = 期待に対応させる。 Arrange / Act / Assert (3A) とは混ぜず、Given / When / Then に統一する。表形式 (test.each 等) の大量ケースは、タイトルで構造を示し、ブロックは 1 セットでよい。smoke テストは対象外。タイトルの日時は `YYYY-MM-DD HH:mm` 形式で詰める。例:「日時が 2026-12-19 16:49 のとき、トップページを開くと、今日の太陽暦と世界樹歴が表示される」。
- Assert を不当に弱めたり、テストを削除・スキップしたりしない。未実行のテストを成功済みと報告しない。

## レビュー体制

- AI レビューは gemini-code-assist。PR 作成時に自動で付く。
- レビューに対する再レビュー依頼、質問、回答は assistant 自身で行う。再レビュー依頼はコード変更が実質的な時だけ出し、文言修正やテスト書き換えのみでは出さない。再レビュー時は重複スレッドが立つため、全スレッドの未返信確認まで行う。
- レビュースレッドで返信をもらうには @gemini-code-assist のメンションが必要。メインコメントでは /gemini review 等のコマンドを使う。
- 指摘は妥当性を検証してから対応する。前提が古い指摘には、必要に応じて公式根拠 URL を添えて反論する。リンクが散らばる場合はリスト形式にしてよい。
- 合意したレビュースレッドの Resolve は assistant が行わず、議論の URL を渡してユーザーが確認して閉じる。

## 完了時

変更後は以下を簡潔に説明する。

- 変更したファイル
- 変更内容
- 実行したテストと結果 (済・未を分ける)
