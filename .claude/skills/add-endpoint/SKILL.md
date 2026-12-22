---
name: add-endpoint
description: メモ API に新しい HTTP エンドポイントを追加する手順。「エンドポイントを追加して」「PATCH /memos を作って」などのときに使う。
argument-hint: [メソッド パス 概要]
disable-model-invocation: true
---

次のエンドポイントを追加する: $ARGUMENTS

手順(この順で進める):

1. `src/store.ts` に必要な操作とバリデーションを足す。HTTP の知識は入れない。
2. `src/server.ts` にルーティングを足す。ステータスは 作成 201 / 削除 204 / 入力不正 400 / 無い 404 / メソッド違い 405。
3. `test/store.test.ts` と `test/server.test.ts` にテストを足す(正常系と異常系)。
4. `npm test` と `npm run typecheck` を実行し、結果を報告する。
5. README の API 一覧があれば更新する。

依存ライブラリは追加しない。仕様が曖昧なら、実装する前に質問を 1 つにまとめて聞く。
