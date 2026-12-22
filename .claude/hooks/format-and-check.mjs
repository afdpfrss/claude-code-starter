#!/usr/bin/env node
// PostToolUse(Edit|Write): 編集したファイルを整形し、.ts なら型チェックする。
// 型エラーがあれば exit 2 + stderr で Claude に返し、その場で直させる。
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const FORMATTABLE = new Set(['.ts', '.json', '.md', '.mjs']);

export function shouldFormat(filePath) {
  return (
    Boolean(filePath) &&
    FORMATTABLE.has(extname(filePath)) &&
    !filePath.includes('node_modules/') &&
    !filePath.endsWith('package-lock.json')
  );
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
  const filePath = input?.tool_input?.file_path;
  if (!shouldFormat(filePath) || !existsSync(filePath)) return;

  const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const bin = (name) => join(root, 'node_modules', '.bin', name);
  if (!existsSync(bin('prettier'))) return; // npm install 前は何もしない

  execFileSync(bin('prettier'), ['--write', filePath], { cwd: root, stdio: 'ignore' });

  if (extname(filePath) === '.ts') {
    try {
      execFileSync(bin('tsc'), ['--noEmit', '--pretty', 'false'], { cwd: root, encoding: 'utf8' });
    } catch (e) {
      console.error(`型エラーがあります。直してください:\n${e.stdout ?? e.message}`);
      process.exit(2);
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
