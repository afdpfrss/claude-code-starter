import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/server.ts';

const server = createApp();
let base = '';

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());

const post = (body: string) =>
  fetch(`${base}/memos`, { method: 'POST', body, headers: { 'content-type': 'application/json' } });

test('POST /memos で作成、GET で取得、DELETE で削除', async () => {
  const created = await post(JSON.stringify({ title: 'テスト' }));
  assert.equal(created.status, 201);
  const memo = (await created.json()) as { id: number };

  assert.equal((await fetch(`${base}/memos/${memo.id}`)).status, 200);
  assert.equal((await fetch(`${base}/memos/${memo.id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(`${base}/memos/${memo.id}`)).status, 404);
});

test('不正な入力は 400', async () => {
  assert.equal((await post(JSON.stringify({ title: '' }))).status, 400);
  assert.equal((await post('{broken')).status, 400);
});

test('未知のパスは 404', async () => {
  assert.equal((await fetch(`${base}/nothing`)).status, 404);
});
