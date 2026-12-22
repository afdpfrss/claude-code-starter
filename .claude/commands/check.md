---
description: テスト・型チェック・整形チェックをまとめて実行して結果を報告する
allowed-tools: Bash(npm test), Bash(npm run typecheck), Bash(npm run format:check)
---

次の 3 つを順に実行し、それぞれ 成功/失敗 と、失敗があればその要点を 1〜2 行で報告する。

1. `npm test`
2. `npm run typecheck`
3. `npm run format:check`

失敗があっても、頼まれるまで修正はしない。
