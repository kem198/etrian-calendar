---
name: Next.js Guidelines
description: Next.js に関するルール
applyTo: "**/*.{js,jsx,ts,tsx}"
---

## 基本方針

- Server Component をデフォルトとする。
- Client Component が必要な場合のみ `"use client"` を使用する。
- Next.js のバージョンや API に依存する実装を行う場合は、現在のプロジェクトで使用している Next.js のドキュメントを確認する。
- 非推奨となっている API や規約を使用しない。
- コード作成の基本方針は Next.js のベストプラクティスに揃える。コードの詳細や振る舞いは、shadcn/ui のコンポーネントの設計思想や仕組みを参考にする。
- shadcn/ui は最新の仕様に揃える。生成物の import 形式など、公式情報やソースコードを正とする。
