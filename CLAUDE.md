# claude-code-starter(サンプル: メモ API)

TypeScript の小さな REST API(メモの作成・取得・削除)。Claude Code 設定の見本として使う。

## コマンド

- テスト: `npm test`(Node 組み込みの test runner。`.claude/hooks/` のテストも含む)
- 型チェック: `npm run typecheck`
- 整形: `npm run format`(prettier)
- 起動: `npm start`(`PORT` 環境変数、既定 3000)

## 構成

- `src/store.ts` メモの保存とバリデーション(HTTP を知らない)
- `src/server.ts` HTTP のルーティング。ビジネスルールは store に置く
- `test/` テスト。`src/` と同じ名前で `*.test.ts`

## 守ること

- Node 組み込み機能を優先し、依存ライブラリを増やさない(増やすときは先に相談)。
- TypeScript は `strict`。`any` は使わない。import には `.ts` 拡張子を付ける。
- 振る舞いを変えたら、同じ変更の中でテストを足す。完了前に `npm test` と `npm run typecheck` を通す。
- エラーメッセージは日本語、コードのコメントも日本語。
- `.env`・`package-lock.json` は直接編集しない(フックが止める)。コミットは頼まれたときだけ。

## 書かないこと(コードを読めば分かること)

ファイルごとの詳細な説明、関数の一覧、一般的なコーディング作法は書かない。
