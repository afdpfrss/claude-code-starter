import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MemoStore, ValidationError } from '../src/store.ts';

test('メモを作成して取得できる', () => {
  const store = new MemoStore();
  const memo = store.create({ title: '  買い物  ', body: '牛乳' });
  assert.equal(memo.title, '買い物');
  assert.deepEqual(store.get(memo.id), memo);
  assert.equal(store.list().length, 1);
});

test('title が空・長すぎる場合はエラー', () => {
  const store = new MemoStore();
  assert.throws(() => store.create({ title: '   ' }), ValidationError);
  assert.throws(() => store.create({ title: 'a'.repeat(101) }), ValidationError);
});

test('削除できる。存在しない id は false', () => {
  const store = new MemoStore();
  const { id } = store.create({ title: 'a' });
  assert.equal(store.delete(id), true);
  assert.equal(store.delete(id), false);
});
