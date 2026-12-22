# claude-code-starter

**Claude Code 導入テンプレート**: CLAUDE.md・サブエージェント・フック・スキルの設定例と、導入手順をまとめたリポジトリです。小さな TypeScript のサンプルアプリ(メモ API)に実際に設定を入れてあり、動く状態で確認できます。

![フックの動作確認とテスト結果](docs/images/hooks-and-tests.png)

> サンプルアプリの題材・データはすべて架空です。

## こんな業務・ご依頼に

- 「Claude Code を使い始めたが、毎回同じ説明(コマンド・書き方のルール)をしていて面倒」→ CLAUDE.md とスキルに一度書いて終わりにしたい
- 「AI に任せたいが、`rm -rf` や force push、`.env` の読み取りが怖い」→ 権限設定とフックで止めたい
- 「チームで Claude Code を使うので、設定を揃えてリポジトリに入れたい」→ `.claude/` をコミットして共有したい

## アピールする技術

| 技術             | この作品のどこで使っているか                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| CLAUDE.md        | [`CLAUDE.md`](CLAUDE.md): コマンド・構成・守ること。短く、コードから分かることは書かない                                                   |
| サブエージェント | [`.claude/agents/`](.claude/agents/): `reviewer`(読み取り専用のレビュー担当)、`test-writer`(テスト担当)                                    |
| 権限設定         | [`.claude/settings.json`](.claude/settings.json) の `permissions`: よく使う安全なコマンドは確認なし、`.env` の読み取りと `git push` は拒否 |
| Hooks            | [`.claude/hooks/`](.claude/hooks/): 危険な Bash を止める / 保護ファイルの編集を止める / 編集後に整形と型チェック                           |
| スキル・コマンド | [`.claude/skills/`](.claude/skills/)(`add-endpoint`, `review-diff`)、[`.claude/commands/check.md`](.claude/commands/check.md)              |
| テスト           | Node 組み込みの test runner。アプリ本体に加え、フックのスクリプト自体もテスト                                                              |
| TypeScript       | サンプルアプリ(`strict`、依存ほぼなし)                                                                                                     |

## 入っている設定

```
CLAUDE.md                          プロジェクトの説明・コマンド・守ること
.claude/
  settings.json                    permissions と hooks(チームで共有する設定)
  agents/reviewer.md               レビュー担当(読み取り専用)
  agents/test-writer.md            テスト担当
  skills/add-endpoint/SKILL.md     手順を固定したスキル(/add-endpoint で呼ぶ)
  skills/review-diff/SKILL.md      差分を取り込み reviewer に渡すスキル
  commands/check.md                テスト・型・整形をまとめて実行(/check)
  hooks/guard-bash.mjs             PreToolUse: 危険な Bash コマンドを止める
  hooks/protect-files.mjs          PreToolUse: .env などへの書き込みを止める
  hooks/format-and-check.mjs       PostToolUse: 整形 + 型チェック。エラーは Claude に返す
  hooks/hooks.test.mjs             フックのテスト
```

フックは Node で書いてあるので、`jq` などの追加ツールは不要です。

## 導入手順(自分のプロジェクトに入れるとき)

1. このリポジトリを clone し、`CLAUDE.md` と `.claude/` を自分のプロジェクトにコピーする。
2. `CLAUDE.md` の「コマンド」「構成」「守ること」を自分のプロジェクトの内容に書き換える(下の「何を書くか」を参照)。
3. `.claude/settings.json` の `permissions` を、自分のコマンド(`npm test` → `pytest` など)に合わせる。フックの `PostToolUse` は、使っている整形・lint コマンドに差し替える。
4. プロジェクトのフォルダで `claude` を起動し、初回のフォルダ信頼の確認に「はい」と答える。`/status` で設定が読み込まれたこと、`/agents` でサブエージェントが見えることを確認する。
5. `.claude/settings.json` と `.claude/agents/` などをコミットしてチームに共有する。個人用の上書きは `.claude/settings.local.json`(`.gitignore` 済み)に書く。

