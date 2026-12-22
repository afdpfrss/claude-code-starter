import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { MemoStore, ValidationError } from './store.ts';

function send(res: ServerResponse, status: number, data?: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(data === undefined ? '' : JSON.stringify(data));
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    throw new ValidationError('JSON の形式が正しくありません');
  }
}

export function createApp(store = new MemoStore()): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost');
      const match = url.pathname.match(/^\/memos(?:\/(\d+))?$/);
      if (!match) return send(res, 404, { error: 'not found' });
      const id = match[1] ? Number(match[1]) : undefined;

      if (id === undefined && req.method === 'GET') return send(res, 200, store.list());
      if (id === undefined && req.method === 'POST') {
        const body = (await readJson(req)) as { title: string; body?: string };
        return send(res, 201, store.create(body));
      }
      if (id !== undefined && req.method === 'GET') {
        const memo = store.get(id);
        return memo ? send(res, 200, memo) : send(res, 404, { error: 'not found' });
      }
      if (id !== undefined && req.method === 'DELETE') {
        return store.delete(id) ? send(res, 204) : send(res, 404, { error: 'not found' });
      }
      return send(res, 405, { error: 'method not allowed' });
    } catch (e) {
      if (e instanceof ValidationError) return send(res, 400, { error: e.message });
      return send(res, 500, { error: 'internal error' });
    }
  });
}
