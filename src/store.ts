export type Memo = { id: number; title: string; body: string; createdAt: string };
export type MemoInput = { title: string; body?: string };

export class ValidationError extends Error {}

/** メモをメモリ上に保存する簡単なストア。 */
export class MemoStore {
  #memos = new Map<number, Memo>();
  #nextId = 1;

  list(): Memo[] {
    return [...this.#memos.values()];
  }

  get(id: number): Memo | undefined {
    return this.#memos.get(id);
  }

  create(input: MemoInput): Memo {
    const title = input.title?.trim();
    if (!title) throw new ValidationError('title は必須です');
    if (title.length > 100) throw new ValidationError('title は 100 文字以内です');
    const memo: Memo = {
      id: this.#nextId++,
      title,
      body: input.body ?? '',
      createdAt: new Date().toISOString(),
    };
    this.#memos.set(memo.id, memo);
    return memo;
  }

  delete(id: number): boolean {
    return this.#memos.delete(id);
  }
}
