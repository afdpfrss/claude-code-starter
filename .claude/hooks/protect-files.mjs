#!/usr/bin/env node
// PreToolUse(Edit|Write): 触らせたくないファイルへの書き込みを止める。
import { pathToFileURL } from 'node:url';

const PROTECTED = [
  [/(^|\/)\.env(\.(?!example$)[\w.-]+)?$/, '.env は秘密情報です'],
  [/(^|\/)package-lock\.json$/, 'package-lock.json は npm install で更新します(手で編集しない)'],
  [/(^|\/)\.git\//, '.git の中は編集できません'],
  [/(^|\/)LICENSE$/, 'LICENSE は変更しません'],
];

export function check(filePath) {
  for (const [pattern, reason] of PROTECTED) {
    if (pattern.test(filePath)) return reason;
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
    return;
  }
  const reason = check(input?.tool_input?.file_path ?? '');
  if (reason) {
    console.error(`ブロックしました: ${reason}`);
    process.exit(2);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
