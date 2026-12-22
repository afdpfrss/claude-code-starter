#!/usr/bin/env node
// PreToolUse(Bash): 危険なコマンドを実行前に止める。
// 標準入力に Claude Code が JSON を渡す。exit 2 で実行をブロックし、stderr が Claude に返る。
import { pathToFileURL } from 'node:url';

const RULES = [
  [
    /\brm\s+(-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r|--recursive)\b/i,
    '再帰的な rm -rf は禁止です。消す対象を明示して個別に削除してください',
  ],
  [/\bgit\s+push\b.*(--force\b|\s-f\b|--force-with-lease)/, 'force push は禁止です'],
  [/\bgit\s+reset\s+--hard\b/, 'git reset --hard は未コミットの変更を失うため禁止です'],
  [/\bgit\s+clean\s+-[a-z]*f/, 'git clean -f は未追跡ファイルを失うため禁止です'],
  [
    /\b(curl|wget)\b[^|]*\|\s*(sudo\s+)?(ba|z)?sh\b/,
    '取得したスクリプトを直接 sh に渡す実行は禁止です',
  ],
  [/\bsudo\b/, 'sudo は使えません'],
  [/\bnpm\s+publish\b/, 'npm publish は人が行います'],
  [
    /(^|[\s"'=/])\.env(\.(?!example\b)[\w.-]+)?(\s|$|["'])/,
    '.env(秘密情報)をコマンドから扱うのは禁止です',
  ],
];

/** 禁止なら理由の文字列、問題なければ null を返す。 */
export function check(command) {
  for (const [pattern, reason] of RULES) {
    if (pattern.test(command)) return reason;
  }
  return null;
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return; // 読めないときは何も決めない(通常の権限確認に任せる)
  }
  const reason = check(input?.tool_input?.command ?? '');
  if (reason) {
    console.error(`ブロックしました: ${reason}`);
    process.exit(2);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
