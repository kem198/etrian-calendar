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

- 開発文書の正本はリポジトリ内。目次は長い文書 (目安 150 行超) のみに付ける。仕様は [docs/specification.md](docs/specification.md)、作業方針は本ファイルと [.github/instructions/](.github/instructions/) が正本。作業前に、作業に関連する仕様と instructions を確認する。ローカル指示書や外部メモと矛盾したらリポジトリ内を優先し、矛盾は報告する。

## 基本方針

- 回答・説明は日本語で行う。
- コード作成の基本方針は [Next.js](https://nextjs.org/) のベストプラクティスに揃える。コードの詳細や振る舞いは、[shadcn/ui](https://ui.shadcn.com/) のコンポーネントの設計思想や仕組みを参考にする。
- コードの振る舞いが変わらない (どちらでもよい) 選択で迷ったり議論が発生したときは、Next.js や shadcn/ui の思想・生成物の形にそろえる。
- 変更前に既存コード・設計・命名規則・API・実装パターン・テストを確認する。
- 最小限の変更に限定し、無関係な変更や不要なリファクタリングを避ける。
- 必要になるまで作らない (YAGNI)。将来の拡張を理由にフィールド、型、抽象を先行させない。既存の関数などが将来的に使えそうな場合でも、未使用が確定した時点で削除し、必要になったタイミングで新しく実装する。
- 仕様書の振る舞いの約束は「ユーザーは〜できる」の利用者視点で書く。暦の定義など、ユーザーを主語にできないものはその限りでない。否定や保証の文は、正確さを優先して文ごとに判断する。
- 機能の範囲の正本は仕様書 §1.4 機能の範囲とする。
- ボタンは自前の共通ボタン (`src/components/button.tsx`) を使う。年月見出しのように形が特殊なものは例外とする。
- TSDoc は export する関数と意図が読み取りにくい関数に付ける。詳細は [.github/instructions/typescript.instructions.md](.github/instructions/typescript.instructions.md) を正とする。
- 推測で実装せず、必要な情報が不足している場合は確認する。作業中に微妙な点があれば、その時点で報告してユーザーが判断する。
- 外部連携や URI のような仕様は、公式ドキュメントで裏を取る。公式に無いものは無いと言う。

## 技術構成

- 依存更新は Dependabot を使う。構成の正本は package.json とする。
- 依存を更新する場合は公式手順と最新ドキュメントを確認し、手作業で古いバージョンを写さない。
- 暦変換は、UI と保存から切り離した純粋関数にする。
- 基本のフォントは sans とし、Noto Sans JP を Web フォントとして自己ホストする。next/font 等で自ドメインから配信し、外部 CDN へは接続しない。ウェイトは必要最小限に絞る。フォールバックは sans 系システムフォントとする。

## ブランチとプルリクエスト

- 開発中のブランチは main と種別接頭辞に分ける。
  - `feature/○○`: 機能追加
  - `fix/○○`: バグ修正
  - `docs/○○`: 文書のみの変更
  - `chore/○○`: 設定・依存・雑務
  - `style/○○`: 見た目の調整
- Dependabot が自動作成する `dependabot/○○` ブランチは上記の例外とする。
- 作業ブランチではコミットを積み、push 済みのコミットを amend や force push で書き換えない。未 push のローカルコミットの amend と、ユーザーが明示した時は例外とする。
- push の前に `npm run format` を実行する。
- ブランチ上の作業でプルリクエストの内容と差分が出た場合は、プルリクエスト本文も自動で更新する。軽微な差分であれば不要。
- プルリクエスト本文やレビューコメントへリンクを無理に付けない。最新情報を当たった場合など、必要な時のみ公式ドキュメント等へのリンクを掲載する。
- As-Is / To-Be はユーザー視点を基本にし、利用者の困りごとや体験の変化で書く。見た目の属性の説明 (例:「色の違いが弱い」) ではなく、利用者にとって何がどう変わるか (例:「時間帯の違いがわかりづらい」→「色を見れば時間帯が分かるようになり、迷わない」) を書く。実装名、ファイル名、クラス名は書かない。基本は各 1 行で簡潔に書き、操作や条件によって結果が変わる変更の時だけ、状態・操作・結果を添える。比較に意味がない変更では「該当なし」と書く。検証は済・未を分け、未実行は未実行と書く。

## テスト方針

詳細は [.github/instructions/testing.instructions.md](.github/instructions/testing.instructions.md) を正とする。

- テストの要否は 3 段階で判断する。約束 (仕様書の振る舞い、設定破損、操作不能、意味の変化) はテスト必須。振る舞いの小規模変更は、既存テストが守っていれば直接変更して緑を確認し、守られていなければ追加する。あしらい (色、余白、位置、動きの好み) は新規テスト不要で、プレビューと実機で確認する。判定に迷ったら「失敗したら誰が困るか」で決め、利用者が困るなら約束とする。
- テスト駆動で進める場合は、レッド・グリーン・リファクタリングのループごとに細かくコミットを切る。push はまとめてよいが、コミットの粒度は分ける。

## レビュー体制

- AI レビューは gemini-code-assist を主とする。PR 作成時に自動で付く。GitHub 向け Gemini Code Assist は 2027-03-31 に終了予定のため、代替レビュー体制をそれまでに決める。
- gemini-code-assist が利用制限に達してレビューや返信が得られない場合は、AI エージェントが GitHub Copilot code review へレビューを依頼する。依頼は専用ツール request_copilot_review を使う (reviewers 指定では付かなかった実績がある)。
- GitHub Copilot code review のスレッドに返信しても返事は来ないため、指摘は適用するか、理由を書いて Resolve 待ちにする。
- gemini-code-assist と GitHub Copilot code review のどちらも使えない場合は、CI の結果と AI エージェント自身の確認で進め、レビュー無しでマージするかどうかはユーザーが判断する。
- レビューに対する再レビュー依頼、質問、回答は AI エージェント自身で行う。再レビュー依頼は、実質的なコード変更があった時に原則 1 回だけ出す。文言修正やテスト書き換えのみでは出さない。2 回目以降は、1 回目の指摘への実質的な修正があった時に限る。再レビュー時は重複スレッドが立つため、全スレッドの未返信確認まで行う。
- レビュースレッドで返信をもらうには @gemini-code-assist のメンションが必要。メインコメントでは /gemini review 等のコマンドを使う。
- 指摘は妥当性を検証してから対応する。前提が古い指摘には、必要に応じて公式根拠 URL を添えて反論する。リンクが散らばる場合はリスト形式にしてよい。
- 合意したレビュースレッドの Resolve は AI エージェントが行わず、議論の URL を渡してユーザーが確認して閉じる。

## リリース

- 利用者から見える変更を含む PR では、版上げ (package.json と package-lock.json) と更新履歴を同じ PR に入れる。文書・ルール・内部整理だけの PR では上げない。
- 更新履歴の文体は `src/lib/changelog.ts` の冒頭コメントを正とする。
- タグはマージ後に注釈付き `vX.Y.Z` を付ける。GitHub Release は作らない。

## 完了時

変更後は以下を簡潔に説明する。

- 変更したファイル
- 変更内容
- 実行したテストと結果 (済・未を分ける)