注意: コミットした `.claude/settings.json` の `permissions.allow` は、各自がフォルダを信頼するまで有効になりません(`deny` は即時有効)。

## Before / After

| 場面                          | 設定なし                                         | 設定あり                                                       |
| ----------------------------- | ------------------------------------------------ | -------------------------------------------------------------- |
| テストの実行方法              | 毎回「テストは `npm test` で」と説明             | CLAUDE.md に 1 行。確認なしで実行できる                        |
| 書き方のルール                | 「any は使わない」「依存を増やさない」を毎回指示 | CLAUDE.md の「守ること」で毎回守られる                         |
| `git reset --hard` / `rm -rf` | 確認画面で人が止めるしかない                     | フックが実行前に止め、理由を Claude に返す                     |
| `.env` の扱い                 | うっかり読ませる可能性                           | `deny` ルールとフックで読み取り・編集を拒否                    |
| 編集後の整形・型エラー        | 後で気づいて直す                                 | 編集の直後に整形し、型エラーを Claude に返してその場で直させる |
| レビュー                      | 「差分を見て」と毎回長く依頼                     | `/review-diff` で reviewer に渡す                              |
| エンドポイント追加            | 手順(store → server → テスト)を毎回説明          | `/add-endpoint PATCH /memos/:id ...`                           |

## 設定の考え方: 何を書き、何を書かないか

**CLAUDE.md に書く**

- コードを読んでも分からないこと: コマンド、守る約束、やってはいけないこと
- 毎回説明していることが 3 回目になったら書く
- 短く。長いと重要な行が埋もれる

**CLAUDE.md に書かない**

- ファイル一覧や関数の説明(コードを読めば分かる)
- 一般的なプログラミングの作法
- 秘密情報(API キー・パスワード)。リポジトリに入るため

**使い分け**

- 「お願い」でよいこと → CLAUDE.md。**必ず守らせたいこと → フック**(CLAUDE.md は指示であり強制ではない)
- 決まった手順を呼びたいとき → スキル/コマンド。副作用がある手順には `disable-model-invocation: true` を付け、自動で呼ばれないようにする
- 役割を分けたいとき → サブエージェント。`tools` で権限を絞る(レビュー担当は読み取り専用)
- 個人の好み → `settings.local.json` や `~/.claude/`。チームの設定に混ぜない

## 使い方(サンプルアプリ)

```bash
npm install
npm test            # アプリ + フックのテスト
npm run typecheck
npm start           # http://localhost:3000/memos
curl -X POST localhost:3000/memos -H 'content-type: application/json' -d '{"title":"買い物","body":"牛乳"}'
```

API: `GET /memos` / `POST /memos` / `GET /memos/:id` / `DELETE /memos/:id`(Node 22.18 以上。TypeScript をそのまま実行します)

## テスト

- `npm test`: 全 11 件。アプリ本体(ストアの検証・HTTP の 201/204/400/404)と、フックのスクリプト(危険なコマンドを止める・普通のコマンドは通す・標準入力の JSON から exit 2 を返す)。
- `npm run typecheck`: `tsc --noEmit` でエラーなし。
- 実機確認(Claude Code 2.1.251): 「`git reset --hard` を実行して」と依頼し、`guard-bash` フックにブロックされることを確認。`reviewer`・`test-writer` サブエージェントと `/check` コマンドが読み込まれることも確認。
- 確認できていないこと: `format-and-check` フックを Claude Code から実際の編集で発火させる確認は未実施(スクリプト単体のテストのみ)。Claude Code の仕様は更新されるため、導入前に[公式ドキュメント](https://code.claude.com/docs/)で最新の書き方を確認してください。

## 制作について

個人制作(Suno12)。設計・実装に Claude Code(AI)を活用しています。設定の書き方は公式ドキュメント(hooks / sub-agents / skills / settings)を確認して書きました。

ご依頼は、クラウドワークス / ランサーズ / ココナラの Suno12 までお願いします。

ライセンス: 閲覧のみ・無断利用禁止(`LICENSE` を参照)
